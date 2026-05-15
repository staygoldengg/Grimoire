import { BrandedButton } from '../../components/controls/BrandedButton';
import { ToggleSwitch } from '../../components/controls/ToggleSwitch';
import type { UseGrimoireApp } from '../../hooks/useGrimoireApp';

interface SettingsPageProps {
  app: UseGrimoireApp;
}

export function SettingsPage({ app }: SettingsPageProps) {
  if (!app.bootstrap) {
    return null;
  }

  return (
    <div className="page-grid">
      <section className="panel">
        <div className="panel-header compact">
          <div>
            <p className="eyebrow">Control seals</p>
            <h2>Settings</h2>
          </div>
        </div>
        <div className="settings-grid">
          <label className="setting-row"><span>Auto-launch after optimize</span><ToggleSwitch checked={app.bootstrap.settings.autoLaunch} onChange={() => app.toggleSetting('autoLaunch')} disabled={app.isBusy} /></label>
          <label className="setting-row"><span>Auto-rollback on exit</span><ToggleSwitch checked={app.bootstrap.settings.autoRollback} onChange={() => app.toggleSetting('autoRollback')} disabled={app.isBusy} /></label>
          <label className="setting-row"><span>Experimental mode</span><ToggleSwitch checked={app.bootstrap.settings.experimentalMode} onChange={() => app.toggleSetting('experimentalMode')} disabled={app.isBusy} /></label>
          <label className="setting-row"><span>Restore after crash</span><ToggleSwitch checked={app.bootstrap.settings.restoreAfterCrash} onChange={() => app.toggleSetting('restoreAfterCrash')} disabled={app.isBusy} /></label>
          <label className="setting-row"><span>Theme skin</span><strong>{app.bootstrap.settings.theme}</strong></label>
          <label className="setting-row"><span>Protect Discord (don’t close Discord)</span><ToggleSwitch checked={!!app.bootstrap.settings.protectDiscord} onChange={() => app.toggleSetting('protectDiscord')} disabled={app.isBusy} /></label>
        </div>
        <div className="button-row" style={{ marginTop: 18 }}>
          <BrandedButton onClick={() => app.refresh()} variant="secondary" loading={app.busyAction === 'Refreshing state'} disabled={app.isBusy && app.busyAction !== 'Refreshing state'}>Reload state</BrandedButton>
          <BrandedButton onClick={() => app.rollbackLastSession()} variant="rollback" disabled={app.isBusy}>Restore Last Seal</BrandedButton>
        </div>
      </section>
    </div>
  );
}
