import type { AppPage } from '../../app/App';
import { ProfileCard } from '../../components/cards/ProfileCard';
import type { UseGrimoireApp } from '../../hooks/useGrimoireApp';

interface ProfilesPageProps {
  app: UseGrimoireApp;
  onNavigate: (page: AppPage) => void;
}

export function ProfilesPage({ app, onNavigate }: ProfilesPageProps) {
  return (
    <div className="page-grid">
      <section className="panel panel-hero">
        <div className="panel-header compact">
          <div>
            <p className="eyebrow">Profile vault</p>
            <h2>Default rituals</h2>
          </div>
          <div className="hero-footnote">Editable JSON-backed profiles with launch, rollback, monitoring, and safety metadata.</div>
        </div>
      </section>
      <div className="content-grid content-grid-three">
        {app.bootstrap?.profiles.map((profile) => (
          <ProfileCard
            key={profile.id}
            profile={profile}
            active={app.activeProfile?.id === profile.id}
            onApply={() => app.applyProfile(profile.id)}
            onInspect={() => onNavigate('modules')}
            disabled={app.isBusy}
          />
        ))}
      </div>
    </div>
  );
}
