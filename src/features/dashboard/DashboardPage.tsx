import { useEffect, useState } from 'react';
import type { AppPage } from '../../app/App';
import { BrandBanner } from '../../components/branding/BrandBanner';
import { ModuleCard } from '../../components/cards/ModuleCard';
import { StatusCard } from '../../components/cards/StatusCard';
import { BrandedButton } from '../../components/controls/BrandedButton';
import { LogViewer } from '../../components/feedback/LogViewer';
import type { UseGrimoireApp } from '../../hooks/useGrimoireApp';
import { getLiveCounterSnapshot } from '../../lib/api';
import type { LiveCounterSnapshot } from '../../lib/types';

interface DashboardPageProps {
  app: UseGrimoireApp;
  onNavigate: (page: AppPage) => void;
}

export function DashboardPage({ app, onNavigate }: DashboardPageProps) {
  const [live, setLive] = useState<LiveCounterSnapshot>();
  const [nowMs, setNowMs] = useState(() => Date.now());
  const featuredProfile = app.activeProfile ?? app.bootstrap?.profiles[0];
  const activeCommands = featuredProfile?.includedCommandIds.length ?? 0;

  useEffect(() => {
    let mounted = true;

    const refreshLive = async () => {
      try {
        const snapshot = await getLiveCounterSnapshot();
        if (mounted) {
          setLive(snapshot);
        }
      } catch {
        // Keep dashboard stable if diagnostics sampling fails.
      }
    };

    void refreshLive();
    const timer = window.setInterval(() => {
      void refreshLive();
    }, 5000);

    return () => {
      mounted = false;
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, []);

  const cpuPercent = live?.cpuPercent;
  const availableMemoryMb = live?.availableMemoryMb;
  const networkBytesPerSec = live?.totalNetworkBytesPerSec;
  const networkMbps = networkBytesPerSec ? (networkBytesPerSec * 8) / 1_000_000 : 0;
  const liveSteamDetected = live?.steamRunning ?? app.bootstrap?.system.steamDetected;
  const capturedAtMs = live?.capturedAt ? Date.parse(live.capturedAt) : Number.NaN;
  const liveAgeSeconds = Number.isFinite(capturedAtMs)
    ? Math.max(0, Math.floor((nowMs - capturedAtMs) / 1000))
    : undefined;
  const liveBadgeText = liveAgeSeconds === undefined
    ? 'Live unavailable'
    : `Live | updated ${liveAgeSeconds}s ago`;
  const powerDetail = cpuPercent !== undefined
    ? `${app.bootstrap?.system.admin ? 'Admin confirmed' : 'Admin recommended for full tuning'} | CPU ${cpuPercent.toFixed(0)}%`
    : app.bootstrap?.system.admin ? 'Admin confirmed' : 'Admin recommended for full tuning';
  const networkDetail = networkBytesPerSec !== undefined
    ? `Live throughput ${networkMbps.toFixed(2)} Mbps`
    : app.bootstrap?.system.linkSpeed ?? 'Link speed unavailable';
  const readinessDetail = availableMemoryMb !== undefined
    ? `${app.bootstrap?.system.recommendation ?? 'Awaiting diagnostics.'} | RAM avail ${availableMemoryMb.toFixed(0)} MB`
    : app.bootstrap?.system.recommendation ?? 'Awaiting diagnostics.';

  return (
    <div className="page-grid">
      <BrandBanner
        title="Vera's Grimoire"
        subtitle="A Brawlhalla session console focused on safe, reversible preparation."
        aside={
          <div className="banner-actions">
            <BrandedButton onClick={() => app.applyProfile('ranked-ritual')} variant="primary" disabled={app.isBusy}>Prepare Ranked Ritual</BrandedButton>
            <BrandedButton onClick={() => app.optimizeAndLaunch()} variant="launch" loading={app.busyAction === 'Optimize + Launch'} disabled={app.isBusy && app.busyAction !== 'Optimize + Launch'}>Optimize + Launch</BrandedButton>
          </div>
        }
      />

      <div className="stats-grid">
        <StatusCard title="System readiness" value={`${app.bootstrap?.system.readinessScore ?? 0}%`} detail={readinessDetail} tone="active" />
        <StatusCard title="Power plan" value={app.bootstrap?.system.activePowerPlan ?? 'Unknown'} detail={powerDetail} tone="neutral" />
        <StatusCard title="Network ward" value={app.bootstrap?.system.activeAdapter ?? 'No adapter'} detail={networkDetail} tone="neutral" />
        <StatusCard title="Arena path" value={app.bootstrap?.system.brawlhalla.detected ? 'Detected' : 'Not found'} detail={app.bootstrap?.system.brawlhalla.launchTarget ?? 'Steam / exe path not resolved'} tone={app.bootstrap?.system.brawlhalla.detected ? 'success' : 'warning'} />
      </div>

      <div className="content-grid content-grid-two">
        <section className="panel panel-hero">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Quick rites</p>
              <h2>Session preparation</h2>
            </div>
          </div>
          <div className="button-row wrap">
            <BrandedButton onClick={() => app.applyProfile('vera-default')} variant="primary" disabled={app.isBusy}>Cast Optimization</BrandedButton>
            <BrandedButton onClick={() => app.applyProfile('tournament-mode')} variant="secondary" disabled={app.isBusy}>Tournament Mode</BrandedButton>
            <BrandedButton onClick={() => app.applyProfile('stream-safe')} variant="secondary" disabled={app.isBusy}>Stream Safe Mode</BrandedButton>
            <BrandedButton onClick={() => app.rollbackLastSession()} variant="rollback" disabled={app.isBusy}>Restore Last Seal</BrandedButton>
          </div>
          <div className="hero-footnote">Active profile: <strong>{featuredProfile?.name ?? 'None selected'}</strong> with {activeCommands} mapped commands.</div>
        </section>

        <section className="panel status-column">
          <div className="panel-header compact">
            <div>
              <p className="eyebrow">Session watch</p>
              <h2>Live state</h2>
            </div>
            <div className="button-row" style={{ gap: 8 }}>
              <span className={`status-pill ${liveAgeSeconds !== undefined ? 'success' : 'idle'}`}>{liveBadgeText}</span>
              <span className={`status-pill ${app.lastRun?.success ? 'success' : 'idle'}`}>{app.lastRun?.success ? 'Seal Applied' : 'Idle'}</span>
            </div>
          </div>
          <dl className="definition-list">
            <div><dt>Steam</dt><dd>{liveSteamDetected ? 'Detected' : 'Missing'}</dd></div>
            <div><dt>Profile</dt><dd>{featuredProfile?.name ?? 'Unbound'}</dd></div>
            <div><dt>Rollback</dt><dd>{app.bootstrap?.status.rollbackAvailable ? 'Ready' : 'No checkpoint'}</dd></div>
            <div><dt>Session ID</dt><dd>{app.lastRun?.sessionId ?? 'No active seal'}</dd></div>
          </dl>
        </section>
      </div>

      <div className="content-grid content-grid-three">
        <ModuleCard title="Latency Purge" description="Clean DNS cache, inspect adapter state, and prepare launch hygiene without claiming impossible routing gains." tag="Network Ward" onOpen={() => onNavigate('modules')} />
        <ModuleCard title="Audio Attunement" description="Verify default endpoint, audio services, and stream-safe device readiness before queueing ranked." tag="Audio Clarity" onOpen={() => onNavigate('modules')} />
        <ModuleCard title="Profile Vault" description="Review the default Omnivera rituals, risk ceilings, and auto-launch behavior before applying them." tag="Profiles" onOpen={() => onNavigate('profiles')} />
      </div>

      <section className="panel">
        <div className="panel-header compact">
          <div>
            <p className="eyebrow">Session ledger</p>
            <h2>Latest command flow</h2>
          </div>
          <BrandedButton onClick={() => onNavigate('logs')} variant="ghost">Open full logs</BrandedButton>
        </div>
        <LogViewer entries={app.bootstrap?.logs.slice(0, 6) ?? []} />
      </section>
    </div>
  );
}
