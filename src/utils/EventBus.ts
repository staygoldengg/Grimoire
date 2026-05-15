// Vera's Grimoire — Event Bus (event-driven core)
export type EvtType =
  | 'CMD_START' | 'CMD_OK' | 'CMD_FAIL' | 'CMD_SKIP'
  | 'RB_REG' | 'RB_START' | 'RB_OK' | 'RB_FAIL'
  | 'SESSION_START' | 'SESSION_END' | 'BH_FOUND' | 'BH_LAUNCH' | 'BH_EXIT' | 'STEAM_FOUND'
  | 'PROFILE_APPLY' | 'SCAN_DONE' | 'NET_TEST' | 'SNAP_TAKEN' | 'TOAST' | 'AI_DONE' | 'METRIC';

export interface SysEvent {
  id: string;
  type: EvtType;
  ts: number;
  payload: Record<string, unknown>;
  sid?: string;
  cmdId?: string;
  sev: 'info' | 'success' | 'warning' | 'error';
}

export class EventBus {
  private ls = new Map<string, Set<(e: SysEvent) => void>>();
  private hist: SysEvent[] = [];

  emit(type: EvtType, payload: Record<string, unknown> = {}, opts: Partial<SysEvent> = {}): SysEvent {
    const e: SysEvent = {
      id: `e${Date.now()}${Math.random().toString(36).slice(2, 5)}`,
      type,
      payload,
      ts: Date.now(),
      sev: opts.sev ?? 'info',
      sid: opts.sid,
      cmdId: opts.cmdId,
    };
    this.hist = [...this.hist.slice(-499), e];
    this.ls.get(type)?.forEach(f => f(e));
    this.ls.get('*')?.forEach(f => f(e));
    return e;
  }

  on(t: EvtType | '*', fn: (e: SysEvent) => void) {
    if (!this.ls.has(t)) this.ls.set(t, new Set());
    this.ls.get(t)!.add(fn);
    return () => this.ls.get(t)!.delete(fn);
  }

  history(n = 100) {
    return this.hist.slice(-n);
  }
}

export const bus = new EventBus();
