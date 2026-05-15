interface ToggleSwitchProps {
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
}

export function ToggleSwitch({ checked, onChange, disabled = false }: ToggleSwitchProps) {
  return <button type="button" className={`toggle ${checked ? 'active' : ''}`} onClick={onChange} aria-pressed={checked} disabled={disabled} />;
}