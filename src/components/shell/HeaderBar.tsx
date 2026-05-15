import type { AppPage } from '../../app/App';
import type { UseGrimoireApp } from '../../hooks/useGrimoireApp';
import { BrandedButton } from '../controls/BrandedButton';

interface HeaderBarProps {
  app: UseGrimoireApp;
  page: AppPage;
}

const labels: Record<AppPage, string> = {
  dashboard: 'Open the Grimoire',
  modules: 'Cast Optimization',
  profiles: 'Seal a Profile',
  logs: 'Read the Ledger',
  settings: 'Tune the Wards',
  rollback: 'Restore a Session',
};

export function HeaderBar({ app, page }: HeaderBarProps) {
  return (
    <header className="appbar">
      <div className="appbar-title">
        <span className="brand-mark">Omnivera</span>
        <span className="brand-title">Vera's Grimoire</span>
      </div>
      <div className="appbar-center">
        <h1>{labels[page]}</h1>
      </div>
      <div className="appbar-actions">
        <span className="status-chip chip-reveal" title={`${app.bootstrap?.status.commandCount ?? 0} commands loaded`}>
          <span className="chip-short">{app.bootstrap?.status.commandCount ?? 0}</span>
          <span className="chip-long">{app.bootstrap?.status.commandCount ?? 0} commands</span>
        </span>
        <span className={`status-chip chip-reveal ${app.bootstrap?.status.rollbackAvailable ? 'chip-ready' : ''}`} title={app.bootstrap?.status.rollbackAvailable ? 'Rollback seal is ready' : 'No rollback seal stored yet'}>
          <span className="chip-short">{app.bootstrap?.status.rollbackAvailable ? '✦' : '○'}</span>
          <span className="chip-long">{app.bootstrap?.status.rollbackAvailable ? 'Rollback Ready' : 'No Seal Stored'}</span>
        </span>
        <BrandedButton
          onClick={() => app.optimizeAndLaunch()}
          variant="launch"
          loading={app.busyAction === 'Optimize + Launch'}
          disabled={app.isBusy && app.busyAction !== 'Optimize + Launch'}
        >
          Launch the Client
        </BrandedButton>
      </div>
    </header>
  );
}