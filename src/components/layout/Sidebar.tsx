import { useState, useCallback } from 'react';
import { cn } from '../../utils/cn';
import { Badge } from '../ui/Badge';
import { experimentRegistry, CATEGORIES, CATEGORY_LABELS, CATEGORY_ICONS, CATEGORY_COLORS, getExperimentsByCategory } from '../../data/experimentRegistry';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import type { ExperimentCategory } from '../../types';

interface SidebarProps {
  currentExperimentId?: string;
  onNavigate: (id: string) => void;
  onHome: () => void;
}

export function Sidebar({ currentExperimentId, onNavigate, onHome }: SidebarProps) {
  const [search, setSearch] = useState('');
  const [expandedCategories, setExpandedCategories] = useLocalStorage<ExperimentCategory[]>(
    'ruth-expanded-cats',
    [...CATEGORIES],
  );
  const [recentIds] = useLocalStorage<string[]>('ruth-recent', []);

  const toggleCategory = useCallback((cat: ExperimentCategory) => {
    setExpandedCategories(prev =>
      prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat],
    );
  }, [setExpandedCategories]);

  const filteredRegistry = search.trim()
    ? experimentRegistry.filter(e =>
        e.meta.title.toLowerCase().includes(search.toLowerCase()) ||
        e.meta.reactApis.some(a => a.toLowerCase().includes(search.toLowerCase())) ||
        e.meta.concepts.some(c => c.toLowerCase().includes(search.toLowerCase()))
      )
    : null;

  return (
    <aside
      className="flex flex-col w-[260px] min-w-[260px] bg-[var(--color-bg-surface)] border-r border-[var(--color-border)] h-full overflow-hidden"
    >
      {/* Logo */}
      <div
        className="px-4 py-4 border-b border-[var(--color-border)] cursor-pointer shrink-0"
        onClick={onHome}
      >
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[var(--color-accent)] flex items-center justify-center text-white font-bold text-sm">
            R
          </div>
          <div>
            <div className="text-sm font-bold text-[var(--color-text-primary)] leading-tight">React Under</div>
            <div className="text-sm font-bold text-[var(--color-accent)] leading-tight">The Hood</div>
          </div>
        </div>
        <p className="text-[11px] text-[var(--color-text-muted)] mt-1.5 leading-tight">Learn React by breaking it.</p>
      </div>

      {/* Search */}
      <div className="px-3 py-2.5 border-b border-[var(--color-border)] shrink-0">
        <div className="relative">
          <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] text-sm pointer-events-none">⌕</span>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Filter experiments..."
            className="w-full h-8 pl-7 pr-3 text-xs rounded-lg bg-white/5 border border-white/8 text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--color-accent)]/50"
          />
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-2 px-2">
        {/* Home */}
        <button
          onClick={onHome}
          className={cn(
            'w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors duration-100 mb-1 cursor-pointer',
            !currentExperimentId
              ? 'bg-[var(--color-accent-dim)] text-[var(--color-accent)] font-medium'
              : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-white/5',
          )}
        >
          <span>🏠</span>
          <span>Home</span>
        </button>

        {/* Recent */}
        {recentIds.length > 0 && !search && (
          <div className="mb-2 mt-1">
            <div className="px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider text-[var(--color-text-muted)]">
              Recent
            </div>
            {recentIds.slice(0, 3).map(id => {
              const entry = experimentRegistry.find(e => e.meta.id === id);
              if (!entry) return null;
              return (
                <ExperimentNavItem
                  key={id}
                  title={entry.meta.title}
                  isActive={currentExperimentId === id}
                  onClick={() => onNavigate(id)}
                />
              );
            })}
          </div>
        )}

        {/* Filtered results */}
        {filteredRegistry ? (
          <div>
            <div className="px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider text-[var(--color-text-muted)]">
              {filteredRegistry.length} result{filteredRegistry.length !== 1 ? 's' : ''}
            </div>
            {filteredRegistry.map(entry => (
              <ExperimentNavItem
                key={entry.meta.id}
                title={entry.meta.title}
                isActive={currentExperimentId === entry.meta.id}
                onClick={() => onNavigate(entry.meta.id)}
              />
            ))}
          </div>
        ) : (
          /* Categories */
          CATEGORIES.map(cat => {
            const experiments = getExperimentsByCategory(cat);
            const isExpanded = expandedCategories.includes(cat);
            return (
              <div key={cat} className="mb-1.5">
                <button
                  onClick={() => toggleCategory(cat)}
                  className="w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors hover:bg-white/5 group cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm">{CATEGORY_ICONS[cat]}</span>
                    <span className={CATEGORY_COLORS[cat]}>{CATEGORY_LABELS[cat]}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-[var(--color-text-muted)] font-mono">{experiments.length}</span>
                    <span className={cn(
                      'text-[var(--color-text-muted)] transition-transform duration-200 text-xs',
                      isExpanded ? 'rotate-90' : 'rotate-0',
                    )}>›</span>
                  </div>
                </button>
                {isExpanded && (
                  <div className="mt-0.5">
                    {experiments.map(entry => (
                      <ExperimentNavItem
                        key={entry.meta.id}
                        title={entry.meta.title}
                        isActive={currentExperimentId === entry.meta.id}
                        onClick={() => onNavigate(entry.meta.id)}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </nav>

      {/* Footer stats */}
      <div className="px-4 py-3 border-t border-[var(--color-border)] shrink-0">
        <div className="flex items-center justify-between text-xs text-[var(--color-text-muted)]">
          <span>{experimentRegistry.length} experiments</span>
          <Badge variant="api">React 19</Badge>
        </div>
      </div>
    </aside>
  );
}

function ExperimentNavItem({
  title,
  isActive,
  onClick,
}: {
  title: string;
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full text-left px-3 py-1.5 rounded-lg text-[13px] transition-colors duration-100 truncate cursor-pointer',
        isActive
          ? 'bg-[var(--color-accent-dim)] text-[var(--color-accent)] font-medium border-l-2 border-[var(--color-accent)] pl-2.5'
          : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-white/5',
      )}
    >
      {title}
    </button>
  );
}
