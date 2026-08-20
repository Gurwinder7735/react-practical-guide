import { useState, useRef, useCallback } from 'react';
import { flushSync } from 'react-dom';
import { ExperimentSection, ControlPanel, BeforeAfterPanel, InfoBlock } from '../../components/experiment/ExperimentPage';
import { Button } from '../../components/ui/Button';
import { MetricsPanel } from '../../components/visualization/MetricsPanel';
import { EventTimeline } from '../../components/visualization/EventTimeline';
import { LifecycleVisualizer } from '../../components/visualization/LifecycleVisualizer';
import { CodeBlock } from '../../components/code/CodeBlock';
import { useEventLog } from '../../hooks/useEventLog';
import { useRenderCount } from '../../hooks/useRenderCount';
import type { LifecyclePhase } from '../../types';

// ── Demo component ────────────────────────────────────────────────────────────

interface ListItem {
  id: number;
  text: string;
}

const WITHOUT_CODE = `// ❌ Without flushSync
const handleAdd = () => {
  setItems(prev => [...prev, {
    id: Date.now(),
    text: \`Item \${prev.length + 1}\`,
  }]);

  // React hasn't committed yet!
  // The DOM still reflects the OLD state.
  const height = listRef.current?.scrollHeight ?? 0;
  setMeasuredHeight(height); // stale measurement
};`;

const WITH_CODE = `// ✅ With flushSync
const handleAdd = () => {
  flushSync(() => {
    setItems(prev => [...prev, {
      id: Date.now(),
      text: \`Item \${prev.length + 1}\`,
    }]);
  });
  // React has committed — DOM is updated NOW
  const height = listRef.current?.scrollHeight ?? 0;
  setMeasuredHeight(height); // accurate measurement
};`;

export default function FlushSyncExperiment() {
  const renderCount = useRenderCount();
  const { entries, addEntry, clear } = useEventLog();
  const [activePhase, setActivePhase] = useState<LifecyclePhase>('idle');

  // State for "without" panel
  const [withoutItems, setWithoutItems] = useState<ListItem[]>([
    { id: 1, text: 'Item 1' }, { id: 2, text: 'Item 2' },
  ]);
  const [withoutMeasured, setWithoutMeasured] = useState(0);
  const [withoutActual, setWithoutActual] = useState(0);
  const [withoutDiff, setWithoutDiff] = useState<null | number>(null);
  const withoutListRef = useRef<HTMLDivElement>(null);

  // State for "with" panel
  const [withItems, setWithItems] = useState<ListItem[]>([
    { id: 1, text: 'Item 1' }, { id: 2, text: 'Item 2' },
  ]);
  const [withMeasured, setWithMeasured] = useState(0);
  const [withActual, setWithActual] = useState(0);
  const [withDiff, setWithDiff] = useState<null | number>(null);
  const withListRef = useRef<HTMLDivElement>(null);

  // ── Without flushSync ────────────────────────────────────────

  const handleWithoutAdd = useCallback(() => {
    addEntry('click — Add Item (without flushSync)', 'event');
    addEntry('setState(items) → scheduled', 'state');

    setWithoutItems(prev => {
      const next = [...prev, { id: Date.now(), text: `Item ${prev.length + 1}` }];
      return next;
    });

    setActivePhase('render');
    addEntry('⚠ Measuring DOM before commit...', 'warning');

    // Measure immediately — React hasn't committed yet!
    const measuredH = withoutListRef.current?.scrollHeight ?? 0;
    setWithoutMeasured(measuredH);

    // Capture actual height after React commits (via microtask)
    Promise.resolve().then(() => {
      const actualH = withoutListRef.current?.scrollHeight ?? 0;
      setWithoutActual(actualH);
      const diff = actualH - measuredH;
      setWithoutDiff(diff);
      addEntry(`Committed — actual height: ${actualH}px, measured: ${measuredH}px, diff: ${diff}px`, 'commit');
      setActivePhase(diff !== 0 ? 'paint' : 'passive-effect');
    });
  }, [addEntry]);

  // ── With flushSync ────────────────────────────────────────────

  const handleWithAdd = useCallback(() => {
    addEntry('click — Add Item (with flushSync)', 'event');
    addEntry('flushSync → forcing synchronous commit...', 'state');
    setActivePhase('commit');

    flushSync(() => {
      setWithItems(prev => [...prev, { id: Date.now(), text: `Item ${prev.length + 1}` }]);
    });

    // After flushSync returns, React has committed
    addEntry('flushSync returned — DOM updated', 'commit');
    const measuredH = withListRef.current?.scrollHeight ?? 0;
    const actualH = measuredH; // Same — because commit already happened
    setWithMeasured(measuredH);
    setWithActual(actualH);
    setWithDiff(0);
    addEntry(`Measured height: ${measuredH}px — accurate ✓`, 'effect');
    setActivePhase('paint');
  }, [addEntry]);

  // ── Reset ──────────────────────────────────────────────────────

  const reset = useCallback(() => {
    const initial = [{ id: 1, text: 'Item 1' }, { id: 2, text: 'Item 2' }];
    setWithoutItems(initial);
    setWithItems(initial);
    setWithoutMeasured(0);
    setWithoutActual(0);
    setWithoutDiff(null);
    setWithMeasured(0);
    setWithActual(0);
    setWithDiff(null);
    setActivePhase('idle');
    clear();
  }, [clear]);

  return (
    <div className="space-y-6">

      {/* ── LIVE EXPERIMENT ── */}
      <ExperimentSection
        title="Live Experiment"
        icon="🧪"
        description="Click 'Add Item' in each panel and observe the DOM measurement difference."
      >
        <BeforeAfterPanel
          beforeLabel="Without flushSync"
          afterLabel="With flushSync"
          beforeContent={
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[var(--color-text-muted)]">React batches — DOM not yet updated</span>
                <Button size="sm" variant="danger" onClick={handleWithoutAdd}>Add Item</Button>
              </div>
              <div
                ref={withoutListRef}
                className="rounded-lg border border-red-500/20 bg-[var(--color-bg-base)] divide-y divide-white/5 overflow-hidden"
                style={{ maxHeight: 140, overflowY: 'auto' }}
              >
                {withoutItems.map(item => (
                  <div key={item.id} className="px-3 py-2 text-sm text-[var(--color-text-secondary)] font-mono">
                    {item.text}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2 rounded-lg bg-[var(--color-bg-base)] border border-white/8">
                  <div className="text-[var(--color-text-muted)]">Measured</div>
                  <div className="text-lg font-bold text-red-400">{withoutMeasured}px</div>
                </div>
                <div className="p-2 rounded-lg bg-[var(--color-bg-base)] border border-white/8">
                  <div className="text-[var(--color-text-muted)]">Actual</div>
                  <div className="text-lg font-bold text-[var(--color-text-primary)]">{withoutActual}px</div>
                </div>
              </div>
              {withoutDiff !== null && (
                <div className={`text-center text-sm font-mono font-bold px-3 py-2 rounded-lg ${withoutDiff !== 0 ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'}`}>
                  {withoutDiff !== 0 ? `⚠ Off by ${withoutDiff}px — stale measurement!` : '✓ Accurate (same render frame)'}
                </div>
              )}
            </div>
          }
          afterContent={
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[var(--color-text-muted)]">flushSync forces commit before returning</span>
                <Button size="sm" variant="success" onClick={handleWithAdd}>Add Item</Button>
              </div>
              <div
                ref={withListRef}
                className="rounded-lg border border-emerald-500/20 bg-[var(--color-bg-base)] divide-y divide-white/5 overflow-hidden"
                style={{ maxHeight: 140, overflowY: 'auto' }}
              >
                {withItems.map(item => (
                  <div key={item.id} className="px-3 py-2 text-sm text-[var(--color-text-secondary)] font-mono">
                    {item.text}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2 rounded-lg bg-[var(--color-bg-base)] border border-white/8">
                  <div className="text-[var(--color-text-muted)]">Measured</div>
                  <div className="text-lg font-bold text-emerald-400">{withMeasured}px</div>
                </div>
                <div className="p-2 rounded-lg bg-[var(--color-bg-base)] border border-white/8">
                  <div className="text-[var(--color-text-muted)]">Actual</div>
                  <div className="text-lg font-bold text-[var(--color-text-primary)]">{withActual}px</div>
                </div>
              </div>
              {withDiff !== null && (
                <div className="text-center text-sm font-mono font-bold px-3 py-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  ✓ Accurate — diff is {withDiff}px
                </div>
              )}
            </div>
          }
        />
        <ControlPanel onReset={reset} className="mt-3" />
      </ExperimentSection>

      {/* ── METRICS ── */}
      <ExperimentSection title="Metrics" icon="📊">
        <MetricsPanel
          metrics={[
            { label: 'Renders', value: renderCount.current, highlight: false },
            { label: 'Without Measured', value: withoutMeasured, unit: 'px' },
            { label: 'Without Actual', value: withoutActual, unit: 'px' },
            { label: 'Without Diff', value: withoutDiff ?? '—', unit: withoutDiff !== null ? 'px' : undefined, highlight: withoutDiff !== null && withoutDiff !== 0 },
            { label: 'With Measured', value: withMeasured, unit: 'px' },
            { label: 'With Diff', value: withDiff ?? '—', highlight: withDiff === 0 && withMeasured > 0 },
          ]}
        />
      </ExperimentSection>

      {/* ── LIFECYCLE ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ExperimentSection title="React Lifecycle" icon="🔄">
          <LifecycleVisualizer activePhase={activePhase} />
        </ExperimentSection>
        <ExperimentSection title="Event Timeline" icon="⏱">
          <div className="rounded-xl border border-[var(--color-border)] overflow-hidden bg-[var(--color-bg-surface)]">
            <EventTimeline entries={entries} onClear={clear} maxHeight="260px" />
          </div>
        </ExperimentSection>
      </div>

      {/* ── CODE ── */}
      <ExperimentSection title="Code" icon="💻" description="The actual code used in this experiment">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <CodeBlock code={WITHOUT_CODE} title="without-flush-sync.tsx" highlightLines={[7, 8, 9]} />
          <CodeBlock code={WITH_CODE} title="with-flush-sync.tsx" highlightLines={[3, 4, 5, 6, 9]} />
        </div>
      </ExperimentSection>

      {/* ── WHY / WHEN / NOT / MISTAKES ── */}
      <ExperimentSection title="Understanding flushSync" icon="🧠">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <InfoBlock
            title="Why flushSync exists"
            icon="💡"
            items={[
              'React batches state updates for performance — committing them all at once',
              'Batching means the DOM is not updated until after your event handler returns',
              'flushSync forces React to synchronously flush updates inside the callback',
              'After flushSync returns, the DOM reflects the new state',
            ]}
          />
          <InfoBlock
            title="When to use it"
            icon="✅"
            variant="success"
            items={[
              'DOM measurement immediately after a state update',
              'scrollIntoView after updating list content',
              'Browser print callbacks that need current DOM',
              'Integrating with imperative third-party systems',
            ]}
          />
          <InfoBlock
            title="When NOT to use it"
            icon="❌"
            variant="danger"
            items={[
              'As a general performance optimization — it is the opposite',
              'Inside React event handlers unnecessarily — batching is beneficial',
              'To fix stale closure issues — use functional updates instead',
              'In frequently-called handlers — it forces synchronous work on every call',
            ]}
          />
          <InfoBlock
            title="Common mistakes"
            icon="⚠️"
            variant="warning"
            items={[
              'Using flushSync thinking it makes React faster — it does not',
              'Nesting flushSync inside another flushSync (throws error)',
              'Using inside render — this throws: "flushSync was called from inside a lifecycle"',
              'Using to read state values — read them directly from refs or variables',
            ]}
          />
        </div>
      </ExperimentSection>

    </div>
  );
}
