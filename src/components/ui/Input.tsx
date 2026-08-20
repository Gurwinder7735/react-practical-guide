import { cn } from '../../utils/cn';
import type React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  containerClassName?: string;
}

export function Input({ label, error, containerClassName, className, id, ...props }: InputProps) {
  const inputId = id ?? `input-${Math.random().toString(36).slice(2, 7)}`;
  return (
    <div className={cn('flex flex-col gap-1', containerClassName)}>
      {label && (
        <label htmlFor={inputId} className="text-xs font-medium text-[var(--color-text-secondary)]">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={cn(
          'h-8 px-3 text-sm rounded-lg bg-white/6 border border-white/10 text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/50 focus:border-[var(--color-accent)]/50 transition-all duration-150',
          error && 'border-red-500/50',
          className,
        )}
        {...props}
      />
      {error && <span className="text-xs text-red-400">{error}</span>}
    </div>
  );
}

interface SliderProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  showValue?: boolean;
  containerClassName?: string;
}

export function Slider({ label, showValue = true, containerClassName, className, ...props }: SliderProps) {
  return (
    <div className={cn('flex flex-col gap-1', containerClassName)}>
      {(label || showValue) && (
        <div className="flex items-center justify-between">
          {label && <span className="text-xs font-medium text-[var(--color-text-secondary)]">{label}</span>}
          {showValue && <span className="text-xs font-mono text-[var(--color-accent)]">{props.value}</span>}
        </div>
      )}
      <input
        type="range"
        className={cn(
          'w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-[var(--color-accent)]',
          className,
        )}
        {...props}
      />
    </div>
  );
}
