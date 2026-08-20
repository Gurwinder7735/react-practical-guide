import { useState, useRef, useCallback } from 'react';
import { ExperimentSection, ControlPanel, InfoBlock } from '../../components/experiment/ExperimentPage';
import { Button } from '../../components/ui/Button';
import { MetricsPanel } from '../../components/visualization/MetricsPanel';
import { EventTimeline } from '../../components/visualization/EventTimeline';
import { CodeBlock } from '../../components/code/CodeBlock';
import { useEventLog } from '../../hooks/useEventLog';
import { useRenderCount } from '../../hooks/useRenderCount';

const REF_VS_STATE_CODE = `// State triggers re-renders
const [stateValue, setStateValue] = useState(0);

// Ref does NOT trigger re-renders
const refValue = useRef(0);

const handleStateUpdate = () => {
  setStateValue(v => v + 1); // → re-render
};

const handleRefUpdate = () => {
  refValue.current += 1; // → NO re-render
  // refValue.current has the new value, but
  // the component does not re-render to show it
};`;

const DOM_REF_CODE = `// useRef for DOM access
const inputRef = useRef<HTMLInputElement>(null);

const handleFocus = () => {
  inputRef.current?.focus(); // imperative DOM operation
};

const handleSelect = () => {
  inputRef.current?.select();
};

return (
  <input
    ref={inputRef}  // React attaches DOM node to ref.current
    type="text"
  />
);`;

const PREVIOUS_VALUE_CODE = `// useRef to track previous value
function usePrevious<T>(value: T) {
  const prevRef = useRef<T>(value);
  const prev = prevRef.current;
  prevRef.current = value; // update after read
  return prev;
}

function Counter({ count }: { count: number }) {
  const prevCount = usePrevious(count);
  return (
    <div>
      Previous: {prevCount} → Current: {count}
      Changed by: {count - (prevCount ?? 0)}
    </div>
  );
}`;

export default function UseRefExperiment() {
  const renderCount = useRenderCount();
  const { entries, addEntry, clear } = useEventLog();

  // ── Ref vs State demo ────────────────────────────────────────────
  const [stateValue, setStateValue] = useState(0);
  const refValue = useRef(0);
  const [refDisplayValue, setRefDisplayValue] = useState(0); // only to force a display read

  // ── DOM ref demo ─────────────────────────────────────────────────
  const inputRef = useRef<HTMLInputElement>(null);
  const [inputText, setInputText] = useState('Click a button to interact with this input');
  const [lastAction, setLastAction] = useState('');

  // ── Timer ref demo ───────────────────────────────────────────────
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [timerCount, setTimerCount] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  const handleStateUpdate = useCallback(() => {
    setStateValue(v => {
      const next = v + 1;
      addEntry(`setStateValue(${next}) → re-render triggered`, 'state');
      return next;
    });
  }, [addEntry]);

  const handleRefUpdate = useCallback(() => {
    refValue.current += 1;
    addEntry(`refValue.current = ${refValue.current} → NO re-render`, 'info');
    // Note: we only update display when user clicks "Show Ref Value"
  }, [addEntry]);

  const handleShowRefValue = useCallback(() => {
    setRefDisplayValue(refValue.current);
    addEntry(`Read refValue.current: ${refValue.current} (forced re-render to show)`, 'render');
  }, [addEntry]);

  const handleFocus = useCallback(() => {
    inputRef.current?.focus();
    setLastAction('focus()');
    addEntry('inputRef.current.focus() called', 'effect');
  }, [addEntry]);

  const handleSelect = useCallback(() => {
    inputRef.current?.select();
    setLastAction('select()');
    addEntry('inputRef.current.select() called', 'effect');
  }, [addEntry]);

  const handleScrollIntoView = useCallback(() => {
    inputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setLastAction('scrollIntoView()');
    addEntry('inputRef.current.scrollIntoView() called', 'effect');
  }, [addEntry]);

  const startTimer = useCallback(() => {
    if (intervalRef.current) return;
    setTimerRunning(true);
    addEntry('Timer started — ref holds interval ID', 'info');
    intervalRef.current = setInterval(() => {
      setTimerCount(c => c + 1);
    }, 500);
  }, [addEntry]);

  const stopTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
      setTimerRunning(false);
      addEntry('Timer stopped — clearInterval(intervalRef.current)', 'info');
    }
  }, [addEntry]);

  const reset = useCallback(() => {
    stopTimer();
    setStateValue(0);
    refValue.current = 0;
    setRefDisplayValue(0);
    setTimerCount(0);
    setInputText('Click a button to interact with this input');
    setLastAction('');
    clear();
  }, [stopTimer, clear]);

  return (
    <div className="space-y-6">

      {/* ── REF VS STATE ── */}
      <ExperimentSection
        title="Ref vs State"
        icon="🧪"
        description="Observe what triggers renders vs what does not."
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* State panel */}
          <div className="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] space-y-3">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              <span className="text-sm font-semibold text-amber-400">useState</span>
              <span className="text-xs text-[var(--color-text-muted)] font-mono">→ triggers re-render</span>
            </div>
            <div className="flex items-center gap-4 p-3 rounded-lg bg-[var(--color-bg-elevated)]">
              <div>
                <div className="text-xs text-[var(--color-text-muted)]">stateValue</div>
                <div className="text-3xl font-bold font-mono text-amber-400">{stateValue}</div>
              </div>
              <Button onClick={handleStateUpdate} variant="secondary">Update State</Button>
            </div>
            <div className="text-xs font-mono text-[var(--color-text-muted)] px-1">
              Every click: +1 render (renders so far: {renderCount.current})
            </div>
          </div>

          {/* Ref panel */}
          <div className="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] space-y-3">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[var(--color-accent)]" />
              <span className="text-sm font-semibold text-[var(--color-accent)]">useRef</span>
              <span className="text-xs text-[var(--color-text-muted)] font-mono">→ no re-render</span>
            </div>
            <div className="flex items-start gap-3 p-3 rounded-lg bg-[var(--color-bg-elevated)]">
              <div>
                <div className="text-xs text-[var(--color-text-muted)]">ref.current (actual)</div>
                <div className="text-3xl font-bold font-mono text-[var(--color-accent)]">{refValue.current}</div>
                <div className="text-xs text-[var(--color-text-muted)] mt-1">displayed: {refDisplayValue}</div>
              </div>
              <div className="flex flex-col gap-2 mt-1">
                <Button onClick={handleRefUpdate} variant="secondary" size="sm">Update Ref</Button>
                <Button onClick={handleShowRefValue} variant="ghost" size="sm">Show Ref Value</Button>
              </div>
            </div>
            <div className="text-xs text-amber-400/80 px-1">
              ⚠ Click "Update Ref" many times — no extra renders occur!
            </div>
          </div>
        </div>

        <ControlPanel onReset={reset} className="mt-3">
          <div className="text-sm font-mono text-[var(--color-text-secondary)]">
            Total renders: <span className="text-[var(--color-accent)] font-bold">{renderCount.current}</span>
          </div>
        </ControlPanel>
      </ExperimentSection>

      {/* ── DOM REF DEMO ── */}
      <ExperimentSection
        title="DOM References"
        icon="🎯"
        description="useRef allows imperative DOM operations without causing re-renders."
      >
        <div className="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={handleFocus} variant="secondary" size="sm">focus()</Button>
            <Button onClick={handleSelect} variant="secondary" size="sm">select()</Button>
            <Button onClick={handleScrollIntoView} variant="secondary" size="sm">scrollIntoView()</Button>
            {lastAction && (
              <span className="text-xs font-mono text-[var(--color-accent)]">Called: {lastAction}</span>
            )}
          </div>
          <input
            ref={inputRef}
            type="text"
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            className="w-full h-10 px-3 rounded-lg bg-[var(--color-bg-elevated)] border border-[var(--color-border)] text-sm text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/50"
          />
          <div className="text-xs text-[var(--color-text-muted)] font-mono">
            The input is accessed imperatively via <span className="text-[var(--color-accent)]">inputRef.current</span> — no state involved.
          </div>
        </div>
      </ExperimentSection>

      {/* ── TIMER REF DEMO ── */}
      <ExperimentSection
        title="Storing Interval ID in Ref"
        icon="⏱"
        description="Refs are perfect for values like timer IDs that need to persist without affecting rendering."
      >
        <div className="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] space-y-3">
          <div className="flex items-center gap-3">
            <Button onClick={startTimer} disabled={timerRunning} variant="success" size="sm">Start Timer</Button>
            <Button onClick={stopTimer} disabled={!timerRunning} variant="danger" size="sm">Stop Timer</Button>
            <div className="font-mono text-2xl text-[var(--color-text-primary)] tabular-nums">{timerCount}</div>
            <div className="text-xs font-mono text-[var(--color-text-muted)]">
              intervalRef.current = {timerRunning ? '<IntervalID>' : 'null'}
            </div>
          </div>
          <div className="text-xs text-[var(--color-text-muted)]">
            The interval ID is stored in <span className="font-mono text-[var(--color-accent)]">intervalRef.current</span> — not in state — because it does not affect rendering.
            If it were in state, every setInterval call would trigger a re-render.
          </div>
        </div>
      </ExperimentSection>

      {/* ── METRICS + TIMELINE ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ExperimentSection title="Metrics" icon="📊">
          <MetricsPanel
            metrics={[
              { label: 'Renders', value: renderCount.current, highlight: true },
              { label: 'State Value', value: stateValue },
              { label: 'Ref Value (actual)', value: refValue.current },
              { label: 'Ref Displayed', value: refDisplayValue },
            ]}
          />
        </ExperimentSection>
        <ExperimentSection title="Event Timeline" icon="⏱">
          <div className="rounded-xl border border-[var(--color-border)] overflow-hidden bg-[var(--color-bg-surface)]">
            <EventTimeline entries={entries} onClear={clear} maxHeight="200px" />
          </div>
        </ExperimentSection>
      </div>

      {/* ── CODE ── */}
      <ExperimentSection title="Code Examples" icon="💻">
        <div className="space-y-4">
          <CodeBlock code={REF_VS_STATE_CODE} title="ref-vs-state.tsx" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <CodeBlock code={DOM_REF_CODE} title="dom-ref.tsx" />
            <CodeBlock code={PREVIOUS_VALUE_CODE} title="previous-value.tsx" />
          </div>
        </div>
      </ExperimentSection>

      {/* ── WHY / WHEN / NOT ── */}
      <ExperimentSection title="Understanding useRef" icon="🧠">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <InfoBlock
            title="What makes useRef special"
            icon="📦"
            items={[
              '.current is mutable — you can write to it anytime',
              'Changing .current does NOT trigger a re-render',
              'The ref object is stable — same object across all renders',
              'React sets .current when a DOM element mounts/unmounts via ref prop',
            ]}
          />
          <InfoBlock
            title="When to use useRef"
            icon="✅"
            variant="success"
            items={[
              'DOM node references (input focus, scroll, measurement)',
              'Interval/timeout IDs that need cleanup',
              'Previous render values (without causing extra renders)',
              'Values that affect behavior but not what is rendered',
              'Breaking stale closures in long-lived callbacks',
            ]}
          />
          <InfoBlock
            title="When NOT to use useRef"
            icon="❌"
            variant="danger"
            items={[
              'Values that should be shown in the UI — use state instead',
              'Communication between components — use props, context, or state',
              'Replacing state to avoid renders you actually need',
            ]}
          />
          <InfoBlock
            title="Common mistakes"
            icon="⚠️"
            variant="warning"
            items={[
              'Using ref.current in JSX for dynamic display — changes won\'t show',
              'Expecting ref change to trigger re-render (it won\'t)',
              'Mutating ref.current during render (unsafe in concurrent mode)',
              'Initializing a DOM ref to a non-null value (React overrides it)',
            ]}
          />
        </div>
      </ExperimentSection>

    </div>
  );
}
