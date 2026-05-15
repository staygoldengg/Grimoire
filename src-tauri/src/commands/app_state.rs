use std::{sync::mpsc, time::Duration};

#[tauri::command]
pub fn list_rollback_sessions(app: AppHandle) -> Result<Vec<crate::models::SessionSnapshot>, String> {
    crate::services::rollback::list_snapshots(&app).map_err(|e| e.to_string())
}
use tauri::{AppHandle, State};
use tauri::Emitter;

use crate::{
    models::{BootstrapPayload, RegistrySummary, SettingsState, SystemSummary},
    services::{brawlhalla, execution, logging, profiles, registry, settings, system},
    state::app_state::SharedState,
};

fn with_timeout<T, F>(timeout: Duration, task: F) -> Result<T, String>
where
    T: Send + 'static,
    F: FnOnce() -> Result<T, String> + Send + 'static,
{
    let (tx, rx) = mpsc::channel();
    std::thread::spawn(move || {
        let _ = tx.send(task());
    });

    match rx.recv_timeout(timeout) {
        Ok(result) => result,
        Err(mpsc::RecvTimeoutError::Timeout) => Err(String::from("timed out")),
        Err(mpsc::RecvTimeoutError::Disconnected) => Err(String::from("worker disconnected")),
    }
}

fn fallback_registry() -> RegistrySummary {
    RegistrySummary {
        version: 0,
        supported_command_count: 0,
        commands: Vec::new(),
    }
}

fn fallback_system() -> SystemSummary {
    SystemSummary {
        app_name: String::from("Vera's Grimoire"),
        platform: std::env::consts::OS.to_string(),
        admin: false,
        readiness_score: 50,
        recommendation: String::from("Startup diagnostics were delayed. Open Dashboard and run refresh after launch."),
        active_power_plan: String::from("Unknown"),
        active_adapter: String::from("Unknown"),
        link_speed: String::from("Unavailable"),
        cpu_label: String::from("Unknown CPU"),
        cpu_usage_percent: 0,
        memory_usage_percent: 0,
        steam_detected: false,
        brawlhalla: brawlhalla::detect_brawlhalla(),
    }
}

fn fallback_settings() -> SettingsState {
    SettingsState {
        theme: String::from("Omnivera Default"),
        auto_launch: false,
        auto_rollback: true,
        experimental_mode: false,
        restore_after_crash: true,
        protect_discord: Some(false),
    }
}

#[tauri::command]
pub fn get_bootstrap_data(app: AppHandle, state: State<'_, SharedState>) -> Result<BootstrapPayload, String> {
    let registry = with_timeout(Duration::from_secs(4), {
        let app = app.clone();
        move || registry::load_registry(&app).map_err(|error| error.to_string())
    })
    .unwrap_or_else(|_| fallback_registry());

    let profiles = with_timeout(Duration::from_secs(4), {
        let app = app.clone();
        move || profiles::load_profiles(&app).map_err(|error| error.to_string())
    })
    .unwrap_or_default();

    let system = with_timeout(Duration::from_secs(5), {
        let app = app.clone();
        move || system::get_system_summary(&app).map_err(|error| error.to_string())
    })
    .unwrap_or_else(|_| fallback_system());

    let logs = with_timeout(Duration::from_secs(3), {
        let app = app.clone();
        move || logging::read_logs(&app).map_err(|error| error.to_string())
    })
    .unwrap_or_default();

    let settings = with_timeout(Duration::from_secs(3), {
        let app = app.clone();
        move || settings::load_settings(&app).map_err(|error| error.to_string())
    })
    .unwrap_or_else(|_| fallback_settings());

    let runtime = state.0.lock().map_err(|_| String::from("state lock poisoned"))?;

    Ok(BootstrapPayload {
        status: crate::models::AppStatus {
            registry_loaded: true,
            profile_count: profiles.len() as u32,
            rollback_available: runtime.last_snapshot.is_some(),
            command_count: registry.supported_command_count as u32,
            last_session_id: runtime.last_session_id.clone(),
        },
        system,
        registry,
        profiles,
        logs,
        settings,
    })
}

#[tauri::command]
pub fn execute_commands(app: AppHandle, state: State<'_, SharedState>, command_ids: Vec<String>, dry_run: bool) -> Result<crate::models::ExecutionRun, String> {
    let result = execution::execute_command_batch(&app, &state, &command_ids, dry_run).map_err(|error| error.to_string())?;
    let _ = app.emit("grimoire-data-changed", ());
    Ok(result)
}

#[tauri::command]
pub fn apply_profile(app: AppHandle, state: State<'_, SharedState>, profile_id: String, dry_run: bool) -> Result<crate::models::ExecutionRun, String> {
    let profile = profiles::load_profiles(&app)
        .map_err(|error| error.to_string())?
        .into_iter()
        .find(|item| item.id == profile_id)
        .ok_or_else(|| format!("Profile not found: {profile_id}"))?;

    let result = execution::execute_command_batch(&app, &state, &profile.included_command_ids, dry_run)
        .map_err(|error| error.to_string())?;
    let _ = app.emit("grimoire-data-changed", ());
    Ok(result)
}

#[tauri::command]
pub fn rollback_last_session(app: AppHandle, state: State<'_, SharedState>) -> Result<crate::models::ExecutionRun, String> {
    let result = execution::rollback_last_session(&app, &state).map_err(|error| error.to_string())?;
    let _ = app.emit("grimoire-data-changed", ());
    Ok(result)
}

#[tauri::command]
pub fn rollback_session(app: AppHandle, state: State<'_, SharedState>, session_id: String) -> Result<crate::models::ExecutionRun, String> {
    let snapshot = crate::services::rollback::list_snapshots(&app)
        .map_err(|e| e.to_string())?
        .into_iter()
        .find(|s| s.session_id == session_id)
        .ok_or_else(|| format!("Rollback session not found: {}", session_id))?;

    let results = crate::services::rollback::rollback_snapshot(&app, &snapshot)
        .map_err(|e| e.to_string())?;

    crate::services::logging::write_log(
        &app,
        "warn",
        "rollback",
        "Rollback sequence executed for selected session snapshot.",
        Some(&snapshot.session_id),
    )
    .map_err(|e| e.to_string())?;

    {
        let mut runtime = state.0.lock().map_err(|_| String::from("state lock poisoned"))?;
        runtime.last_session_id = Some(snapshot.session_id.clone());
        runtime.last_snapshot = Some(snapshot.clone());
    }

    let run = crate::models::ExecutionRun {
        session_id: snapshot.session_id,
        success: results.iter().all(|result| result.success),
        applied_count: results.len(),
        rollback_registered: false,
        warnings: Vec::new(),
        results,
    };

    let _ = app.emit("grimoire-data-changed", ());
    Ok(run)
}

#[tauri::command]
pub fn launch_brawlhalla(app: AppHandle) -> Result<String, String> {
    brawlhalla::launch_brawlhalla(&app).map_err(|error| error.to_string())
}

#[tauri::command]
pub fn save_settings(app: AppHandle, settings_state: SettingsState) -> Result<SettingsState, String> {
    let result = settings::save_settings(&app, &settings_state).map_err(|error| error.to_string())?;
    let _ = app.emit("grimoire-data-changed", ());
    Ok(result)
}

#[tauri::command]
pub fn check_admin(_app: AppHandle) -> Result<bool, String> {
    Ok(system::is_admin())
}

#[tauri::command]
pub fn get_live_counter_snapshot(_app: AppHandle) -> Result<crate::models::LiveCounterSnapshot, String> {
    system::get_live_counter_snapshot().map_err(|e| e.to_string())
}
