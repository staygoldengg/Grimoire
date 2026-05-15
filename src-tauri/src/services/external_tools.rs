use std::process::Command;
use tauri::AppHandle;
use anyhow::{anyhow, Result};

pub fn launch_external_tool(_app: &AppHandle, exe: &str) -> Result<String> {
    // For .lnk and .url, use 'cmd /c start' to let Windows resolve the shortcut
    if exe.ends_with(".lnk") || exe.ends_with(".url") || exe.ends_with(".exe") {
        Command::new("cmd")
            .args(["/c", "start", "", exe])
            .spawn()
            .map_err(|e| anyhow!("Failed to launch {exe}: {e}"))?;
        Ok(format!("Launched {exe}"))
    } else {
        Err(anyhow!("Unsupported file type: {exe}"))
    }
}
