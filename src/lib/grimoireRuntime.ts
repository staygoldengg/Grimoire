import type { OptimizationProfile } from './types';

export interface SystemReadinessInput {
  cpu: number;
  ram: number;
  packetLoss: number;
  backgroundApps: number;
}

export interface SystemRecommendationInput {
  streaming: boolean;
  lowRAM: boolean;
}

export interface CommandValidation {
  requiresAdmin: boolean;
  safe: boolean;
  reversible: boolean;
  requiresRestart: boolean;
}

export interface SessionMetric {
  fps?: number;
  ping?: number;
  cpuUsage?: number;
  memoryUsage?: number;
  timestamp: number;
}

export interface SessionSeal {
  id: string;
  profile: string;
  commandsExecuted: string[];
  rollbackAvailable: boolean;
}

export interface PowerShellParseResult {
  status: 'success' | 'error';
  reason?: 'admin_required';
}

export interface CommandNode {
  id: string;
  dependsOn?: string[];
  execute: () => Promise<void>;
}

export const protectedProcesses = [
  'explorer.exe',
  'winlogon.exe',
  'csrss.exe',
  'dwm.exe',
] as const;

const forbiddenActions = [
  'memory_write',
  'dll_injection',
  'packet_spoof',
  'kernel_driver',
] as const;

export class CommandQueue {
  private queue: Array<() => Promise<void>> = [];
  private running = false;

  async add(task: () => Promise<void>): Promise<void> {
    this.queue.push(task);
    if (!this.running) {
      await this.process();
    }
  }

  private async process(): Promise<void> {
    this.running = true;
    while (this.queue.length) {
      const task = this.queue.shift();
      if (task) {
        await task();
      }
    }
    this.running = false;
  }
}

export async function runCommandTree(commands: CommandNode[]): Promise<void> {
  const executed = new Set<string>();

  async function executeNode(node: CommandNode): Promise<void> {
    if (executed.has(node.id)) {
      return;
    }

    if (node.dependsOn?.length) {
      for (const dep of node.dependsOn) {
        const dependency = commands.find((c) => c.id === dep);
        if (dependency) {
          await executeNode(dependency);
        }
      }
    }

    await node.execute();
    executed.add(node.id);
  }

  for (const command of commands) {
    await executeNode(command);
  }
}

export function calculateReadiness(data: SystemReadinessInput): number {
  let score = 100;
  if (data.cpu > 80) score -= 20;
  if (data.ram > 85) score -= 15;
  if (data.packetLoss > 1) score -= 20;
  if (data.backgroundApps > 15) score -= 10;
  return Math.max(score, 0);
}

export function recommendProfile(system: SystemRecommendationInput): string {
  if (system.streaming) {
    return 'Stream Safe';
  }
  if (system.lowRAM) {
    return 'Low-End Recovery';
  }
  return 'Ranked Ritual';
}

export function generateRecommendedProfile(system: {
  lowRAM: boolean;
  highPing: boolean;
  streaming: boolean;
}): string[] {
  const commands: string[] = [];

  if (system.lowRAM) {
    commands.push('cleanup_background');
  }
  if (system.highPing) {
    commands.push('flush_dns');
  }
  if (system.streaming) {
    commands.push('stream_safe');
  }

  return commands;
}

export function validateProfile(profile: Pick<OptimizationProfile, 'includedCommandIds'>): boolean {
  const commands = profile.includedCommandIds;
  if (commands.includes('disable_audio') && commands.includes('stream_mode')) {
    return false;
  }
  return true;
}

export function validateCommand(command: string): boolean {
  const candidate = command.toLowerCase();
  return !forbiddenActions.some((forbidden) => candidate.includes(forbidden));
}

export function parsePowerShellOutput(output: string): PowerShellParseResult {
  if (output.toLowerCase().includes('access denied')) {
    return {
      status: 'error',
      reason: 'admin_required',
    };
  }
  return { status: 'success' };
}

export function exportProfile<T>(profile: T): string {
  return JSON.stringify(profile, null, 2);
}

export function importProfile<T>(json: string): T {
  return JSON.parse(json) as T;
}
