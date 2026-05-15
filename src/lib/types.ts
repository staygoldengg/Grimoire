export type CommandRisk = 'safe' | 'moderate' | 'advanced' | 'experimental';

export type CommandCategory =
  | 'power'
  | 'cpu'
  | 'gpu-info'
  | 'memory'
  | 'storage'
  | 'cleanup'
  | 'process'
  | 'services'
  | 'network'
  | 'dns'
  | 'adapter'
  | 'audio'
  | 'launch'
  | 'diagnostics'
  | 'monitoring'
  | 'steam'
  | 'brawlhalla'
  | 'overlay'
  | 'streaming'
  | 'rollback'
  | 'session';

export type RollbackType =
  | 'none'
  | 'service_state'
  | 'power_scheme'
  | 'adapter_feature'
  | 'process_restart_hint'
  | 'temp_cleanup_nonrestorable'
  | 'config_restore'
  | 'session_restore'
  | 'custom';

export interface CommandDefinition {
  id: string;
  name: string;
  description: string;
  category: CommandCategory;
  tags: string[];
  risk: CommandRisk;
  requiresAdmin: boolean;
  reversible: boolean;
  rollbackType: RollbackType;
  recommendedForBrawlhalla: boolean;
  enabledByDefault: boolean;
  experimental: boolean;
  windowsSupport: string[];
  command: string;
  prechecks: string[];
  postchecks: string[];
  timeoutMs: number;
  notes?: string;
}

export interface OptimizationProfile {
  id: string;
  name: string;
  description: string;
  includedCommandIds: string[];
  excludedCommandIds: string[];
  autoLaunch: boolean;
  autoRollback: boolean;
  riskCeiling: CommandRisk;
  adminRequired: boolean;
  launchMode: 'steam' | 'exe' | 'none';
  monitoringEnabled: boolean;
  notificationMode: 'quiet' | 'standard' | 'verbose';
}

export interface BrawlhallaStatus {
  detected: boolean;
  launchTarget: string;
  processName: string;
}

export interface SystemSummary {
  appName: string;
  platform: string;
  admin: boolean;
  readinessScore: number;
  recommendation: string;
  activePowerPlan: string;
  activeAdapter: string;
  linkSpeed: string;
  cpuLabel: string;
  cpuUsagePercent: number;
  memoryUsagePercent: number;
  steamDetected: boolean;
  brawlhalla: BrawlhallaStatus;
}

export interface AppStatus {
  registryLoaded: boolean;
  profileCount: number;
  rollbackAvailable: boolean;
  commandCount: number;
  lastSessionId?: string;
}

export interface SettingsState {
  theme: string;
  autoLaunch: boolean;
  autoRollback: boolean;
  experimentalMode: boolean;
  restoreAfterCrash: boolean;
  protectDiscord?: boolean;
}

export interface LogEntry {
  timestamp: string;
  level: 'info' | 'warn' | 'error';
  scope: string;
  message: string;
  sessionId?: string;
}

export interface RegistrySummary {
  version: number;
  supportedCommandCount: number;
  commands: CommandDefinition[];
}

export interface BootstrapPayload {
  status: AppStatus;
  system: SystemSummary;
  registry: RegistrySummary;
  profiles: OptimizationProfile[];
  logs: LogEntry[];
  settings: SettingsState;
}

export interface ExecutionRun {
  sessionId: string;
  success: boolean;
  appliedCount: number;
  rollbackRegistered: boolean;
  warnings: string[];
  results: Array<{
    id: string;
    success: boolean;
    stdout: string;
    stderr: string;
    durationMs: number;
    rollbackRegistered: boolean;
  }>;
}

export interface RollbackItem {
  commandId: string;
  rollbackType: string;
  rollbackCommand?: string;
  capturedState: any;
}

export interface SessionSnapshot {
  sessionId: string;
  createdAt: string;
  items: RollbackItem[];
}

export interface LiveCounterSnapshot {
  cpuPercent: number;
  availableMemoryMb: number;
  totalNetworkBytesPerSec: number;
  steamRunning: boolean;
  brawlhallaRunning: boolean;
  obsRunning: boolean;
  capturedAt: string;
}