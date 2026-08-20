import { useState, useMemo, useCallback } from 'react';
import { ExperimentSection, ControlPanel, InfoBlock } from '../../components/experiment/ExperimentPage';
import { Button } from '../../components/ui/Button';

import { MetricsPanel } from '../../components/visualization/MetricsPanel';
import { CodeBlock } from '../../components/code/CodeBlock';
import { useRenderCount } from '../../hooks/useRenderCount';
import { useEventLog } from '../../hooks/useEventLog';
import { EventTimeline } from '../../components/visualization/EventTimeline';

function expensiveComputation(n: number): number {
  // Fibonacci — intentionally slow
  let a = 0, b = 1;
  for (let i = 0; i < n * 1000; i++) {
    [a, b] = [b, a + b];
    if (b > 1e15) b = b % 1e9; // prevent overflow
  }
  return b;
}

const CODE = `const [input, setInput] = useState(30);
const [unrelated, setUnrelated] = useState(0);

// Without useMemo: runs on EVERY render
const result = expensiveComputation(input);

// With useMemo: only runs when 'input' changes
const memoResult = useMemo(
  () => expensiveComputation(input),
  [input] // dependency array
);

// Changing 'unrelated' triggers render
// but does NOT recompute with useMemo`;

export default function UseMemoExperiment() {
  const renderCount = useRenderCount();
  const { entries, addEntry, clear } = useEventLog();
  const [input, setInput] = useState(10);
  const [unrelated, setUnrelated] = useState(0);
  const [, setCalcCount] = useState(0);
  const [memoCalcCount, setMemoCalcCount] = useState(0);

  // Without useMemo — runs every render
  const start1 = performance.now();
  setCalcCount; // suppress lint
  const resultWithout = expensiveComputation(input);
  const time1 = performance.now() - start1;

  // With useMemo — only on input change
  const resultWith = useMemo(() => {
    const s = performance.now();
    const r = expensiveComputation(input);
    addEntry(`useMemo recomputed: input=${input}, time=${(performance.now() - s).toFixed(2)}ms`, 'effect');
    setMemoCalcCount(c => c + 1);
    return r;
  }, [input, addEntry]);

  const changeUnrelated = useCallback(() => {
    addEntry('Unrelated state changed → render, but useMemo skips', 'state');
    setUnrelated(u => u + 1);
  }, [addEntry]);

  const changeInput = useCallback(() => {
    addEntry('Input changed → useMemo MUST recompute', 'state');
    setInput(i => Math.min(i + 2, 40));
    setCalcCount(c => c + 1);
  }, [addEntry]);

  const reset = useCallback(() => {
    setInput(10);
    setUnrelated(0);
    setCalcCount(0);
    setMemoCalcCount(0);
    clear();
  }, [clear]);

  return (
    <div className="space-y-6">
      <ExperimentSection title="useMemo Computation Cache" icon="🧪"
        description="The expensive computation runs on every render without useMemo, but only when 'input' changes with useMemo.">
        <ControlPanel onReset={reset}>
          <Button onClick={changeInput} variant="primary">Change Input ({input})</Button>
          <Button onClick={changeUnrelated} variant="secondary">Change Unrelated State</Button>
          <div className="text-xs font-mono text-[var(--color-text-muted)]">unrelated: {unrelated} | renders: {renderCount.current}</div>
        </ControlPanel>

        <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border border-red-500/20 bg-red-500/5 space-y-2">
            <div className="text-sm font-semibold text-red-400">Without useMemo</div>
            <div className="text-xs text-[var(--color-text-muted)]">Runs on EVERY render</div>
            <div className="text-3xl font-bold font-mono text-red-400">{resultWithout.toString().slice(0, 8)}</div>
            <div className="text-xs font-mono text-[var(--color-text-muted)]">~{time1.toFixed(2)}ms this render</div>
          </div>
          <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 space-y-2">
            <div className="text-sm font-semibold text-emerald-400">With useMemo</div>
            <div className="text-xs text-[var(--color-text-muted)]">Only runs when input changes</div>
            <div className="text-3xl font-bold font-mono text-emerald-400">{resultWith.toString().slice(0, 8)}</div>
            <div className="text-xs font-mono text-emerald-400">recomputed {memoCalcCount} times (not {renderCount.current})</div>
          </div>
        </div>
      </ExperimentSection>

      <ExperimentSection title="Metrics" icon="📊">
        <MetricsPanel metrics={[
          { label: 'Renders', value: renderCount.current, highlight: true },
          { label: 'Without useMemo runs', value: renderCount.current },
          { label: 'useMemo runs', value: memoCalcCount },
          { label: 'Savings', value: `${renderCount.current - memoCalcCount}` },
        ]} columns={4} />
      </ExperimentSection>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ExperimentSection title="Code" icon="💻">
          <CodeBlock code={CODE} title="use-memo.tsx" />
        </ExperimentSection>
        <ExperimentSection title="Event Timeline" icon="⏱">
          <div className="rounded-xl border border-[var(--color-border)] overflow-hidden bg-[var(--color-bg-surface)]">
            <EventTimeline entries={entries} onClear={clear} />
          </div>
        </ExperimentSection>
      </div>

      <ExperimentSection title="Understanding useMemo" icon="🧠">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <InfoBlock title="When useMemo helps" icon="✅" variant="success" items={[
            'Filtering/sorting thousands of records on every render',
            'Heavy mathematical computations with stable inputs',
            'Creating referentially stable objects for React.memo children',
            'Building derived data structures from large datasets',
          ]} />
          <InfoBlock title="When useMemo is unnecessary" icon="❌" variant="danger" items={[
            'Simple calculations: adding two numbers, string concatenation',
            'Values that change on every render anyway (deps always change)',
            'Components that rarely re-render',
            '"Just in case" — measure first',
          ]} />
          <InfoBlock title="The hidden cost" icon="⚠️" variant="warning" items={[
            'useMemo itself has overhead: comparing deps, storing cached value',
            'For cheap operations, useMemo may be SLOWER than recomputing',
            'Profile before adding useMemo — it is not always free',
            'Wrong dependency arrays cause subtle stale computation bugs',
          ]} />
          <InfoBlock title="Common mistakes" icon="🐛" items={[
            'Adding useMemo to every computed value by default',
            'Omitting dependencies — causes stale results',
            'Including unstable values in deps — defeats caching',
            'Treating as state — it does not trigger re-renders',
          ]} />
        </div>
      </ExperimentSection>
    </div>
  );
}
