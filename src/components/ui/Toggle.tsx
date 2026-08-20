import { cn } from '../../utils/cn';

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  id?: string;
  disabled?: boolean;
  size?: 'sm' | 'md';
}

export function Toggle({ checked, onChange, label, id, disabled, size = 'md' }: ToggleProps) {
  const inputId = id ?? `toggle-${Math.random().toString(36).slice(2, 7)}`;

  const track = {
    sm: 'w-8 h-4',
    md: 'w-10 h-5',
  };
  const thumb = {
    sm: 'w-3 h-3 top-0.5 left-0.5',
    md: 'w-4 h-4 top-0.5 left-0.5',
  };
  const translate = {
    sm: 'translate-x-4',
    md: 'translate-x-5',
  };

  return (
    <label
      htmlFor={inputId}
      className={cn(
        'inline-flex items-center gap-2 cursor-pointer',
        disabled && 'opacity-50 pointer-events-none',
      )}
    >
      <div className="relative flex-shrink-0">
        <input
          id={inputId}
          type="checkbox"
          className="sr-only"
          checked={checked}
          disabled={disabled}
          onChange={e => onChange(e.target.checked)}
        />
        <div
          className={cn(
            'rounded-full transition-colors duration-200',
            track[size],
            checked ? 'bg-[var(--color-accent)]' : 'bg-white/15',
          )}
        />
        <div
          className={cn(
            'absolute rounded-full bg-white shadow-sm transition-transform duration-200',
            thumb[size],
            checked ? translate[size] : 'translate-x-0',
          )}
        />
      </div>
      {label && (
        <span className="text-sm text-[var(--color-text-secondary)] select-none">{label}</span>
      )}
    </label>
  );
}
