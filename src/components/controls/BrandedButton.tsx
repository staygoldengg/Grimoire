import type { ButtonHTMLAttributes, PropsWithChildren } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'launch' | 'rollback';

interface BrandedButtonProps extends PropsWithChildren, ButtonHTMLAttributes<HTMLButtonElement> {
  variant: Variant;
  loading?: boolean;
}

export function BrandedButton({ variant, loading = false, children, className = '', disabled, ...props }: BrandedButtonProps) {
  const isDisabled = Boolean(disabled || loading);
  return (
    <button
      {...props}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={`button-base button-${variant} ${loading ? 'is-loading' : ''} ${className}`.trim()}
    >
      {loading ? (
        <span className="button-loading-content">
          <span className="button-loading-dot" aria-hidden="true" />
          Working...
        </span>
      ) : children}
    </button>
  );
}