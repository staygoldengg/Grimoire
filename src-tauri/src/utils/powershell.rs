use std::{process::Command, time::Instant};
use std::os::windows::process::CommandExt;

use anyhow::Result;
use chrono::Utc;

use crate::models::ExecutionResult;

pub fn run_powershell(id: &str, command: &str, timeout_ms: u64) -> Result<ExecutionResult> {
    let started_at = Utc::now();
    let timer = Instant::now();
    // CREATE_NO_WINDOW = 0x08000000
    let output = Command::new("powershell.exe")
        .args(["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-Command", command])
        .creation_flags(0x08000000)
        .output()?;
    let finished_at = Utc::now();
    let duration_ms = timer.elapsed().as_millis();
    let mut warnings = Vec::new();
    if duration_ms as u64 > timeout_ms {
        warnings.push(String::from("Execution exceeded the advisory timeout budget."));
    }

    Ok(ExecutionResult {
        id: id.to_string(),
        command: command.to_string(),
        started_at,
        finished_at,
        duration_ms,
        success: output.status.success(),
        exit_code: output.status.code().unwrap_or(-1),
        stdout: String::from_utf8_lossy(&output.stdout).trim().to_string(),
        stderr: String::from_utf8_lossy(&output.stderr).trim().to_string(),
        rollback_registered: false,
        warnings,
    })
}