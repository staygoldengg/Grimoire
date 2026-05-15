import type { ReactNode } from 'react';
import { WizardLogo } from './WizardLogo';

interface BrandBannerProps {
  title: string;
  subtitle: string;
  aside?: ReactNode;
}

export function BrandBanner({ title, subtitle, aside }: BrandBannerProps) {
  return (
    <section className="panel panel-hero">
      <div className="panel-header">
        <div className="brand-banner-copy">
          <div className="brand-banner-lockup">
            <WizardLogo size="sm" />
            <div>
              <p className="eyebrow">Omnivera command console</p>
              <h2>{title}</h2>
            </div>
          </div>
          <p className="muted-copy">Omnivera-forged optimization for Brawlhalla: precise, safe, and battle-ready.</p>
        </div>
        {aside}
      </div>
    </section>
  );
}