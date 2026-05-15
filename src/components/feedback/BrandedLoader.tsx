import { WizardLogo } from '../branding/WizardLogo';

interface BrandedLoaderProps {
  label: string;
  detail: string;
}

export function BrandedLoader({ label, detail }: BrandedLoaderProps) {
  return (
    <div className="loader-shell">
      <div className="loader-card">
        <div className="loader-brand-row">
          <WizardLogo size="sm" />
          <div className="loader-orb" />
        </div>
        <p className="eyebrow" style={{ marginTop: 18 }}>Omnivera loader</p>
        <h2>{label}</h2>
        <p className="muted-copy">{detail}</p>
      </div>
    </div>
  );
}