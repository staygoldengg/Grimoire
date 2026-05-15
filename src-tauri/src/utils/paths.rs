use std::{fs, path::PathBuf};

use anyhow::{Context, Result};
use tauri::{path::BaseDirectory, AppHandle, Manager};

pub fn resource_root(app: &AppHandle) -> PathBuf {
    app.path()
        .resolve("data", BaseDirectory::Resource)
        .unwrap_or_else(|_| std::env::current_dir().unwrap_or_else(|_| PathBuf::from(".")).join("data"))
}

pub fn writable_root(app: &AppHandle) -> Result<PathBuf> {
    let root = app.path().app_data_dir().context("app data dir unavailable")?.join("vera-grimoire");
    fs::create_dir_all(&root)?;
    Ok(root)
}

pub fn ensure_subdir(app: &AppHandle, name: &str) -> Result<PathBuf> {
    let dir = writable_root(app)?.join(name);
    fs::create_dir_all(&dir)?;
    Ok(dir)
}