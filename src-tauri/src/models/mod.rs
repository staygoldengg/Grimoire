use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use serde_json::Value;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum CommandRisk {
    Safe,
    Moderate,
    Advanced,
    Experimental,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum RollbackType {
    None,
    ServiceState,
    PowerScheme,
    AdapterFeature,
    ProcessRestartHint,
    TempCleanupNonrestorable,
    ConfigRestore,
    SessionRestore,
    Custom,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CommandDefinition {
    pub id: String,
    pub name: String,
    pub description: String,
    pub category: String,
    pub tags: Vec<String>,
    pub risk: CommandRisk,
    pub requires_admin: bool,
    pub reversible: bool,
    pub rollback_type: RollbackType,
    pub recommended_for_brawlhalla: bool,
    pub enabled_by_default: bool,
    pub experimental: bool,
    pub windows_support: Vec<String>,
    pub command: String,
    pub prechecks: Vec<String>,
    pub postchecks: Vec<String>,
    pub timeout_ms: u64,
    pub notes: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CommandTemplate {
    pub category: String,
    pub tags: Vec<String>,
    pub risk: CommandRisk,
    pub requires_admin: bool,
    pub reversible: bool,
    pub rollback_type: RollbackType,
    pub recommended_for_brawlhalla: bool,
    pub enabled_by_default: bool,
    pub experimental: bool,
    pub windows_support: Vec<String>,
    pub name_template: String,
    pub description_template: String,
    pub command_template: String,
    pub prechecks: Vec<String>,
    pub postchecks: Vec<String>,
    pub timeout_ms: u64,
    pub notes: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CommandFamilyItem {
    pub slug: String,
    pub variables: Value,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CommandFamily {
    pub family_id: String,
    pub id_template: String,
    pub template: CommandTemplate,
    pub items: Vec<CommandFamilyItem>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RegistrySeed {
    pub version: u32,
    pub base_commands: Vec<CommandDefinition>,
    pub families: Vec<CommandFamily>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RegistrySummary {
    pub version: u32,
    pub supported_command_count: usize,
    pub commands: Vec<CommandDefinition>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct OptimizationProfile {
    pub id: String,
    pub name: String,
    pub description: String,
    pub included_command_ids: Vec<String>,
    pub excluded_command_ids: Vec<String>,
    pub auto_launch: bool,
    pub auto_rollback: bool,
    pub risk_ceiling: CommandRisk,
    pub admin_required: bool,
    pub launch_mode: String,
    pub monitoring_enabled: bool,
    pub notification_mode: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BrawlhallaStatus {
    pub detected: bool,
    pub launch_target: String,
    pub process_name: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SystemSummary {
    pub app_name: String,
    pub platform: String,
    pub admin: bool,
    pub readiness_score: u8,
    pub recommendation: String,
    pub active_power_plan: String,
    pub active_adapter: String,
    pub link_speed: String,
    pub cpu_label: String,
    pub cpu_usage_percent: u8,
    pub memory_usage_percent: u8,
    pub steam_detected: bool,
    pub brawlhalla: BrawlhallaStatus,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LiveCounterSnapshot {
    pub cpu_percent: f64,
    pub available_memory_mb: f64,
    pub total_network_bytes_per_sec: f64,
    pub steam_running: bool,
    pub brawlhalla_running: bool,
    pub obs_running: bool,
    pub captured_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AppStatus {
    pub registry_loaded: bool,
    pub profile_count: u32,
    pub rollback_available: bool,
    pub command_count: u32,
    pub last_session_id: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct SettingsState {
    pub theme: String,
    pub auto_launch: bool,
    pub auto_rollback: bool,
    pub experimental_mode: bool,
    pub restore_after_crash: bool,
    pub protect_discord: Option<bool>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LogEntry {
    pub timestamp: DateTime<Utc>,
    pub level: String,
    pub scope: String,
    pub message: String,
    pub session_id: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RollbackItem {
    pub command_id: String,
    pub rollback_type: RollbackType,
    pub rollback_command: Option<String>,
    pub captured_state: Value,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SessionSnapshot {
    pub session_id: String,
    pub created_at: DateTime<Utc>,
    pub items: Vec<RollbackItem>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ExecutionResult {
    pub id: String,
    pub command: String,
    pub started_at: DateTime<Utc>,
    pub finished_at: DateTime<Utc>,
    pub duration_ms: u128,
    pub success: bool,
    pub exit_code: i32,
    pub stdout: String,
    pub stderr: String,
    pub rollback_registered: bool,
    pub warnings: Vec<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ExecutionRun {
    pub session_id: String,
    pub success: bool,
    pub applied_count: usize,
    pub rollback_registered: bool,
    pub warnings: Vec<String>,
    pub results: Vec<ExecutionResult>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BootstrapPayload {
    pub status: AppStatus,
    pub system: SystemSummary,
    pub registry: RegistrySummary,
    pub profiles: Vec<OptimizationProfile>,
    pub logs: Vec<LogEntry>,
    pub settings: SettingsState,
}
