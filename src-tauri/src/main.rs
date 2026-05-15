#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod commands;
mod models;
mod services;
mod state;
mod utils;

use commands::app_state;
use state::app_state::SharedState;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(SharedState::default())
        .invoke_handler(tauri::generate_handler![
            app_state::get_bootstrap_data,
            app_state::execute_commands,
            app_state::apply_profile,
            app_state::rollback_last_session,
            app_state::rollback_session,
            app_state::launch_brawlhalla,
            app_state::save_settings,
            app_state::list_rollback_sessions,
            app_state::check_admin,
            app_state::get_live_counter_snapshot,
        ])
        .run(tauri::generate_context!())
        .expect("error while running Vera's Grimoire");
}

fn main() {
    run();
}
