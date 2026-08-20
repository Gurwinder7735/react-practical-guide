import { useState, useEffect, useRef, useCallback } from 'react';
import { cn } from '../../utils/cn';
// import { Input } from '../ui/Input';
import { Badge } from '../ui/Badge';
import { experimentRegistry, CATEGORY_LABELS, CATEGORY_ICONS, searchExperiments } from '../../data/experimentRegistry';
import type { ExperimentMeta } from '../../types';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (id: string) => void;
}

export function CommandPalette({ isOpen, onClose, onNavigate }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = query.trim()
    ? searchExperiments(query)
    : experimentRegistry.slice(0, 12);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleSelect = useCallback((id: string) => {
    onNavigate(id);
    onClose();
  }, [onNavigate, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(i => Math.min(i + 1, results.length - 1));
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(i => Math.max(i - 1, 0));
      }
      if (e.key === 'Enter' && results[selectedIndex]) {
        handleSelect(results[selectedIndex].meta.id);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, results, selectedIndex, handleSelect, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
      aria-label="Command Palette"
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      {/* Panel */}
      <div
        className="relative w-full max-w-xl bg-[var(--color-bg-elevated)] border border-[var(--color-border-strong)] rounded-2xl shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Search input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--color-border)]">
          <span className="text-[var(--color-text-muted)] text-lg">⌕</span>
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search experiments, APIs, concepts..."
            className="flex-1 bg-transparent text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] text-sm outline-none"
          />
          <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/8 text-[var(--color-text-muted)] border border-white/10">ESC</kbd>
        </div>

        {/* Results */}
        <div className="max-h-96 overflow-y-auto">
          {results.length === 0 ? (
            <div className="py-8 text-center text-sm text-[var(--color-text-muted)]">No experiments found for "{query}"</div>
          ) : (
            <div className="p-2">
              {!query && (
                <div className="px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-[var(--color-text-muted)]">
                  All Experiments
                </div>
              )}
              {results.map((entry, i) => (
                <ResultItem
                  key={entry.meta.id}
                  meta={entry.meta}
                  isSelected={i === selectedIndex}
                  onClick={() => handleSelect(entry.meta.id)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2 border-t border-[var(--color-border)] flex items-center gap-4 text-[10px] text-[var(--color-text-muted)] font-mono">
          <span><kbd className="px-1 rounded bg-white/8 border border-white/10">↑↓</kbd> navigate</span>
          <span><kbd className="px-1 rounded bg-white/8 border border-white/10">↵</kbd> select</span>
          <span><kbd className="px-1 rounded bg-white/8 border border-white/10">ESC</kbd> close</span>
        </div>
      </div>
    </div>
  );
}

function ResultItem({ meta, isSelected, onClick }: { meta: ExperimentMeta; isSelected: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors duration-100',
        isSelected ? 'bg-[var(--color-accent-dim)]' : 'hover:bg-white/5',
      )}
    >
      <span className="text-xl">{CATEGORY_ICONS[meta.category]}</span>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-[var(--color-text-primary)] truncate">{meta.title}</div>
        <div className="text-xs text-[var(--color-text-muted)] truncate">{meta.shortDescription}</div>
      </div>
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <Badge variant="default" className="text-[10px]">{CATEGORY_LABELS[meta.category]}</Badge>
      </div>
    </button>
  );
}
