use std::{collections::HashMap, fs};

use anyhow::Result;
use serde_json::Value;
use tauri::AppHandle;

use crate::{models::{CommandDefinition, CommandFamily, CommandFamilyItem, RegistrySeed, RegistrySummary}, utils::paths};

pub fn load_registry(app: &AppHandle) -> Result<RegistrySummary> {
    let path = paths::resource_root(app).join("registry").join("commands.seed.json");
    let seed: RegistrySeed = serde_json::from_slice(&fs::read(path)?)?;
    let mut commands = seed.base_commands.clone();
    for family in seed.families {
        commands.extend(expand_family(&family));
    }
    commands.sort_by(|left, right| left.id.cmp(&right.id));
    Ok(RegistrySummary {
        version: seed.version,
        supported_command_count: commands.len(),
        commands,
    })
}

fn expand_family(family: &CommandFamily) -> Vec<CommandDefinition> {
    family.items.iter().map(|item| expand_item(family, item)).collect()
}

fn expand_item(family: &CommandFamily, item: &CommandFamilyItem) -> CommandDefinition {
    let values = item.variables.as_object().cloned().unwrap_or_default().into_iter().collect::<HashMap<String, Value>>();
    CommandDefinition {
        id: replace_tokens(&family.id_template, &values, &item.slug),
        name: replace_tokens(&family.template.name_template, &values, &item.slug),
        description: replace_tokens(&family.template.description_template, &values, &item.slug),
        category: family.template.category.clone(),
        tags: family.template.tags.clone(),
        risk: family.template.risk.clone(),
        requires_admin: family.template.requires_admin,
        reversible: family.template.reversible,
        rollback_type: family.template.rollback_type.clone(),
        recommended_for_brawlhalla: family.template.recommended_for_brawlhalla,
        enabled_by_default: family.template.enabled_by_default,
        experimental: family.template.experimental,
        windows_support: family.template.windows_support.clone(),
        command: replace_tokens(&family.template.command_template, &values, &item.slug),
        prechecks: family.template.prechecks.iter().map(|value| replace_tokens(value, &values, &item.slug)).collect(),
        postchecks: family.template.postchecks.iter().map(|value| replace_tokens(value, &values, &item.slug)).collect(),
        timeout_ms: family.template.timeout_ms,
        notes: family.template.notes.clone(),
    }
}

fn replace_tokens(input: &str, values: &HashMap<String, Value>, slug: &str) -> String {
    let mut output = input.replace("{slug}", slug);
    for (key, value) in values {
        let token = format!("{{{key}}}");
        let replacement = value.as_str().map(ToOwned::to_owned).unwrap_or_else(|| value.to_string());
        output = output.replace(&token, &replacement);
    }
    output
}