use std::fs;

use anyhow::Result;
use tauri::AppHandle;

use crate::{models::SettingsState, utils::paths};

fn settings_path(app: &AppHandle) -> Result<std::path::PathBuf> {
    Ok(paths::writable_root(app)?.join("settings.json"))
}

pub fn load_settings(app: &AppHandle) -> Result<SettingsState> {
    let path = settings_path(app)?;
    if path.exists() {
        let mut loaded: SettingsState = serde_json::from_slice(&fs::read(path)?)?;
        // Backward compatibility: add protect_discord if missing
        if loaded.protect_discord.is_none() {
            loaded.protect_discord = Some(false);
        }
        return Ok(loaded);
    }

    let settings = SettingsState {
        theme: String::from("Omnivera Default"),
        auto_launch: false,
        auto_rollback: true,
        experimental_mode: false,
        restore_after_crash: true,
        protect_discord: Some(false),
    };
    fs::write(path, serde_json::to_vec_pretty(&settings)?)?;
    Ok(settings)
}

pub fn save_settings(app: &AppHandle, settings: &SettingsState) -> Result<SettingsState> {
    let path = settings_path(app)?;
    fs::write(path, serde_json::to_vec_pretty(settings)?)?;
    Ok(settings.clone())
}