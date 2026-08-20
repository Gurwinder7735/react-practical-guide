import { useState, useRef, useEffect, useCallback } from 'react';
import { ExperimentSection, ControlPanel, BeforeAfterPanel, InfoBlock } from '../../components/experiment/ExperimentPage';
import { Button } from '../../components/ui/Button';
import { MetricsPanel } from '../../components/visualization/MetricsPanel';
import { EventTimeline } from '../../components/visualization/EventTimeline';
import { CodeBlock } from '../../components/code/CodeBlock';
import { useEventLog } from '../../hooks/useEventLog';
import { useRenderCount } from '../../hooks/useRenderCount';

const STALE_CODE = `// ❌ Stale closure — 'count' captured at timeout creation
const [count, setCount] = useState(0);

const captureAndWait = () => {
  // count is captured here (e.g., count = 3)
  setTimeout(() => {
    alert(\`I see count as: \${count}\`);
    // Even if user incremented count to 10,
    // this always shows 3 — the stale value!
  }, 3000);
};`;

const REF_SOLUTION_CODE = `// ✅ Ref solution — always reads latest value
const [count, setCount] = useState(0);
const countRef = useRef(count);

// Keep ref in sync
useEffect(() => {
  countRef.current = count;
}, [count]);

const captureAndWait = () => {
  setTimeout(() => {
    // countRef.current is always the latest!
    alert(\`Count is: \${countRef.current}\`);
  }, 3000);
};`;

const FUNCTIONAL_UPDATE_CODE = `// ✅ Functional update — always uses latest state
const [count, setCount] = useState(0);

const increment = () => {
  // This always gets the CURRENT state value
  // even in async contexts
  setCount(prev => prev + 1);
};

// No stale closure issue for state updates!`;

// ── Stale Closure Demo ────────────────────────────────────────────────────────

function StaleCaptureDemo() {
  const renderCount = useRenderCount();
  const { entries, addEntry, clear } = useEventLog();
  const [count, setCount] = useState(0);
  const countRef = useRef(count);
  const [pendingCaptures, setPendingCaptures] = useState<
    { id: number; capturedAt: number; staleValue: number; mode: 'stale' | 'ref' }[]
  >([]);
  const [resolvedCaptures, setResolvedCaptures] = useState<
    { id: number; staleValue: number; actualValue: number; mode: 'stale' | 'ref' }[]
  >([]);
  const captureIdRef = useRef(0);

  // Keep ref in sync with state
  useEffect(() => {
    countRef.current = count;
  }, [count]);

  const increment = useCallback(() => {
    setCount(c => {
      addEntry(`count: ${c} → ${c + 1}`, 'state');
      return c + 1;
    });
  }, [addEntry]);

  const captureStale = useCallback(() => {
    const id = ++captureIdRef.current;
    const capturedValue = count; // stale closure — captures current count
    const capturedAt = count;
    addEntry(`Stale capture — saw count=${capturedValue}, waiting 3s...`, 'warning');
    setPendingCaptures(prev => [...prev, { id, capturedAt, staleValue: capturedValue, mode: 'stale' }]);

    setTimeout(() => {
      const actualValue = countRef.current; // read latest from ref
      addEntry(`Stale resolved — captured=${capturedValue}, actual=${actualValue}${capturedValue !== actualValue ? ' ← STALE!' : ' ← correct (no change)'}`, capturedValue !== actualValue ? 'warning' : 'info');
      setPendingCaptures(prev => prev.filter(c => c.id !== id));
      setResolvedCaptures(prev => [...prev, { id, staleValue: capturedValue, actualValue, mode: 'stale' }]);
    }, 3000);
  }, [count, addEntry]);

  const captureRef = useCallback(() => {
    const id = ++captureIdRef.current;
    addEntry(`Ref capture — will read countRef.current after 3s...`, 'info');
    setPendingCaptures(prev => [...prev, { id, capturedAt: count, staleValue: count, mode: 'ref' }]);

    setTimeout(() => {
      const latestValue = countRef.current; // always latest!
      addEntry(`Ref resolved — value: ${latestValue} ✓ (always current)`, 'effect');
      setPendingCaptures(prev => prev.filter(c => c.id !== id));
      setResolvedCaptures(prev => [...prev, { id, staleValue: count, actualValue: latestValue, mode: 'ref' }]);
    }, 3000);
  }, [count, addEntry]);

  const reset = useCallback(() => {
    setCount(0);
    countRef.current = 0;
    setPendingCaptures([]);
    setResolvedCaptures([]);
    clear();
  }, [clear]);

  return (
    <div className="space-y-6">
      {/* ── Main Demo ── */}
      <ExperimentSection
        title="Stale Closure Visualizer"
        icon="🧪"
        description="Capture the count, then increment it while the timer is running. Watch what each mode reports after 3 seconds."
      >
        <ControlPanel onReset={reset}>
          <Button onClick={increment} variant="primary">Increment Count</Button>
          <div className="text-2xl font-bold font-mono tabular-nums px-4 py-1.5 rounded-lg bg-[var(--color-bg-elevated)] border border-[var(--color-border)] text-[var(--color-accent)]">
            {count}
          </div>
          <Button onClick={captureStale} variant="danger" size="sm">Capture (Stale)</Button>
          <Button onClick={captureRef} variant="success" size="sm">Capture (Ref)</Button>
        </ControlPanel>

        {/* Pending captures */}
        {pendingCaptures.length > 0 && (
          <div className="mt-3 space-y-2">
            <div className="text-xs font-mono text-[var(--color-text-muted)] uppercase tracking-wider">Pending (waiting 3s)...</div>
            {pendingCaptures.map(capture => (
              <div
                key={capture.id}
                className={`flex items-center gap-3 p-3 rounded-lg border text-sm font-mono ${
                  capture.mode === 'stale'
                    ? 'bg-red-500/5 border-red-500/20 text-red-400'
                    : 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400'
                }`}
              >
                <span className="text-lg animate-spin">{capture.mode === 'stale' ? '⏳' : '🔍'}</span>
                <span>{capture.mode === 'stale' ? '❌ Stale' : '✅ Ref'} — captured at count={capture.staleValue}</span>
                <span className="text-[var(--color-text-muted)] text-xs ml-auto">current: {count}</span>
              </div>
            ))}
          </div>
        )}

        {/* Resolved captures */}
        {resolvedCaptures.length > 0 && (
          <div className="mt-3 space-y-2">
            <div className="text-xs font-mono text-[var(--color-text-muted)] uppercase tracking-wider">Resolved</div>
            {resolvedCaptures.map(capture => {
              const isStale = capture.staleValue !== capture.actualValue && capture.mode === 'stale';
              return (
                <div
                  key={capture.id}
                  className={`flex items-center gap-3 p-3 rounded-lg border text-sm font-mono ${
                    isStale
                      ? 'bg-red-500/10 border-red-500/25 text-red-400'
                      : 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
                  }`}
                >
                  <span>{isStale ? '❌' : '✅'}</span>
                  <div className="flex-1">
                    <span className="font-bold">{capture.mode === 'stale' ? 'Stale closure' : 'Ref read'}</span>
                    {' — '}
                    {isStale
                      ? <span>Saw: <strong>{capture.staleValue}</strong> but count was <strong>{capture.actualValue}</strong> — off by {capture.actualValue - capture.staleValue}</span>
                      : <span>Read: <strong>{capture.actualValue}</strong> ← always current</span>
                    }
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-3 p-3 rounded-xl border border-amber-500/20 bg-amber-500/5 text-xs text-amber-400 font-mono">
          💡 Try: Click "Capture (Stale)" → quickly increment count several times → wait 3 seconds.
          The stale version will show the OLD value!
        </div>
      </ExperimentSection>

      {/* ── Metrics ── */}
      <ExperimentSection title="Metrics" icon="📊">
        <MetricsPanel
          metrics={[
            { label: 'Renders', value: renderCount.current },
            { label: 'Current Count', value: count, highlight: true },
            { label: 'Ref Value', value: countRef.current },
            { label: 'Pending Captures', value: pendingCaptures.length },
          ]}
        />
      </ExperimentSection>

      {/* ── Functional Update Demo ── */}
      <ExperimentSection
        title="Functional Update Solution"
        icon="⚡"
        description="Functional updates always receive the latest state — no stale closure for state setters."
      >
        <FunctionalUpdateDemo />
      </ExperimentSection>

      {/* ── Code ── */}
      <ExperimentSection title="Code" icon="💻">
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <CodeBlock code={STALE_CODE} title="stale-closure.tsx" highlightLines={[5, 6]} />
            <CodeBlock code={REF_SOLUTION_CODE} title="ref-solution.tsx" highlightLines={[13]} />
          </div>
          <CodeBlock code={FUNCTIONAL_UPDATE_CODE} title="functional-update.tsx" />
        </div>
      </ExperimentSection>

      {/* ── Timeline ── */}
      <ExperimentSection title="Event Timeline" icon="⏱">
        <div className="rounded-xl border border-[var(--color-border)] overflow-hidden bg-[var(--color-bg-surface)]">
          <EventTimeline entries={entries} onClear={clear} maxHeight="200px" />
        </div>
      </ExperimentSection>

      {/* ── Info ── */}
      <ExperimentSection title="Understanding Stale Closures" icon="🧠">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <InfoBlock
            title="Why closures go stale"
            icon="🔒"
            items={[
              'Each render creates a NEW closure with that render\'s values',
              'setTimeout, setInterval, and event listeners capture values at creation time',
              'When state changes, a new closure is created but old callbacks still hold the old one',
              'This is fundamental JavaScript behavior — not a React bug',
            ]}
          />
          <InfoBlock
            title="Solutions"
            icon="✅"
            variant="success"
            items={[
              'Use refs to store values that async callbacks need to read',
              'Use functional updates: setState(prev => prev + 1) — always gets latest',
              'Add the variable to useEffect dependency array (causes re-subscribe)',
              'Use useCallback with proper dependency array',
            ]}
          />
          <InfoBlock
            title="Where it commonly appears"
            icon="📍"
            variant="warning"
            items={[
              'setTimeout / setInterval callbacks',
              'Promise .then() handlers',
              'Event listeners added in useEffect',
              'WebSocket message handlers',
              'Debounced or throttled functions',
            ]}
          />
          <InfoBlock
            title="Common mistakes"
            icon="⚠️"
            variant="danger"
            items={[
              'Assuming closures always see the latest state',
              'Using setCount(count + 1) inside async context instead of setCount(c => c + 1)',
              'Forgetting to add values to dependency arrays in useEffect',
            ]}
          />
        </div>
      </ExperimentSection>
    </div>
  );
}

// ── Functional Update Demo ────────────────────────────────────────────────────

function FunctionalUpdateDemo() {
  const [bugCount, setBugCount] = useState(0);
  const [fixedCount, setFixedCount] = useState(0);

  const buggyBatchIncrement = () => {
    // All three capture the SAME count value — only increments by 1
    setBugCount(bugCount + 1);
    setBugCount(bugCount + 1);
    setBugCount(bugCount + 1);
  };

  const fixedBatchIncrement = () => {
    // Each gets the latest — increments by 3
    setFixedCount(c => c + 1);
    setFixedCount(c => c + 1);
    setFixedCount(c => c + 1);
  };

  return (
    <BeforeAfterPanel
      beforeLabel="Buggy: setState(count + 1)"
      afterLabel="Fixed: setState(prev => prev + 1)"
      beforeContent={
        <div className="space-y-3">
          <div className="text-xs text-[var(--color-text-muted)]">Clicking once calls setBugCount 3 times with same captured value</div>
          <div className="flex items-center gap-4">
            <div className="text-4xl font-bold font-mono text-red-400">{bugCount}</div>
            <Button onClick={buggyBatchIncrement} variant="danger" size="sm">+3 (buggy)</Button>
          </div>
          <div className="text-xs text-red-400 font-mono">Expected: +3 per click | Actual: +1 per click</div>
        </div>
      }
      afterContent={
        <div className="space-y-3">
          <div className="text-xs text-[var(--color-text-muted)]">Each functional update gets the latest queued state</div>
          <div className="flex items-center gap-4">
            <div className="text-4xl font-bold font-mono text-emerald-400">{fixedCount}</div>
            <Button onClick={fixedBatchIncrement} variant="success" size="sm">+3 (correct)</Button>
          </div>
          <div className="text-xs text-emerald-400 font-mono">Correctly increments by 3 on each click ✓</div>
        </div>
      }
    />
  );
}

export default StaleCaptureDemo;
