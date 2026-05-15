use std::{fs, path::PathBuf};

use anyhow::Result;
use tauri::{path::BaseDirectory, AppHandle, Manager};

use crate::models::OptimizationProfile;

pub fn load_profiles(app: &AppHandle) -> Result<Vec<OptimizationProfile>> {
    let path = app
        .path()
        .resolve("data/profiles", BaseDirectory::Resource)
        .unwrap_or_else(|_| std::env::current_dir().unwrap_or_else(|_| PathBuf::from(".")).join("data").join("profiles"));
    let mut profiles = Vec::new();
    for entry in fs::read_dir(path)? {
        let path = entry?.path();
        if path.extension().and_then(|value| value.to_str()) == Some("json") {
            profiles.push(serde_json::from_slice::<OptimizationProfile>(&fs::read(path)?)?);
        }
    }
    profiles.sort_by(|left, right| left.name.cmp(&right.name));
    Ok(profiles)
}