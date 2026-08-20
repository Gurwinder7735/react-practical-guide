import { useState, useRef, useCallback } from 'react';
import { ExperimentSection, ControlPanel, InfoBlock } from '../../components/experiment/ExperimentPage';
import { Button } from '../../components/ui/Button';
import { MetricsPanel } from '../../components/visualization/MetricsPanel';
import { CodeBlock } from '../../components/code/CodeBlock';
import { useRenderCount } from '../../hooks/useRenderCount';
import { useEventLog } from '../../hooks/useEventLog';
import { EventTimeline } from '../../components/visualization/EventTimeline';

function usePrevious<T>(value: T): T | undefined {
  const prevRef = useRef<T | undefined>(undefined);
  const prev = prevRef.current;
  prevRef.current = value;
  return prev;
}

const CODE = `function usePrevious<T>(value: T): T | undefined {
  const prevRef = useRef<T | undefined>(undefined);

  // Capture PREVIOUS value before updating
  const prev = prevRef.current;

  // Update ref with current value (runs on every render)
  prevRef.current = value;

  // Return what was the previous value
  return prev;
}

// Usage:
const prevCount = usePrevious(count);
// On render N: prev = value from render N-1`;

export default function PreviousValueExperiment() {
  const renderCount = useRenderCount();
  const { entries, addEntry, clear } = useEventLog();
  const [value, setValue] = useState(0);
  const prevValue = usePrevious(value);

  const increment = useCallback(() => {
    addEntry(`value: ${value} → ${value + 1} (prev will be ${value})`, 'state');
    setValue(v => v + 1);
  }, [value, addEntry]);

  const decrement = useCallback(() => {
    addEntry(`value: ${value} → ${value - 1} (prev will be ${value})`, 'state');
    setValue(v => v - 1);
  }, [value, addEntry]);

  const reset = useCallback(() => {
    setValue(0);
    clear();
  }, [clear]);

  const changed = prevValue !== undefined && prevValue !== value;

  return (
    <div className="space-y-6">
      <ExperimentSection title="Previous Value Tracker" icon="🧪"
        description="Each time you change the value, the ref captures the previous render's value — without causing extra renders.">
        <ControlPanel onReset={reset}>
          <Button onClick={decrement} variant="secondary">−</Button>
          <div className="flex items-center gap-3 px-2">
            <div className="text-center">
              <div className="text-xs text-[var(--color-text-muted)]">Previous</div>
              <div className="text-3xl font-bold font-mono text-amber-400">{prevValue ?? '—'}</div>
            </div>
            <div className="text-[var(--color-text-muted)]">→</div>
            <div className="text-center">
              <div className="text-xs text-[var(--color-text-muted)]">Current</div>
              <div className="text-3xl font-bold font-mono text-[var(--color-accent)]">{value}</div>
            </div>
          </div>
          <Button onClick={increment} variant="secondary">+</Button>
        </ControlPanel>

        {changed && (
          <div className="mt-3 p-3 rounded-lg border border-[var(--color-accent)]/25 bg-[var(--color-accent-dim)] text-sm font-mono text-[var(--color-accent)]">
            Changed by: {value - (prevValue ?? 0) > 0 ? '+' : ''}{value - (prevValue ?? 0)}
            {' '}| Direction: {value > (prevValue ?? 0) ? '↑ up' : '↓ down'}
          </div>
        )}
      </ExperimentSection>

      <ExperimentSection title="Metrics" icon="📊">
        <MetricsPanel metrics={[
          { label: 'Renders', value: renderCount.current },
          { label: 'Previous Value', value: prevValue ?? '—' },
          { label: 'Current Value', value: value, highlight: true },
          { label: 'Changed?', value: changed ? 'Yes' : 'No' },
        ]} columns={4} />
      </ExperimentSection>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ExperimentSection title="Code" icon="💻">
          <CodeBlock code={CODE} title="use-previous.tsx" />
        </ExperimentSection>
        <ExperimentSection title="Event Timeline" icon="⏱">
          <div className="rounded-xl border border-[var(--color-border)] overflow-hidden bg-[var(--color-bg-surface)]">
            <EventTimeline entries={entries} onClear={clear} />
          </div>
        </ExperimentSection>
      </div>

      <ExperimentSection title="Understanding Previous Value with useRef" icon="🧠">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <InfoBlock title="Why not useState for previous?" icon="❌" variant="danger" items={[
            'Using state would trigger an extra render cycle',
            'useEffect to sync previous state creates a 2-render delay',
            'ref stores the value without triggering re-renders',
            'The pattern reads prev BEFORE updating — happens within the same render',
          ]} />
          <InfoBlock title="How the pattern works" icon="🔍" items={[
            'On each render: ref.current holds previous render\'s value',
            'Read prev = ref.current (previous value)',
            'Update ref.current = value (current value)',
            'Next render: current value has "become" previous value',
          ]} />
          <InfoBlock title="When to use" icon="✅" variant="success" items={[
            'Detecting when a prop or state value changed direction',
            'Comparing before/after for animations',
            'Showing diff indicators in UI',
            'Detecting first render vs subsequent renders',
          ]} />
          <InfoBlock title="Limitations" icon="⚠️" variant="warning" items={[
            'Only captures one render back — not full history',
            'For full history, you need a different pattern',
            'The ref is updated during render — read it before updating',
          ]} />
        </div>
      </ExperimentSection>
    </div>
  );
}
