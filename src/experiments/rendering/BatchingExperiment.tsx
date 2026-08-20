import { useState, useCallback } from 'react';
import { ExperimentSection, ControlPanel, InfoBlock } from '../../components/experiment/ExperimentPage';
import { Button } from '../../components/ui/Button';
import { MetricsPanel } from '../../components/visualization/MetricsPanel';
import { EventTimeline } from '../../components/visualization/EventTimeline';
import { CodeBlock } from '../../components/code/CodeBlock';
import { useEventLog } from '../../hooks/useEventLog';
import { useRenderCount } from '../../hooks/useRenderCount';
import { flushSync } from 'react-dom';

const BATCHING_CODE = `// React 18+ batches ALL state updates
// even inside setTimeout and Promises!

const handleClick = () => {
  // These 3 updates produce ONLY 1 render:
  setA(a + 1);
  setB(b + 1);
  setC(c + 1);
};

// To opt out of batching (rarely needed):
flushSync(() => setA(a + 1)); // 1 render each`;

export default function BatchingExperiment() {
  const renderCount = useRenderCount();
  const { entries, addEntry, clear } = useEventLog();
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  const [c, setC] = useState(0);
  const [batchRenders, setBatchRenders] = useState(0);
  const [noBatchRenders, setNoBatchRenders] = useState(0);


  const triggerBatched = useCallback(() => {
    const before = renderCount.current;
    addEntry('3 setState calls → expect 1 render (batched)', 'state');
    setA(v => v + 1);
    setB(v => v + 1);
    setC(v => v + 1);
    setTimeout(() => {
      const after = renderCount.current;
      setBatchRenders(b => b + (after - before));
      addEntry(`Render happened — renders added: ${after - before}`, 'render');
    }, 0);
  }, [addEntry, renderCount]);

  const triggerUnbatched = useCallback(() => {
    addEntry('3 flushSync calls → 3 separate renders', 'state');
    const before = renderCount.current;
    flushSync(() => setA(v => v + 1));
    flushSync(() => setB(v => v + 1));
    flushSync(() => setC(v => v + 1));
    setTimeout(() => {
      const after = renderCount.current;
      setNoBatchRenders(n => n + (after - before));
      addEntry(`Renders triggered: ${after - before}`, 'render');
    }, 0);
  }, [addEntry, renderCount]);

  const triggerAsyncBatched = useCallback(() => {
    addEntry('setState in setTimeout → still batched in React 18!', 'info');
    setTimeout(() => {
      setA(v => v + 1);
      setB(v => v + 1);
      addEntry('Both updates batched (React 18 automatic batching)', 'render');
    }, 100);
  }, [addEntry]);

  const reset = useCallback(() => {
    setA(0); setB(0); setC(0);
    setBatchRenders(0);
    setNoBatchRenders(0);
    clear();
  }, [clear]);

  return (
    <div className="space-y-6">
      <ExperimentSection title="Batching Demo" icon="🧪"
        description="React 18 batches all state updates — even those in setTimeout and Promises — to minimize renders.">
        <ControlPanel onReset={reset}>
          <Button onClick={triggerBatched} variant="primary">3 Updates (Batched)</Button>
          <Button onClick={triggerUnbatched} variant="danger">3 flushSync (Unbatched)</Button>
          <Button onClick={triggerAsyncBatched} variant="secondary">Async Batched</Button>
        </ControlPanel>

        <div className="mt-4 grid grid-cols-3 gap-4 text-center">
          {[{ label: 'A', value: a, color: 'text-blue-400' },
            { label: 'B', value: b, color: 'text-purple-400' },
            { label: 'C', value: c, color: 'text-amber-400' }].map(s => (
            <div key={s.label} className="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)]">
              <div className="text-xs text-[var(--color-text-muted)] mb-1">state {s.label}</div>
              <div className={`text-4xl font-bold font-mono ${s.color}`}>{s.value}</div>
            </div>
          ))}
        </div>
      </ExperimentSection>

      <ExperimentSection title="Metrics" icon="📊">
        <MetricsPanel metrics={[
          { label: 'Total Renders', value: renderCount.current, highlight: true },
          { label: 'Renders (Batched)', value: batchRenders },
          { label: 'Renders (Unbatched)', value: noBatchRenders },
        ]} columns={3} />
      </ExperimentSection>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ExperimentSection title="Event Timeline" icon="⏱">
          <div className="rounded-xl border border-[var(--color-border)] overflow-hidden bg-[var(--color-bg-surface)]">
            <EventTimeline entries={entries} onClear={clear} />
          </div>
        </ExperimentSection>
        <ExperimentSection title="Code" icon="💻">
          <CodeBlock code={BATCHING_CODE} title="batching.tsx" />
        </ExperimentSection>
      </div>

      <ExperimentSection title="Understanding Batching" icon="🧠">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <InfoBlock title="Why React batches" icon="⚡" items={[
            'Multiple state updates in one event would trigger multiple renders without batching',
            'Batching groups them into one render and one DOM update',
            'React 18 extended batching to async contexts (setTimeout, Promises)',
            'This is one of the most impactful React performance features',
          ]} />
          <InfoBlock title="React 18 change" icon="🆕" variant="success" items={[
            'React 17: only batched inside React event handlers',
            'React 18: batches everywhere including setTimeout, Promises, fetch callbacks',
            'Called "Automatic Batching" in React 18 release notes',
            'Usually you get better performance for free',
          ]} />
          <InfoBlock title="When batching might surprise you" icon="⚠️" variant="warning" items={[
            'Two setStates in sequence do NOT cause two renders in React 18',
            'Reading state immediately after setState gives the stale value',
            'Use functional updates if you need the latest state value',
          ]} />
          <InfoBlock title="Common mistakes" icon="❌" variant="danger" items={[
            'Expecting setA then setB to cause two renders — they cause one',
            'Using flushSync to "fix" batching when it is actually working correctly',
            'Reading state immediately after set expecting the new value',
          ]} />
        </div>
      </ExperimentSection>
    </div>
  );
}
