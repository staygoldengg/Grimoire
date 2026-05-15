import type { AppPage } from '../../app/App';
import { WizardLogo } from '../branding/WizardLogo';

interface SidebarNavProps {
  page: AppPage;
  onNavigate: (page: AppPage) => void;
}

const entries: Array<{ id: AppPage; label: string; copy: string }> = [
  { id: 'dashboard', label: 'Dashboard', copy: 'Readiness and launch flow.' },
  { id: 'modules', label: 'Modules', copy: 'Power, network, audio rituals.' },
  { id: 'rollback', label: 'Rollback', copy: 'Restore a previous seal.' },
  { id: 'profiles', label: 'Profiles', copy: 'Choose ranked, stream, or daily.' },
  { id: 'logs', label: 'Logs', copy: 'Session history and warnings.' },
  { id: 'settings', label: 'Settings', copy: 'Safety rules and visuals.' },
];

export function SidebarNav({ page, onNavigate }: SidebarNavProps) {
  return (
    <aside className="sidebar-shell">
      <div className="sidebar-brand">
        <div className="sidebar-brand-lockup">
          <WizardLogo size="md" />
          <div>
            <div className="brand-mark">Omnivera</div>
            <div className="brand-title">Vera's Grimoire</div>
          </div>
        </div>
        <div className="brand-sub">Arcane-grade Brawlhalla tuning with safe rollbacks, quick prep, and clean control.</div>
      </div>
      <nav className="nav-list">
        {entries.map((entry) => (
          <button key={entry.id} className={`nav-button ${page === entry.id ? 'active' : ''}`} onClick={() => onNavigate(entry.id)}>
            <span className="nav-label">{entry.label}</span>
            <span className="nav-copy">{entry.copy}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
}