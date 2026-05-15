import { invoke } from '@tauri-apps/api/core';
import type { BootstrapPayload, ExecutionRun, LiveCounterSnapshot, SettingsState } from './types';

export function getBootstrapData(): Promise<BootstrapPayload> {
  return invoke('get_bootstrap_data');
}

export function applyProfile(profileId: string, dryRun = false): Promise<ExecutionRun> {
  return invoke('apply_profile', { profileId, dryRun });
}

export function runCommands(commandIds: string[], dryRun = false): Promise<ExecutionRun> {
  return invoke('execute_commands', { commandIds, dryRun });
}

export function rollbackSession(sessionId: string): Promise<any> {
  return invoke('rollback_session', { sessionId });
}

export function rollbackLastSession(): Promise<ExecutionRun> {
  return invoke('rollback_last_session');
}

export function launchBrawlhalla(): Promise<string> {
  return invoke('launch_brawlhalla');
}

export function saveSettings(settingsState: SettingsState): Promise<SettingsState> {
  return invoke('save_settings', { settingsState });
}

export function checkAdmin(): Promise<boolean> {
  return invoke('check_admin');
}

export function getLiveCounterSnapshot(): Promise<LiveCounterSnapshot> {
  return invoke('get_live_counter_snapshot');
}
