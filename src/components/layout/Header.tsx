import { useCallback, useEffect, useState } from 'react';
import { useTheme } from '../../hooks/useTheme';

interface HeaderProps {
  onCommandPalette: () => void;
  onMenuToggle: () => void;
  currentTitle?: string;
}

export function Header({ onCommandPalette, onMenuToggle, currentTitle }: HeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const [reactVersion] = useState('19.2.8');

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      onCommandPalette();
    }
  }, [onCommandPalette]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <header className="h-12 flex items-center justify-between px-4 border-b border-[var(--color-border)] bg-[var(--color-bg-surface)] shrink-0 z-20 sticky top-0">
      {/* Left */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuToggle}
          className="lg:hidden p-1.5 rounded-lg hover:bg-white/8 text-[var(--color-text-secondary)] transition-colors"
          aria-label="Toggle menu"
        >
          ☰
        </button>

        {currentTitle && (
          <div className="hidden sm:flex items-center gap-2 text-sm">
            <span className="text-[var(--color-text-muted)]">React Under The Hood</span>
            <span className="text-[var(--color-text-muted)]">/</span>
            <span className="text-[var(--color-text-primary)] font-medium">{currentTitle}</span>
          </div>
        )}
      </div>

      {/* Right */}
      <div className="flex items-center gap-2">
        {/* React version badge */}
        <div className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[var(--color-react-dim)] border border-[var(--color-react)]/20">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-react)]" />
          <span className="text-[11px] font-mono text-[var(--color-react)]">React {reactVersion}</span>
        </div>

        {/* Command palette trigger */}
        <button
          onClick={onCommandPalette}
          className="hidden sm:flex items-center gap-2 h-7 px-3 rounded-lg bg-white/5 border border-white/10 text-xs text-[var(--color-text-muted)] hover:bg-white/8 hover:text-[var(--color-text-primary)] transition-colors"
        >
          <span>⌕</span>
          <span>Search</span>
          <kbd className="text-[10px] px-1 rounded bg-white/10 border border-white/15">⌘K</kbd>
        </button>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="p-1.5 rounded-lg hover:bg-white/8 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? '☀' : '🌙'}
        </button>
      </div>
    </header>
  );
}

// Breadcrumb
interface BreadcrumbProps {
  items: { label: string; onClick?: () => void }[];
}

function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <nav className="flex items-center gap-1.5 text-sm" aria-label="breadcrumb">
      {items.map((item, i) => (
        <span key={i} className="flex items-center gap-1.5">
          {i > 0 && <span className="text-[var(--color-text-muted)]">/</span>}
          {item.onClick ? (
            <button
              onClick={item.onClick}
              className="text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors"
            >
              {item.label}
            </button>
          ) : (
            <span className={cn(
              i === items.length - 1 ? 'text-[var(--color-text-primary)] font-medium' : 'text-[var(--color-text-muted)]',
            )}>
              {item.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}
