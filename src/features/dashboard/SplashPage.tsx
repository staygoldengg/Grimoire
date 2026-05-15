import { BrandedButton } from '../../components/controls/BrandedButton';
import { WizardLogo } from '../../components/branding/WizardLogo';
import type { UseGrimoireApp } from '../../hooks/useGrimoireApp';

interface SplashPageProps {
  app: UseGrimoireApp;
  onOpen: () => void;
}

export function SplashPage({ app, onOpen }: SplashPageProps) {
  return (
    <div className="splash-shell">
      <section className="splash-card">
        <div className="splash-copy">
          <p className="eyebrow">Omnivera branding</p>
          <h1>Vera's Grimoire</h1>
          <p>Omnivera presents: Vera's Grimoire. A wizard-forged, pro-grade optimization console for Brawlhalla—tuned for mastery, safety, and total session control.</p>
          <div className="splash-stat-grid">
            <div className="splash-stat"><strong>Admin</strong><br />{app.bootstrap?.system.admin ? 'Detected' : 'Recommended'}</div>
            <div className="splash-stat"><strong>Brawlhalla</strong><br />{app.bootstrap?.system.brawlhalla.detected ? 'Arena path found' : 'Not found yet'}</div>
            <div className="splash-stat"><strong>Registry</strong><br />{app.bootstrap?.status.commandCount ?? 0} commands mapped</div>
          </div>
          <div className="button-row wrap splash-actions">
            <BrandedButton onClick={onOpen} variant="primary" disabled={app.isBusy}>Open the Grimoire</BrandedButton>
            <BrandedButton onClick={() => app.applyProfile('vera-default')} variant="secondary" disabled={app.isBusy}>Prepare Vera Default</BrandedButton>
          </div>
        </div>
        <div className="art-placeholder art-panel-final">
          <WizardLogo size="lg" className="splash-wizard" />
          <div>
            <strong>Vera mark</strong>
            <p>The shipped wizard crest is now embedded directly into the product identity for the splash, banner, sidebar, and desktop packaging.</p>
          </div>
        </div>
      </section>
    </div>
  );
}