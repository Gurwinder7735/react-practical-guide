import { useState, useCallback, memo } from 'react';
import { ExperimentSection, ControlPanel, InfoBlock } from '../../components/experiment/ExperimentPage';
import { Button } from '../../components/ui/Button';
import { MetricsPanel } from '../../components/visualization/MetricsPanel';
import { CodeBlock } from '../../components/code/CodeBlock';
import { useRenderCount } from '../../hooks/useRenderCount';
import { useEventLog } from '../../hooks/useEventLog';
import { EventTimeline } from '../../components/visualization/EventTimeline';

const ChildWithInline = memo(function ChildWithInline({ onClick, label }: { onClick: () => void; label: string }) {
  const renderCount = useRenderCount();
  return (
    <div className="p-3 rounded-lg border border-red-500/20 bg-red-500/5 space-y-1">
      <div className="text-xs text-red-400 font-semibold">{label}</div>
      <div className="text-2xl font-bold font-mono text-red-400">{renderCount.current}</div>
      <div className="text-xs text-[var(--color-text-muted)]">renders (inline fn defeats memo)</div>
      <button onClick={onClick} className="text-xs px-2 py-1 rounded bg-white/8 border border-white/10 text-[var(--color-text-secondary)] hover:bg-white/12">Click</button>
    </div>
  );
});

const ChildWithCallback = memo(function ChildWithCallback({ onClick, label }: { onClick: () => void; label: string }) {
  const renderCount = useRenderCount();
  return (
    <div className="p-3 rounded-lg border border-emerald-500/20 bg-emerald-500/5 space-y-1">
      <div className="text-xs text-emerald-400 font-semibold">{label}</div>
      <div className="text-2xl font-bold font-mono text-emerald-400">{renderCount.current}</div>
      <div className="text-xs text-[var(--color-text-muted)]">renders (stable fn, memo works)</div>
      <button onClick={onClick} className="text-xs px-2 py-1 rounded bg-white/8 border border-white/10 text-[var(--color-text-secondary)] hover:bg-white/12">Click</button>
    </div>
  );
});

const CODE = `// ❌ Inline function — new reference every render
<MemoChild onClick={() => handleClick()} />

// ✅ useCallback — stable reference
const handleClick = useCallback(() => {
  // do something
}, []); // empty deps = never changes

<MemoChild onClick={handleClick} />

// If deps change, new function created:
const handleSearch = useCallback((query: string) => {
  search(query, userId); // userId in deps
}, [userId]); // new function when userId changes`;

export default function UseCallbackExperiment() {
  const parentRenderCount = useRenderCount();
  const { entries, addEntry, clear } = useEventLog();
  const [parentCount, setParentCount] = useState(0);
  const [clickCount, setClickCount] = useState(0);

  // Stable callback
  const stableCallback = useCallback(() => {
    setClickCount(c => c + 1);
    addEntry('stableCallback invoked', 'event');
  }, [addEntry]);

  const triggerParent = useCallback(() => {
    addEntry('Parent re-rendered → inline fn = new ref, stable fn = same ref', 'state');
    setParentCount(c => c + 1);
  }, [addEntry]);

  const reset = useCallback(() => {
    setParentCount(0);
    setClickCount(0);
    clear();
  }, [clear]);

  return (
    <div className="space-y-6">
      <ExperimentSection title="useCallback — Function Identity" icon="🧪"
        description="Both children are wrapped in React.memo. Click 'Parent Re-render' and observe which child skips re-rendering.">
        <ControlPanel onReset={reset}>
          <Button onClick={triggerParent} variant="primary">Parent Re-render</Button>
          <div className="text-xs font-mono text-[var(--color-text-muted)]">parent renders: {parentRenderCount.current} | clicks: {clickCount}</div>
        </ControlPanel>

        <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
          <ChildWithInline onClick={() => { setClickCount(c => c + 1); addEntry('inline fn invoked', 'event'); }} label="Inline fn (re-renders with parent)" />
          <ChildWithCallback onClick={stableCallback} label="useCallback (skips re-render)" />
        </div>

        <div className="mt-3 p-3 rounded-xl border border-amber-500/20 bg-amber-500/5 text-xs text-amber-400 font-mono">
          ⚡ Each parent render creates a new inline function → memo comparison fails → child re-renders.
          The useCallback version returns the SAME function object → memo comparison passes → child skips.
        </div>
      </ExperimentSection>

      <ExperimentSection title="Metrics" icon="📊">
        <MetricsPanel metrics={[
          { label: 'Parent Renders', value: parentRenderCount.current, highlight: true },
          { label: 'Parent Count', value: parentCount },
          { label: 'Click Count', value: clickCount },
        ]} />
      </ExperimentSection>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ExperimentSection title="Code" icon="💻">
          <CodeBlock code={CODE} title="use-callback.tsx" />
        </ExperimentSection>
        <ExperimentSection title="Event Timeline" icon="⏱">
          <div className="rounded-xl border border-[var(--color-border)] overflow-hidden bg-[var(--color-bg-surface)]">
            <EventTimeline entries={entries} onClear={clear} />
          </div>
        </ExperimentSection>
      </div>

      <ExperimentSection title="Understanding useCallback" icon="🧠">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <InfoBlock title="Why function identity matters" icon="🔍" items={[
            'Functions are objects in JavaScript — two () => {} are NOT equal by reference',
            'React.memo uses shallow equality — new function reference = re-render',
            'useCallback returns the same function object between renders',
            'Same function identity = memo comparison passes = skip re-render',
          ]} />
          <InfoBlock title="When to use useCallback" icon="✅" variant="success" items={[
            'Functions passed as props to React.memo children',
            'Functions in useEffect dependency arrays',
            'Event handlers in performance-critical lists',
            'Callbacks passed to deeply nested component trees',
          ]} />
          <InfoBlock title="When NOT to use useCallback" icon="❌" variant="danger" items={[
            'Functions only used internally (not passed as props)',
            'When child is not wrapped in React.memo',
            'Every function by default — adds overhead',
            'Before measuring a performance problem',
          ]} />
          <InfoBlock title="Common mistakes" icon="⚠️" variant="warning" items={[
            'Using useCallback without React.memo on the child (pointless)',
            'Wrong dependency arrays — stale callback captures old values',
            'Using useCallback for functions that don\'t accept stable deps',
          ]} />
        </div>
      </ExperimentSection>
    </div>
  );
}
