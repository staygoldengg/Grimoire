import { invoke } from '@tauri-apps/api/core';
import type { SessionSnapshot } from './types';

export function listRollbackSessions(): Promise<SessionSnapshot[]> {
  return invoke('list_rollback_sessions');
}
