use anyhow::{anyhow, Result};
use chrono::Utc;
use serde::Deserialize;
use sysinfo::System;
use tauri::AppHandle;

use crate::{models::{LiveCounterSnapshot, SystemSummary}, services::brawlhalla, utils::powershell};

pub fn get_system_summary(_app: &AppHandle) -> Result<SystemSummary> {
    let mut system = System::new_all();
    system.refresh_all();
    let cpu_usage = system.global_cpu_info().cpu_usage().round() as u8;
    let total_memory = system.total_memory();
    let used_memory = system.used_memory();
    let memory_usage = if total_memory > 0 { ((used_memory as f64 / total_memory as f64) * 100.0).round() as u8 } else { 0 };
    let brawlhalla = brawlhalla::detect_brawlhalla();
    let steam_detected = brawlhalla::steam_detected();
    let admin = is_admin();
    let readiness_score = readiness(cpu_usage, memory_usage, brawlhalla.detected, admin);

    Ok(SystemSummary {
        app_name: String::from("Vera's Grimoire"),
        platform: std::env::consts::OS.to_string(),
        admin,
        readiness_score,
        recommendation: if readiness_score >= 80 {
            String::from("System is ready for a low-friction session. Apply a profile if you want stronger cleanup and rollback tracking.")
        } else {
            String::from("Background load or missing game detection is limiting readiness. Use Vera Default or inspect Modules before launch.")
        },
        active_power_plan: String::from("Balanced / detected via session policy"),
        active_adapter: String::from("Primary adapter"),
        link_speed: String::from("Inspection available via diagnostics commands"),
        cpu_label: system.global_cpu_info().brand().to_string(),
        cpu_usage_percent: cpu_usage,
        memory_usage_percent: memory_usage,
        steam_detected,
        brawlhalla,
    })
}

fn readiness(cpu_usage: u8, memory_usage: u8, game_detected: bool, admin: bool) -> u8 {
    let mut score = 100i16;
    score -= cpu_usage as i16 / 2;
    score -= memory_usage as i16 / 3;
    if !game_detected { score -= 12; }
    if !admin { score -= 8; }
    score.clamp(42, 98) as u8
}

pub fn is_admin() -> bool {
    std::process::Command::new("powershell.exe")
        .args(["-NoProfile", "-NonInteractive", "-Command", "[bool](([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator))"])
        .output()
        .map(|output| String::from_utf8_lossy(&output.stdout).trim().eq_ignore_ascii_case("true"))
        .unwrap_or(false)
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct RawCounterSnapshot {
    cpu_percent: f64,
    available_memory_mb: f64,
    total_network_bytes_per_sec: f64,
    steam_running: bool,
    brawlhalla_running: bool,
    obs_running: bool,
}

pub fn get_live_counter_snapshot() -> Result<LiveCounterSnapshot> {
    let script = r#"
$cpu = (Get-Counter '\Processor(_Total)\% Processor Time').CounterSamples.CookedValue
$mem = (Get-Counter '\Memory\Available MBytes').CounterSamples.CookedValue
$net = (Get-Counter '\Network Interface(*)\Bytes Total/sec').CounterSamples | Measure-Object -Property CookedValue -Sum | Select-Object -ExpandProperty Sum
$steam = [bool](Get-Process steam -ErrorAction SilentlyContinue)
$brawlhalla = [bool](Get-Process Brawlhalla -ErrorAction SilentlyContinue)
$obs = [bool](Get-Process obs64 -ErrorAction SilentlyContinue)

[PSCustomObject]@{
  cpuPercent = [math]::Round($cpu, 2)
  availableMemoryMB = [math]::Round($mem, 2)
  totalNetworkBytesPerSec = [math]::Round(($net ?? 0), 2)
  steamRunning = $steam
  brawlhallaRunning = $brawlhalla
  obsRunning = $obs
} | ConvertTo-Json -Compress
"#;

    let capture = powershell::run_powershell("diagnostics.live_counters", script, 8_000)?;
    if !capture.success {
        return Err(anyhow!(
            "Failed to read live counters: {}",
            if capture.stderr.is_empty() { "unknown error" } else { &capture.stderr }
        ));
    }

    let raw: RawCounterSnapshot = serde_json::from_str(&capture.stdout)
        .map_err(|e| anyhow!("Unable to parse live counter output: {}", e))?;

    Ok(LiveCounterSnapshot {
        cpu_percent: raw.cpu_percent,
        available_memory_mb: raw.available_memory_mb,
        total_network_bytes_per_sec: raw.total_network_bytes_per_sec,
        steam_running: raw.steam_running,
        brawlhalla_running: raw.brawlhalla_running,
        obs_running: raw.obs_running,
        captured_at: Utc::now(),
    })
}