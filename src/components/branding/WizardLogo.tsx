import wizardMark from '../../assets/branding/vera-wizard-mark.svg';

interface WizardLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function WizardLogo({ size = 'md', className = '' }: WizardLogoProps) {
  return <img src={wizardMark} alt="Vera wizard mark" className={`wizard-logo wizard-logo-${size} ${className}`.trim()} />;
}