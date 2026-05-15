use std::{path::PathBuf, process::Command};

use anyhow::{anyhow, Result};
use tauri::AppHandle;

use crate::models::BrawlhallaStatus;

pub fn detect_brawlhalla() -> BrawlhallaStatus {
    let candidates = [
        r"C:\Program Files (x86)\Steam\steamapps\common\Brawlhalla\Brawlhalla.exe",
        r"C:\Program Files\Steam\steamapps\common\Brawlhalla\Brawlhalla.exe",
    ];
    let found = candidates.iter().find(|path| PathBuf::from(path).exists()).copied();
    BrawlhallaStatus {
        detected: found.is_some(),
        launch_target: found.unwrap_or("steam://rungameid/291550").to_string(),
        process_name: String::from("Brawlhalla"),
    }
}

pub fn steam_detected() -> bool {
    PathBuf::from(r"C:\Program Files (x86)\Steam\Steam.exe").exists() || PathBuf::from(r"C:\Program Files\Steam\Steam.exe").exists()
}

pub fn launch_brawlhalla(_app: &AppHandle) -> Result<String> {
    let status = detect_brawlhalla();
    if status.detected && status.launch_target.ends_with(".exe") {
        Command::new(&status.launch_target).spawn()?;
        return Ok(format!("Launched {}", status.launch_target));
    }
    if steam_detected() {
        Command::new("cmd").args(["/c", "start", "", "steam://rungameid/291550"]).spawn()?;
        return Ok(String::from("Launched Brawlhalla via Steam app id 291550"));
    }
    Err(anyhow!("Unable to detect Steam or a direct Brawlhalla executable path."))
}