import { useEffect, useState } from 'react';
import { applyProfile, getBootstrapData, launchBrawlhalla, rollbackLastSession, runCommands, saveSettings, rollbackSession } from '../lib/api';
import { listen } from '@tauri-apps/api/event';
import type { BootstrapPayload, ExecutionRun, SettingsState } from '../lib/types';
import { useToast } from '../components/feedback/ToastProvider';

export interface UseGrimoireApp {
  loading: boolean;
  isBusy: boolean;
  busyAction?: string;
  bootstrap?: BootstrapPayload;
  activeProfile?: BootstrapPayload['profiles'][number];
  lastRun?: ExecutionRun;
  refresh: () => Promise<void>;
  applyProfile: (profileId: string) => Promise<void>;
  runCommands: (commandIds: string[]) => Promise<void>;
  rollbackLastSession: () => Promise<void>;
  rollbackSession: (sessionId: string) => Promise<void>;
  optimizeAndLaunch: () => Promise<void>;
  toggleSetting: (key: keyof Omit<SettingsState, 'theme'>) => Promise<void>;
}

export default function useGrimoireApp(): UseGrimoireApp {
  const { showToast } = useToast();

  // Event-driven cache system
  const [loading, setLoading] = useState(true);
  const [bootstrap, setBootstrap] = useState<BootstrapPayload | undefined>(() => {
    try {
      const cached = window.localStorage.getItem('grimoire-bootstrap');
      return cached ? JSON.parse(cached) as BootstrapPayload : undefined;
    } catch {
      window.localStorage.removeItem('grimoire-bootstrap');
      return undefined;
    }
  });
  const [activeProfileId, setActiveProfileId] = useState<string>();
  const [lastRun, setLastRun] = useState<ExecutionRun>();
  const [isBusy, setIsBusy] = useState(false);
  const [busyAction, setBusyAction] = useState<string>();

  function normalizeError(error: unknown): string {
    if (typeof error === 'string') return error;
    if (error instanceof Error) return error.message;
    return 'Unexpected failure';
  }

  async function refreshData(silent = false) {
    if (!silent && !bootstrap) {
      setLoading(true);
    }

    try {
      const data = await getBootstrapData();
      setBootstrap(data);
      window.localStorage.setItem('grimoire-bootstrap', JSON.stringify(data));
    } catch (error) {
      showToast({
        type: 'error',
        message: 'Unable to load state',
        detail: normalizeError(error),
      });
      throw error;
    } finally {
      if (!silent && !bootstrap) {
        setLoading(false);
      }
    }
  }

  async function runWithBusy<T>(action: string, task: () => Promise<T>): Promise<T | undefined> {
    if (isBusy) {
      return undefined;
    }

    setIsBusy(true);
    setBusyAction(action);
    try {
      return await task();
    } catch (error) {
      showToast({
        type: 'error',
        message: `${action} failed`,
        detail: normalizeError(error),
      });
      return undefined;
    } finally {
      setBusyAction(undefined);
      setIsBusy(false);
    }
  }

  useEffect(() => {
    // Show cache instantly, then refresh
    if (!bootstrap) setLoading(true);
    void refreshData();
    // Listen for backend events to update cache/UI instantly
    const unlisten = listen('grimoire-data-changed', () => {
      void refreshData(true);
    });
    return () => { unlisten.then((fn) => fn()); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleProfile(profileId: string) {
    await runWithBusy('Applying profile', async () => {
      const result = await applyProfile(profileId);
      setActiveProfileId(profileId);
      setLastRun(result);
      const profile = bootstrap?.profiles.find((item) => item.id === profileId);
      if (bootstrap?.settings.autoLaunch || profile?.autoLaunch) {
        await launchBrawlhalla();
      }
      await refreshData(true);
    });
  }

  async function handleRunCommands(commandIds: string[]) {
    await runWithBusy('Running commands', async () => {
      const result = await runCommands(commandIds);
      setLastRun(result);
      await refreshData(true);
    });
  }

  async function handleRollback() {
    await runWithBusy('Restoring last seal', async () => {
      const result = await rollbackLastSession();
      setLastRun(result);
      await refreshData(true);
    });
  }

  async function optimizeAndLaunch() {
    await runWithBusy('Optimize + Launch', async () => {
      const targetProfile = activeProfileId ?? 'vera-default';
      const result = await applyProfile(targetProfile);
      setActiveProfileId(targetProfile);
      setLastRun(result);
      await launchBrawlhalla();
      await refreshData(true);
    });
  }

  async function toggleSetting(key: keyof Omit<SettingsState, 'theme'>) {
    await runWithBusy('Saving settings', async () => {
      const currentSettings = bootstrap?.settings;
      if (!currentSettings) {
        return;
      }
      const nextSettings = { ...currentSettings, [key]: !currentSettings[key] };
      const savedSettings = await saveSettings(nextSettings);
      setBootstrap((current) => current ? {
        ...current,
        settings: savedSettings,
      } : current);
    });
  }

  async function handleRollbackSession(sessionId: string) {
    await runWithBusy('Restoring session', async () => {
      await rollbackSession(sessionId);
      await refreshData(true);
    });
  }

  async function handleRefresh() {
    await runWithBusy('Refreshing state', async () => {
      await refreshData(true);
    });
  }

  return {
    loading,
    isBusy,
    busyAction,
    bootstrap,
    activeProfile: bootstrap?.profiles.find((profile) => profile.id === activeProfileId),
    lastRun,
    refresh: handleRefresh,
    applyProfile: handleProfile,
    runCommands: handleRunCommands,
    rollbackLastSession: handleRollback,
    rollbackSession: handleRollbackSession,
    optimizeAndLaunch,
    toggleSetting,
  };
}