use std::{fs, io::Write};

use anyhow::Result;
use chrono::Utc;
use tauri::AppHandle;

use crate::{models::LogEntry, utils::paths};

pub fn write_log(app: &AppHandle, level: &str, scope: &str, message: &str, session_id: Option<&str>) -> Result<()> {
    let log_dir = paths::ensure_subdir(app, "logs")?;
    let path = log_dir.join("veras-grimoire.log");
    let entry = LogEntry {
        timestamp: Utc::now(),
        level: level.to_string(),
        scope: scope.to_string(),
        message: message.to_string(),
        session_id: session_id.map(ToOwned::to_owned),
    };
    let mut file = fs::OpenOptions::new().create(true).append(true).open(path)?;
    writeln!(file, "{}", serde_json::to_string(&entry)?)?;
    Ok(())
}

pub fn read_logs(app: &AppHandle) -> Result<Vec<LogEntry>> {
    let log_dir = paths::ensure_subdir(app, "logs")?;
    let path = log_dir.join("veras-grimoire.log");
    if !path.exists() {
        write_log(app, "info", "app", "Vera's Grimoire initialized.", None)?;
    }
    let content = fs::read_to_string(path)?;
    let mut entries = content.lines().filter_map(|line| serde_json::from_str::<LogEntry>(line).ok()).collect::<Vec<_>>();
    entries.reverse();
    entries.truncate(120);
    Ok(entries)
}