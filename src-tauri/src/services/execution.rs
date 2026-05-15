use anyhow::{anyhow, Result};
use chrono::Utc;
use tauri::{AppHandle, State, Manager, Emitter};
use uuid::Uuid;

use crate::{
    models::{ExecutionResult, ExecutionRun, SessionSnapshot},
    services::{logging, registry, rollback, system, validation},
    state::app_state::SharedState,
    utils::powershell,
};

pub fn execute_command_batch(app: &AppHandle, state: &State<'_, SharedState>, command_ids: &[String], dry_run: bool) -> Result<ExecutionRun> {
    let registry = registry::load_registry(app)?;
    let system_summary = system::get_system_summary(app)?;
    let session_id = Uuid::new_v4().to_string();
    let mut results = Vec::new();
    let mut rollback_items = Vec::new();
    let mut warnings = Vec::new();

    let total = command_ids.len();
    for (idx, id) in command_ids.iter().enumerate() {
        // Emit progress event
        let _ = app.emit("grimoire-progress", serde_json::json!({
            "stage": "command",
            "current": idx + 1,
            "total": total,
            "commandId": id
        }));
        let command = registry.commands.iter().find(|entry| entry.id == *id).ok_or_else(|| anyhow!("Unknown command id: {id}"))?;
        let validation_warnings = validation::validate(command, &system_summary)?;
        warnings.extend(validation_warnings.clone());
        let rollback_item = if dry_run {
            None
        } else {
            rollback::capture_item(command)?
        };
        let mut result = if dry_run {
            ExecutionResult {
                id: command.id.clone(),
                command: command.command.clone(),
                started_at: Utc::now(),
                finished_at: Utc::now(),
                duration_ms: 0,
                success: validation_warnings.is_empty(),
                exit_code: 0,
                stdout: String::from("Dry run preview only; no system change applied."),
                stderr: String::new(),
                rollback_registered: false,
                warnings: validation_warnings,
            }
        } else {
            // Discord protection: skip closing Discord if enabled
            let settings = crate::services::settings::load_settings(app).unwrap_or_default();
            let protect_discord = settings.protect_discord.unwrap_or(false);
            if protect_discord && command.command.to_lowercase().contains("discord") && command.command.to_lowercase().contains("close") {
                // Skip this command
                let mut skipped = ExecutionResult {
                    id: command.id.clone(),
                    command: command.command.clone(),
                    started_at: Utc::now(),
                    finished_at: Utc::now(),
                    duration_ms: 0,
                    success: true,
                    exit_code: 0,
                    stdout: String::from("Skipped closing Discord due to protection toggle."),
                    stderr: String::new(),
                    rollback_registered: false,
                    warnings: vec![],
                };
                results.push(skipped);
                continue;
            }
            match powershell::run_powershell(&command.id, &command.command, command.timeout_ms) {
                Ok(res) => res,
                Err(e) => {
                    let _ = app.emit("grimoire-error", serde_json::json!({
                        "stage": "command",
                        "commandId": id,
                        "error": e.to_string()
                    }));
                    return Err(e);
                }
            }
        };

        if let Some(item) = rollback_item.filter(|_| result.success) {
            rollback_items.push(item);
            result.rollback_registered = true;
        }

        logging::write_log(app, if result.success { "info" } else { "error" }, "execution", &format!("{} -> {}", command.id, if result.success { "success" } else { "failed" }), Some(&session_id))?;
        results.push(result);
    }

    let snapshot = SessionSnapshot { session_id: session_id.clone(), created_at: Utc::now(), items: rollback_items };
    rollback::persist_snapshot(app, &snapshot)?;
    let mut runtime = state.0.lock().map_err(|_| anyhow!("state lock poisoned"))?;
    runtime.last_session_id = Some(session_id.clone());
    runtime.last_snapshot = Some(snapshot.clone());

    Ok(ExecutionRun {
        session_id,
        success: results.iter().all(|result| result.success),
        applied_count: results.len(),
        rollback_registered: !snapshot.items.is_empty(),
        warnings,
        results,
    })
}

pub fn rollback_last_session(app: &AppHandle, state: &State<'_, SharedState>) -> Result<ExecutionRun> {
    let runtime = state.0.lock().map_err(|_| anyhow!("state lock poisoned"))?;
    let snapshot = runtime.last_snapshot.clone().ok_or_else(|| anyhow!("No rollback snapshot recorded yet."))?;
    drop(runtime);
    let total = snapshot.items.len();
    let results = rollback::rollback_snapshot(app, &snapshot)?;
    logging::write_log(app, "warn", "rollback", "Rollback sequence executed for the last session snapshot.", Some(&snapshot.session_id))?;
    Ok(ExecutionRun {
        session_id: snapshot.session_id,
        success: results.iter().all(|result| result.success),
        applied_count: results.len(),
        rollback_registered: false,
        warnings: Vec::new(),
        results,
    })
}