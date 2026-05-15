use crate::models::SessionSnapshot;
pub fn list_snapshots(app: &tauri::AppHandle) -> Result<Vec<SessionSnapshot>> {
    let dir = crate::utils::paths::ensure_subdir(app, "sessions")?;
    let mut snapshots = Vec::new();
    for entry in fs::read_dir(dir)? {
        let entry = entry?;
        let path = entry.path();
        if path.extension().and_then(|s| s.to_str()) == Some("json") {
            let data = fs::read_to_string(&path)?;
            if let Ok(snapshot) = serde_json::from_str::<SessionSnapshot>(&data) {
                snapshots.push(snapshot);
            }
        }
    }
    // Sort by created_at descending
    snapshots.sort_by(|a, b| b.created_at.cmp(&a.created_at));
    Ok(snapshots)
}
use std::fs;

use anyhow::{anyhow, Result};
use chrono::Utc;
use serde_json::{json, Value};
use tauri::AppHandle;

use crate::{models::{CommandDefinition, ExecutionResult, RollbackItem, RollbackType}, utils::{paths, powershell}};

pub fn capture_item(command: &CommandDefinition) -> Result<Option<RollbackItem>> {
    if !command.reversible {
        return Ok(None);
    }

    let captured_state = match command.rollback_type {
        RollbackType::PowerScheme => capture_power_scheme_state()?,
        RollbackType::ServiceState => capture_service_state(command)?,
        RollbackType::AdapterFeature => json!({ "restoreCommand": "Write-Output 'Restore adapter feature from snapshot'" }),
        RollbackType::ConfigRestore => json!({ "restoreCommand": "Write-Output 'Restore config backup'" }),
        RollbackType::ProcessRestartHint => capture_process_restart_hint(command)?,
        RollbackType::SessionRestore => json!({ "restoreCommand": "Write-Output 'Session restore from reverse rollback ledger'" }),
        RollbackType::Custom => json!({ "restoreCommand": "Write-Output 'Custom restore path required'" }),
        _ => json!({}),
    };

    Ok(Some(RollbackItem {
        command_id: command.id.clone(),
        rollback_type: command.rollback_type.clone(),
        rollback_command: captured_state.get("restoreCommand").and_then(|value| value.as_str()).map(ToOwned::to_owned),
        captured_state,
    }))
}

fn capture_power_scheme_state() -> Result<serde_json::Value> {
    let capture = powershell::run_powershell(
        "rollback.capture.power_scheme",
        "(powercfg /getactivescheme | Select-String -Pattern '[A-Fa-f0-9-]{36}' -AllMatches).Matches[0].Value",
        4_000,
    )?;

    if !capture.success || capture.stdout.is_empty() {
        return Err(anyhow!("Unable to capture the active power scheme before execution."));
    }

    Ok(json!({
        "activeSchemeGuid": capture.stdout,
        "restoreCommand": format!("powercfg /setactive {}", capture.stdout),
    }))
}

fn capture_service_state(command: &CommandDefinition) -> Result<Value> {
    let service_name = parse_service_name(&command.command)
        .ok_or_else(|| anyhow!("Unable to identify a service name for rollback capture: {}", command.id))?;
    let capture_command = format!(
        "$service = Get-CimInstance Win32_Service -Filter \"Name = '{}'\" -ErrorAction SilentlyContinue; if ($null -eq $service) {{ throw 'Service not found' }}; $service | Select-Object Name, State, StartMode | ConvertTo-Json -Compress",
        service_name
    );
    let capture = powershell::run_powershell(&format!("rollback.capture.{}", command.id), &capture_command, 4_000)?;

    if !capture.success || capture.stdout.is_empty() {
        return Err(anyhow!("Unable to capture service state before execution for {}.", service_name));
    }

    let captured_service: Value = serde_json::from_str(&capture.stdout)?;
    let startup_type = map_service_start_mode(captured_service.get("StartMode").and_then(Value::as_str).unwrap_or("Manual"));
    let service_state = captured_service.get("State").and_then(Value::as_str).unwrap_or("Stopped");
    let restore_command = format!(
        "$service = Get-Service -Name '{}' -ErrorAction SilentlyContinue; if ($service) {{ Set-Service -Name '{}' -StartupType {}; if ('{}' -eq 'Running' -and $service.Status -ne 'Running') {{ Start-Service -Name '{}' -ErrorAction SilentlyContinue }} elseif ('{}' -ne 'Running' -and $service.Status -eq 'Running') {{ Stop-Service -Name '{}' -ErrorAction SilentlyContinue }} }}",
        service_name,
        service_name,
        startup_type,
        service_state,
        service_name,
        service_state,
        service_name,
    );

    Ok(json!({
        "serviceName": service_name,
        "state": service_state,
        "startupType": startup_type,
        "restoreCommand": restore_command,
        "captured": captured_service,
    }))
}

fn capture_process_restart_hint(command: &CommandDefinition) -> Result<Value> {
    let process_names = parse_process_names(&command.command);
    if process_names.is_empty() {
        return Err(anyhow!("Unable to identify process names for rollback capture: {}", command.id));
    }

    let target_list = process_names
        .iter()
        .map(|name| format!("'{}'", ps_single_quote(name)))
        .collect::<Vec<_>>()
        .join(", ");
    let capture_command = format!(
        "$targets = @({}); $items = Get-CimInstance Win32_Process -ErrorAction SilentlyContinue | Where-Object {{ $targets -contains $_.Name -or $targets -contains [System.IO.Path]::GetFileNameWithoutExtension($_.Name) }} | Select-Object Name, ExecutablePath, CommandLine; if ($items) {{ $items | ConvertTo-Json -Compress }} else {{ '[]' }}",
        target_list
    );
    let capture = powershell::run_powershell(&format!("rollback.capture.{}", command.id), &capture_command, 5_000)?;

    if !capture.success {
        return Err(anyhow!("Unable to capture process restart data for {}.", command.id));
    }

    let processes = parse_json_array(&capture.stdout)?;
    let restarts = processes
        .iter()
        .filter_map(build_process_restore_entry)
        .collect::<Vec<_>>();

    let restore_command = if restarts.is_empty() {
        String::from("Write-Output 'No restartable processes were captured before execution.'")
    } else {
        restarts
            .iter()
            .map(|entry| {
                let file_path = entry.get("filePath").and_then(Value::as_str).unwrap_or_default();
                let process_name = entry.get("processName").and_then(Value::as_str).unwrap_or_default();
                let args = entry.get("arguments").and_then(Value::as_str).unwrap_or_default();
                if args.is_empty() {
                    format!(
                        "if ((Test-Path '{}') -and -not (Get-Process -Name '{}' -ErrorAction SilentlyContinue)) {{ Start-Process -FilePath '{}' -ErrorAction SilentlyContinue }}",
                        ps_single_quote(file_path),
                        ps_single_quote(process_name),
                        ps_single_quote(file_path),
                    )
                } else {
                    format!(
                        "if ((Test-Path '{}') -and -not (Get-Process -Name '{}' -ErrorAction SilentlyContinue)) {{ Start-Process -FilePath '{}' -ArgumentList '{}' -ErrorAction SilentlyContinue }}",
                        ps_single_quote(file_path),
                        ps_single_quote(process_name),
                        ps_single_quote(file_path),
                        ps_single_quote(args),
                    )
                }
            })
            .collect::<Vec<_>>()
            .join("; ")
    };

    Ok(json!({
        "processNames": process_names,
        "captured": processes,
        "restartable": restarts,
        "restoreCommand": restore_command,
    }))
}

fn parse_service_name(command: &str) -> Option<String> {
    command
        .split("Stop-Service ")
        .nth(1)
        .and_then(|suffix| suffix.split_whitespace().next())
        .map(ToOwned::to_owned)
}

fn parse_process_names(command: &str) -> Vec<String> {
    let marker = if command.contains("Get-Process -Name ") {
        "Get-Process -Name "
    } else if command.contains("Get-Process ") {
        "Get-Process "
    } else {
        return Vec::new();
    };

    command
        .split(marker)
        .nth(1)
        .unwrap_or_default()
        .split("-ErrorAction")
        .next()
        .unwrap_or_default()
        .split('|')
        .next()
        .unwrap_or_default()
        .split(',')
        .map(str::trim)
        .filter(|name| !name.is_empty())
        .map(|name| name.trim_matches('"').trim_matches('\'').to_string())
        .collect()
}

fn parse_json_array(raw: &str) -> Result<Vec<Value>> {
    if raw.trim().is_empty() {
        return Ok(Vec::new());
    }

    let parsed: Value = serde_json::from_str(raw)?;
    Ok(match parsed {
        Value::Array(items) => items,
        Value::Null => Vec::new(),
        item => vec![item],
    })
}

fn build_process_restore_entry(process: &Value) -> Option<Value> {
    let file_path = process.get("ExecutablePath")?.as_str()?.trim();
    if file_path.is_empty() {
        return None;
    }

    let process_name = process
        .get("Name")
        .and_then(Value::as_str)
        .map(|name| name.trim_end_matches(".exe"))
        .unwrap_or_default();
    let arguments = process
        .get("CommandLine")
        .and_then(Value::as_str)
        .map(|command_line| extract_arguments(command_line, file_path))
        .unwrap_or_default();

    Some(json!({
        "processName": process_name,
        "filePath": file_path,
        "arguments": arguments,
    }))
}

fn extract_arguments(command_line: &str, file_path: &str) -> String {
    let trimmed = command_line.trim();
    if trimmed.is_empty() {
        return String::new();
    }

    if let Some(rest) = trimmed.strip_prefix(&format!("\"{}\"", file_path)) {
        return rest.trim().to_string();
    }

    if let Some(rest) = trimmed.strip_prefix(file_path) {
        return rest.trim().to_string();
    }

    String::new()
}

fn map_service_start_mode(mode: &str) -> &'static str {
    match mode {
        "Auto" => "Automatic",
        "Disabled" => "Disabled",
        _ => "Manual",
    }
}

fn ps_single_quote(value: &str) -> String {
    value.replace('\'', "''")
}

pub fn persist_snapshot(app: &AppHandle, snapshot: &SessionSnapshot) -> Result<()> {
    let dir = paths::ensure_subdir(app, "sessions")?;
    fs::write(dir.join(format!("{}.json", snapshot.session_id)), serde_json::to_vec_pretty(snapshot)?)?;
    Ok(())
}

pub fn rollback_snapshot(_app: &AppHandle, snapshot: &SessionSnapshot) -> Result<Vec<ExecutionResult>> {
    let mut results = Vec::new();
    for item in snapshot.items.iter().rev() {
        if let Some(command) = &item.rollback_command {
            let mut result = powershell::run_powershell(&format!("rollback.{}", item.command_id), command, 10_000)?;
            result.rollback_registered = false;
            results.push(result);
        }
    }
    if results.is_empty() {
        results.push(ExecutionResult {
            id: String::from("rollback.noop"),
            command: String::from("Write-Output 'No reversible items captured'"),
            started_at: Utc::now(),
            finished_at: Utc::now(),
            duration_ms: 0,
            success: true,
            exit_code: 0,
            stdout: String::from("No reversible items captured for the last session."),
            stderr: String::new(),
            rollback_registered: false,
            warnings: Vec::new(),
        });
    }
    Ok(results)
}