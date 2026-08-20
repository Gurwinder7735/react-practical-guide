import { experimentRegistry, CATEGORIES, CATEGORY_LABELS, CATEGORY_ICONS, CATEGORY_COLORS, getExperimentsByCategory } from '../data/experimentRegistry';
import { Badge, DifficultyBadge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import type { ExperimentCategory } from '../types';

const FEATURED_IDS = [
  'flush-sync',
  'use-layout-effect',
  'stale-closure',
  'reconciliation-keys',
  'start-transition',
  'use-sync-external-store',
];

const CATEGORY_DESCRIPTIONS: Record<ExperimentCategory, string> = {
  rendering: 'Understand React\'s render → reconcile → commit pipeline',
  hooks: 'Deep-dive into every important hook and when to use them',
  concurrency: 'Explore transitions, deferred values, and Suspense',
  performance: 'memo, useMemo, useCallback — when they help and when they hurt',
  state: 'State shapes, derived values, stale closures, and keys',
  browser: 'Bridge React\'s declarative world with imperative browser APIs',
};

interface HomePageProps {
  onNavigate: (id: string) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  const featured = FEATURED_IDS.map(id => experimentRegistry.find(e => e.meta.id === id)).filter(Boolean);

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-12">
      {/* Hero */}
      <div className="text-center space-y-4 py-6">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--color-accent-dim)] border border-[var(--color-accent)]/25 text-sm text-[var(--color-accent)] font-mono">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] animate-pulse" />
          React 19 · {experimentRegistry.length} Experiments · Interactive
        </div>

        <h1 className="text-4xl sm:text-5xl font-bold text-[var(--color-text-primary)] leading-tight tracking-tight">
          React Under
          <br />
          <span className="text-[var(--color-accent)]">The Hood</span>
        </h1>

        <p className="text-lg text-[var(--color-text-secondary)] max-w-xl mx-auto leading-relaxed">
          Stop memorizing React APIs.
          <br />
          <strong className="text-[var(--color-text-primary)]">Understand why they exist.</strong>
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            onClick={() => onNavigate('flush-sync')}
            className="px-5 py-2.5 rounded-xl bg-[var(--color-accent)] text-white font-semibold text-sm hover:bg-[var(--color-accent-hover)] transition-colors shadow-lg"
          >
            Start Experimenting →
          </button>
          <div className="flex items-center gap-2 text-sm text-[var(--color-text-muted)]">
            <kbd className="px-1.5 py-0.5 rounded bg-white/8 border border-white/10 font-mono text-xs">⌘K</kbd>
            <span>to search experiments</span>
          </div>
        </div>
      </div>

      {/* What this teaches */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[
          { icon: '🔍', label: 'Why does this API exist?' },
          { icon: '⚡', label: 'What happens without it?' },
          { icon: '🧠', label: 'Mental model' },
          { icon: '📊', label: 'Live metrics' },
          { icon: '🎛️', label: 'Interactive controls' },
        ].map(item => (
          <div key={item.label} className="flex flex-col items-center gap-2 p-3 rounded-xl bg-[var(--color-bg-elevated)] border border-[var(--color-border)] text-center">
            <span className="text-2xl">{item.icon}</span>
            <span className="text-xs text-[var(--color-text-secondary)] leading-tight">{item.label}</span>
          </div>
        ))}
      </div>

      {/* Categories */}
      <div>
        <h2 className="text-xl font-bold text-[var(--color-text-primary)] mb-4">Browse by Category</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {CATEGORIES.map(cat => {
            const experiments = getExperimentsByCategory(cat);
            const firstExp = experiments[0];
            return (
              <Card
                key={cat}
                hover
                onClick={() => firstExp && onNavigate(firstExp.meta.id)}
                className="p-4 group"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">{CATEGORY_ICONS[cat]}</span>
                    <div>
                      <div className={`text-sm font-bold ${CATEGORY_COLORS[cat]}`}>
                        {CATEGORY_LABELS[cat]}
                      </div>
                      <div className="text-[11px] text-[var(--color-text-muted)]">
                        {experiments.length} experiments
                      </div>
                    </div>
                  </div>
                  <span className="text-[var(--color-text-muted)] group-hover:text-[var(--color-text-primary)] transition-colors">→</span>
                </div>
                <p className="text-xs text-[var(--color-text-muted)] leading-relaxed">
                  {CATEGORY_DESCRIPTIONS[cat]}
                </p>
                <div className="mt-3 flex flex-wrap gap-1">
                  {experiments.slice(0, 3).map(e => (
                    <span
                      key={e.meta.id}
                      className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 border border-white/8 text-[var(--color-text-muted)]"
                    >
                      {e.meta.title}
                    </span>
                  ))}
                  {experiments.length > 3 && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 border border-white/8 text-[var(--color-text-muted)]">
                      +{experiments.length - 3} more
                    </span>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Featured experiments */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-[var(--color-text-primary)]">Featured Experiments</h2>
          <Badge variant="api">Start here</Badge>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {featured.map(entry => {
            if (!entry) return null;
            const { meta } = entry;
            return (
              <Card
                key={meta.id}
                hover
                onClick={() => onNavigate(meta.id)}
                className="p-4 group"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span>{CATEGORY_ICONS[meta.category]}</span>
                    <span className="font-mono font-semibold text-sm text-[var(--color-text-primary)]">
                      {meta.title}
                    </span>
                  </div>
                  <DifficultyBadge difficulty={meta.difficulty} />
                </div>
                <p className="text-xs text-[var(--color-text-muted)] leading-relaxed mb-3">
                  {meta.shortDescription}
                </p>
                <div className="flex flex-wrap gap-1">
                  {meta.reactApis.slice(0, 2).map(api => (
                    <Badge key={api} variant="api" className="text-[10px]">{api}</Badge>
                  ))}
                </div>
                <div className="mt-3 text-xs text-[var(--color-accent)] opacity-0 group-hover:opacity-100 transition-opacity">
                  Open experiment →
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Bottom CTA / all experiments */}
      <div className="text-center py-6 border-t border-[var(--color-border)]">
        <p className="text-sm text-[var(--color-text-muted)] mb-4">
          {experimentRegistry.length} experiments covering React internals, performance, concurrency, and more.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          {experimentRegistry.map(e => (
            <button
              key={e.meta.id}
              onClick={() => onNavigate(e.meta.id)}
              className="text-xs px-2 py-1 rounded-lg bg-white/5 border border-white/8 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:bg-white/10 hover:border-white/15 transition-all font-mono"
            >
              {e.meta.title}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
