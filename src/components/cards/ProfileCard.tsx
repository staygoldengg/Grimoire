import type { OptimizationProfile } from '../../lib/types';
import { BrandedButton } from '../controls/BrandedButton';
import { RiskBadge } from '../controls/RiskBadge';

interface ProfileCardProps {
  profile: OptimizationProfile;
  active: boolean;
  onApply: () => void;
  onInspect: () => void;
  disabled?: boolean;
}

export function ProfileCard({ profile, active, onApply, onInspect, disabled = false }: ProfileCardProps) {
  return (
    <article className="profile-card">
      <div>
        <p className="eyebrow">{active ? 'Active seal' : 'Default profile'}</p>
        <h3>{profile.name}</h3>
        <p>{profile.description}</p>
      </div>
      <div className="profile-meta">
        <RiskBadge risk={profile.riskCeiling} />
        <span className="micro-pill">{profile.includedCommandIds.length} commands</span>
        <span className="micro-pill">{profile.autoRollback ? 'Auto rollback' : 'Manual rollback'}</span>
      </div>
      <div className="button-row wrap">
        <BrandedButton onClick={onApply} variant="primary" disabled={disabled}>Apply Profile</BrandedButton>
        <BrandedButton onClick={onInspect} variant="ghost" disabled={disabled}>Inspect Commands</BrandedButton>
      </div>
    </article>
  );
}