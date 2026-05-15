use anyhow::Result;

use crate::models::{CommandDefinition, SystemSummary};

pub fn validate(command: &CommandDefinition, system: &SystemSummary) -> Result<Vec<String>> {
    let mut warnings = Vec::new();
    for check in &command.prechecks {
        if check == "requires_admin" && !system.admin {
            warnings.push(String::from("Administrator privileges are required for this command."));
        }
        if check == "steam_detected" && !system.steam_detected {
            warnings.push(String::from("Steam was not detected on this system."));
        }
        if check == "brawlhalla_detected" && !system.brawlhalla.detected {
            warnings.push(String::from("Brawlhalla path detection has not succeeded yet."));
        }
    }
    Ok(warnings)
}