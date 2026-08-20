import { useState, memo, useCallback, useMemo } from 'react';
import { ExperimentSection, ControlPanel, InfoBlock } from '../../components/experiment/ExperimentPage';
import { Button } from '../../components/ui/Button';
import { MetricsPanel } from '../../components/visualization/MetricsPanel';
import { CodeBlock } from '../../components/code/CodeBlock';
import { useRenderCount } from '../../hooks/useRenderCount';
import { useEventLog } from '../../hooks/useEventLog';
import { EventTimeline } from '../../components/visualization/EventTimeline';

// Intentionally expensive child
function ExpensiveChild({ data: _data, label }: { data: object; label: string }) {
  const renderCount = useRenderCount();
  // Simulate expensive work
  const start = performance.now();
  while (performance.now() - start < 5) { /* busy wait 5ms */ }

  return (
    <div className="p-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-elevated)]">
      <div className="text-xs font-mono text-[var(--color-text-muted)]">{label}</div>
      <div className="text-2xl font-bold font-mono text-[var(--color-accent)]">{renderCount.current}</div>
      <div className="text-xs text-[var(--color-text-muted)]">renders (expensive! ~5ms each)</div>
    </div>
  );
}

const MemoizedExpensiveChild = memo(ExpensiveChild);

const CODE_WITHOUT = `// ❌ Without memo — re-renders on every parent render
function ExpensiveChild({ data, label }) {
  // ...expensive work...
  return <div>{renderCount}</div>;
}

// Parent renders → ExpensiveChild always re-renders
// even when data and label haven't changed`;

const CODE_WITH = `// ✅ With memo — skips re-render if props equal
const MemoizedExpensiveChild = memo(ExpensiveChild);

// BUT: passing new objects/functions defeats memo!
<MemoizedExpensiveChild
  data={useMemo(() => ({ value }), [value])}  // stable
  label={label}  // primitive — stable
/>`;

export default function MemoExperiment() {
  const parentRenderCount = useRenderCount();
  const { entries, addEntry, clear } = useEventLog();
  const [parentCount, setParentCount] = useState(0);

  const [value, setValue] = useState(42);

  const stableData = useMemo(() => ({ value }), [value]);
  const unstableData = { value }; // new object every render

  const triggerParentRender = useCallback(() => {
    addEntry('Parent state updated → parent re-renders', 'state');
    setParentCount(c => c + 1);
  }, [addEntry]);

  const changeChildProps = useCallback(() => {
    addEntry('Child props changed → memo child MUST re-render', 'state');
    setValue(v => v + 1);
  }, [addEntry]);

  const reset = useCallback(() => {
    setParentCount(0);
    setValue(42);
    clear();
  }, [clear]);

  return (
    <div className="space-y-6">
      <ExperimentSection title="React.memo Demo" icon="🧪"
        description="Observe when memoized children skip renders vs when they must re-render.">
        <ControlPanel onReset={reset}>
          <Button onClick={triggerParentRender} variant="primary">Parent Re-render</Button>
          <Button onClick={changeChildProps} variant="secondary">Change Child Props</Button>
          <div className="text-xs font-mono text-[var(--color-text-muted)]">parent renders: {parentRenderCount.current}</div>
        </ControlPanel>

        <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="text-sm font-semibold text-red-400">Without memo</div>
            <ExpensiveChild data={unstableData} label="No memo (re-renders always)" />
            <div className="text-xs text-red-400/80 font-mono">Always re-renders with parent</div>
          </div>
          <div className="space-y-2">
            <div className="text-sm font-semibold text-emerald-400">With memo</div>
            <MemoizedExpensiveChild data={stableData} label="memo() (skips when props equal)" />
            <div className="text-xs text-emerald-400/80 font-mono">Skips render when props unchanged</div>
          </div>
        </div>
      </ExperimentSection>

      <ExperimentSection title="Metrics" icon="📊">
        <MetricsPanel metrics={[
          { label: 'Parent Renders', value: parentRenderCount.current, highlight: true },
          { label: 'Parent Count', value: parentCount },
          { label: 'Child Value', value: value },
        ]} />
      </ExperimentSection>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ExperimentSection title="Code" icon="💻">
          <div className="space-y-3">
            <CodeBlock code={CODE_WITHOUT} title="without-memo.tsx" />
            <CodeBlock code={CODE_WITH} title="with-memo.tsx" />
          </div>
        </ExperimentSection>
        <ExperimentSection title="Event Timeline" icon="⏱">
          <div className="rounded-xl border border-[var(--color-border)] overflow-hidden bg-[var(--color-bg-surface)]">
            <EventTimeline entries={entries} onClear={clear} />
          </div>
        </ExperimentSection>
      </div>

      <ExperimentSection title="Understanding React.memo" icon="🧠">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <InfoBlock title="How React.memo works" icon="🧠" items={[
            'React.memo wraps a component and caches its last render output',
            'Before re-rendering, React shallowly compares all props',
            'If all props are equal (by reference), React reuses the cached output',
            'The component function does not execute — saving the expensive work',
          ]} />
          <InfoBlock title="When memo fails" icon="❌" variant="danger" items={[
            'Passing new object literals: data={{ x: 1 }} — new reference every render',
            'Passing new array literals: items={[a, b]} — new reference every render',
            'Passing inline functions: onClick={() => {}} — new reference every render',
            'Solution: pair with useMemo (objects/arrays) and useCallback (functions)',
          ]} />
          <InfoBlock title="When to use React.memo" icon="✅" variant="success" items={[
            'Genuinely expensive components that re-render unnecessarily',
            'Components receiving only primitive or stable reference props',
            'After profiling shows the component as a bottleneck',
          ]} />
          <InfoBlock title="When NOT to use React.memo" icon="⚠️" variant="warning" items={[
            'Every component by default — adds comparison overhead',
            'Components that almost always need to re-render',
            'Without also memoizing object/function props — pointless otherwise',
            'Before measuring — premature optimization',
          ]} />
        </div>
      </ExperimentSection>
    </div>
  );
}
