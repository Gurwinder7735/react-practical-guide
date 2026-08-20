import { useState, useTransition, useCallback, useMemo } from 'react';
import { ExperimentSection, ControlPanel, BeforeAfterPanel, InfoBlock } from '../../components/experiment/ExperimentPage';

import { MetricsPanel } from '../../components/visualization/MetricsPanel';
import { CodeBlock } from '../../components/code/CodeBlock';

import { useEventLog } from '../../hooks/useEventLog';
import { EventTimeline } from '../../components/visualization/EventTimeline';

// Generate large dataset
const DATASET = Array.from({ length: 5000 }, (_, i) => ({
  id: i,
  name: `Item ${i + 1}`,
  desc: `Description for item ${i + 1} — category ${Math.floor(i / 100)}`,
}));

function slowFilter(query: string) {
  // Deliberately slow: O(n) with string operations
  return DATASET.filter(item =>
    item.name.toLowerCase().includes(query.toLowerCase()) ||
    item.desc.toLowerCase().includes(query.toLowerCase())
  );
}

const CODE = `const [query, setQuery] = useState('');
const [results, setResults] = useState(DATASET);
const [isPending, startTransition] = useTransition();

const handleChange = (e) => {
  // Urgent: update input immediately
  setQuery(e.target.value);

  // Non-urgent: defer the expensive filter
  startTransition(() => {
    setResults(slowFilter(e.target.value));
  });
};`;

export default function StartTransitionExperiment() {
  // const renderCount = useRenderCount();
  const { entries, addEntry, clear } = useEventLog();

  const [normalQuery, setNormalQuery] = useState('');
  const [transitionQuery, setTransitionQuery] = useState('');
  const [isPending, startTransition] = useTransition();

  const normalResults = useMemo(() => slowFilter(normalQuery), [normalQuery]);
  const transitionResults = useMemo(() => slowFilter(transitionQuery), [transitionQuery]);

  const handleNormalChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    addEntry(`Normal input change: "${e.target.value}"`, 'event');
    setNormalQuery(e.target.value);
  }, [addEntry]);

  const handleTransitionChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    addEntry(`Urgent: input = "${e.target.value}"`, 'event');
    const q = e.target.value;
    setTransitionQuery(q);
    startTransition(() => {
      addEntry('Non-urgent transition: filter deferred', 'state');
    });
  }, [addEntry, startTransition]);

  const reset = useCallback(() => {
    setNormalQuery('');
    setTransitionQuery('');
    clear();
  }, [clear]);

  return (
    <div className="space-y-6">
      <div className="p-4 rounded-xl border border-[var(--color-accent)]/25 bg-[var(--color-accent-dim)]">
        <div className="text-sm font-semibold text-[var(--color-accent)] mb-1">⚡ startTransition</div>
        <p className="text-sm text-[var(--color-text-secondary)]">
          Type in both inputs. The normal input may feel sluggish on slow devices because it blocks on the filter.
          The transition input stays responsive because React defers the expensive filter update.
          Dataset: <strong>{DATASET.length.toLocaleString()} items</strong>
        </p>
      </div>

      <ExperimentSection title="Responsiveness Comparison" icon="🧪"
        description="Type the same query in both inputs and compare input responsiveness.">
        <ControlPanel onReset={reset} />

        <BeforeAfterPanel
          beforeLabel="Normal update (may block)"
          afterLabel="startTransition (stays responsive)"
          beforeContent={
            <div className="space-y-3">
              <input
                value={normalQuery}
                onChange={handleNormalChange}
                placeholder="Search 5000 items..."
                className="w-full h-9 px-3 rounded-lg bg-[var(--color-bg-base)] border border-red-500/30 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-red-500/40"
              />
              <div className="text-xs text-[var(--color-text-muted)] font-mono">
                Results: {normalResults.length}
              </div>
              <div className="max-h-48 overflow-y-auto space-y-1">
                {normalResults.slice(0, 20).map(item => (
                  <div key={item.id} className="text-xs px-2 py-1 rounded bg-[var(--color-bg-elevated)] text-[var(--color-text-secondary)] font-mono">{item.name}</div>
                ))}
                {normalResults.length > 20 && <div className="text-xs text-[var(--color-text-muted)] px-2">...and {normalResults.length - 20} more</div>}
              </div>
            </div>
          }
          afterContent={
            <div className="space-y-3">
              <div className="relative">
                <input
                  value={transitionQuery}
                  onChange={handleTransitionChange}
                  placeholder="Search 5000 items..."
                  className="w-full h-9 px-3 rounded-lg bg-[var(--color-bg-base)] border border-emerald-500/30 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                />
                {isPending && (
                  <div className="absolute right-2.5 top-2.5 w-4 h-4 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
                )}
              </div>
              <div className="text-xs text-[var(--color-text-muted)] font-mono flex items-center gap-2">
                <span>Results: {transitionResults.length}</span>
                {isPending && <span className="text-emerald-400">● filtering...</span>}
              </div>
              <div className="max-h-48 overflow-y-auto space-y-1">
                {transitionResults.slice(0, 20).map(item => (
                  <div key={item.id} className="text-xs px-2 py-1 rounded bg-[var(--color-bg-elevated)] text-[var(--color-text-secondary)] font-mono">{item.name}</div>
                ))}
                {transitionResults.length > 20 && <div className="text-xs text-[var(--color-text-muted)] px-2">...and {transitionResults.length - 20} more</div>}
              </div>
            </div>
          }
        />
      </ExperimentSection>

      <ExperimentSection title="Metrics" icon="📊">
        <MetricsPanel metrics={[
          { label: 'Dataset Size', value: '5,000' },
          { label: 'Normal Results', value: normalResults.length },
          { label: 'Transition Results', value: transitionResults.length },
          { label: 'isPending', value: isPending ? 'true' : 'false', highlight: isPending },
        ]} columns={4} />
      </ExperimentSection>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ExperimentSection title="Code" icon="💻">
          <CodeBlock code={CODE} title="start-transition.tsx" />
        </ExperimentSection>
        <ExperimentSection title="Event Timeline" icon="⏱">
          <div className="rounded-xl border border-[var(--color-border)] overflow-hidden bg-[var(--color-bg-surface)]">
            <EventTimeline entries={entries} onClear={clear} />
          </div>
        </ExperimentSection>
      </div>

      <ExperimentSection title="Understanding startTransition" icon="🧠">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <InfoBlock title="What startTransition does" icon="🔀" items={[
            'Marks a state update as non-urgent (a "transition")',
            'React prioritizes urgent updates (user input) over transitions',
            'If a more urgent update arrives, React can interrupt the transition',
            'isPending is true while the transition is processing',
          ]} />
          <InfoBlock title="Critical misconception" icon="⚠️" variant="warning" items={[
            'startTransition does NOT make expensive code faster',
            'The same computation runs — it just happens at lower priority',
            'The benefit is UI responsiveness, not raw speed',
            'If filtering 5000 items takes 50ms, it still takes 50ms',
          ]} />
          <InfoBlock title="When to use" icon="✅" variant="success" items={[
            'Search/filter over large datasets while typing',
            'Tab or page navigation with heavy rendering',
            'Non-urgent UI updates that can be delayed',
            'When isPending is useful for showing a loading indicator',
          ]} />
          <InfoBlock title="startTransition vs setTimeout" icon="🔍" items={[
            'setTimeout delays execution by fixed ms (setTimeout(fn, 0) = ~4ms)',
            'startTransition lets React decide when to process based on priority',
            'startTransition integrates with React\'s scheduler',
            'startTransition does not cause a visual delay like setTimeout might',
          ]} />
        </div>
      </ExperimentSection>
    </div>
  );
}

import type React from 'react';
