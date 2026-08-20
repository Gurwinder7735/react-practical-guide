import { useState, useDeferredValue, useMemo } from 'react';
import { ExperimentSection, InfoBlock } from '../../components/experiment/ExperimentPage';
import { CodeBlock } from '../../components/code/CodeBlock';
import { MetricsPanel } from '../../components/visualization/MetricsPanel';

const DATASET = Array.from({ length: 3000 }, (_, i) => ({ id: i, name: `Result ${i + 1} for search` }));

const CODE = `const [query, setQuery] = useState('');
// deferredQuery may lag behind query when busy
const deferredQuery = useDeferredValue(query);

// This is the "stale" version used for expensive render
const results = useMemo(
  () => dataset.filter(item => item.name.includes(deferredQuery)),
  [deferredQuery]
);

// Show stale indicator
const isStale = query !== deferredQuery;`;

export default function UseDeferredValueExperiment() {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const isStale = query !== deferredQuery;

  const results = useMemo(() => {
    return DATASET.filter(item =>
      item.name.toLowerCase().includes(deferredQuery.toLowerCase())
    );
  }, [deferredQuery]);

  return (
    <div className="space-y-6">
      <div className="p-4 rounded-xl border border-[var(--color-accent)]/25 bg-[var(--color-accent-dim)]">
        <div className="text-sm font-semibold text-[var(--color-accent)] mb-1">useDeferredValue vs Debounce</div>
        <p className="text-sm text-[var(--color-text-secondary)]">
          useDeferredValue is <strong>NOT</strong> debounce. Debounce delays execution by a fixed timer.
          useDeferredValue lets React deprioritize — updates happen as soon as React has idle time, not after a fixed delay.
        </p>
      </div>

      <ExperimentSection title="Live Demo" icon="🧪"
        description="Type rapidly. The deferred query lags behind under load but catches up immediately when React is idle.">
        <div className="space-y-3">
          <div className="relative">
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Type to search 3000 items..."
              className="w-full h-9 px-3 rounded-lg bg-[var(--color-bg-elevated)] border border-[var(--color-border)] text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/50"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-elevated)]">
              <div className="text-xs text-[var(--color-text-muted)] mb-1">Actual query (urgent)</div>
              <div className="font-mono text-sm text-[var(--color-accent)] font-bold">"{query}"</div>
            </div>
            <div className={`p-3 rounded-lg border ${isStale ? 'border-amber-500/30 bg-amber-500/5' : 'border-[var(--color-border)] bg-[var(--color-bg-elevated)]'}`}>
              <div className="text-xs text-[var(--color-text-muted)] mb-1 flex items-center gap-1">
                Deferred query {isStale && <span className="text-amber-400 font-mono">(stale)</span>}
              </div>
              <div className={`font-mono text-sm font-bold ${isStale ? 'text-amber-400' : 'text-emerald-400'}`}>"{deferredQuery}"</div>
            </div>
          </div>

          <div className={`max-h-48 overflow-y-auto space-y-1 transition-opacity duration-200 ${isStale ? 'opacity-50' : 'opacity-100'}`}>
            {results.slice(0, 20).map(item => (
              <div key={item.id} className="text-xs px-2 py-1 rounded bg-[var(--color-bg-elevated)] text-[var(--color-text-secondary)] font-mono">{item.name}</div>
            ))}
          </div>
          {isStale && <div className="text-xs text-amber-400 text-center font-mono">Showing stale results — updating...</div>}
        </div>
      </ExperimentSection>

      <ExperimentSection title="Metrics" icon="📊">
        <MetricsPanel metrics={[
          { label: 'Actual Query', value: `"${query}"` },
          { label: 'Deferred Query', value: `"${deferredQuery}"` },
          { label: 'Is Stale?', value: isStale ? 'Yes' : 'No', highlight: isStale },
          { label: 'Results', value: results.length },
        ]} columns={4} />
      </ExperimentSection>

      <ExperimentSection title="Code" icon="💻">
        <CodeBlock code={CODE} title="use-deferred-value.tsx" />
      </ExperimentSection>

      <ExperimentSection title="Understanding useDeferredValue" icon="🧠">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <InfoBlock title="useDeferredValue vs debounce" icon="⚡" items={[
            'Debounce: wait X milliseconds, then execute',
            'useDeferredValue: execute when React has idle time (no fixed delay)',
            'On fast devices: deferred value may keep up with no lag at all',
            'On slow devices: React defers automatically to stay responsive',
          ]} />
          <InfoBlock title="When to use" icon="✅" variant="success" items={[
            'When you receive a value as prop and cannot control its state',
            'Expensive renders derived from fast-changing values',
            'When you want to show stale content while new content loads',
          ]} />
          <InfoBlock title="useDeferredValue vs useTransition" icon="🔍" items={[
            'useTransition: you control the state setter — wrap set in startTransition',
            'useDeferredValue: you receive the value — wrap value in useDeferredValue',
            'Both achieve similar effects, just from different sides',
          ]} />
          <InfoBlock title="Common mistakes" icon="⚠️" variant="warning" items={[
            'Using as a drop-in debounce replacement — different semantics',
            'Not rendering both actual and deferred to enable interruption',
            'Expecting it to make computation faster — it does not',
          ]} />
        </div>
      </ExperimentSection>
    </div>
  );
}
