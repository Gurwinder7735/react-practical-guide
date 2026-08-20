import { useState, useRef, useCallback } from 'react';
import { ExperimentSection, ControlPanel, InfoBlock } from '../../components/experiment/ExperimentPage';
import { Button } from '../../components/ui/Button';
import { CodeBlock } from '../../components/code/CodeBlock';
import { useEventLog } from '../../hooks/useEventLog';
import { EventTimeline } from '../../components/visualization/EventTimeline';

const CODE = `// DOM Integration with useRef
const inputRef = useRef<HTMLInputElement>(null);
const listEndRef = useRef<HTMLDivElement>(null);
const measureRef = useRef<HTMLDivElement>(null);

// Focus programmatically
const handleFocus = () => inputRef.current?.focus();

// Scroll into view
const handleScroll = () => {
  listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
};

// Measure DOM element
const handleMeasure = () => {
  const rect = measureRef.current?.getBoundingClientRect();
  console.log(rect?.width, rect?.height);
};`;

export default function DomIntegrationExperiment() {
  const { entries, addEntry, clear } = useEventLog();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<HTMLDivElement>(null);
  const [measurements, setMeasurements] = useState<DOMRect | null>(null);
  const [focusCount, setFocusCount] = useState(0);
  const [items, setItems] = useState(() => Array.from({ length: 10 }, (_, i) => `Item ${i + 1}`));

  const handleFocus = useCallback(() => {
    inputRef.current?.focus();
    setFocusCount(c => c + 1);
    addEntry('inputRef.current.focus() — imperative DOM API', 'event');
  }, [addEntry]);

  const handleSelect = useCallback(() => {
    inputRef.current?.select();
    addEntry('inputRef.current.select()', 'event');
  }, [addEntry]);

  const handleScrollToBottom = useCallback(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
      addEntry('Scrolled list to bottom imperatively', 'effect');
    }
  }, [addEntry]);

  const handleMeasure = useCallback(() => {
    if (targetRef.current) {
      const rect = targetRef.current.getBoundingClientRect();
      setMeasurements(rect);
      addEntry(`getBoundingClientRect(): ${Math.round(rect.width)}×${Math.round(rect.height)} at (${Math.round(rect.x)}, ${Math.round(rect.y)})`, 'info');
    }
  }, [addEntry]);

  const addItem = useCallback(() => {
    setItems(prev => [...prev, `Item ${prev.length + 1}`]);
    setTimeout(() => {
      if (listRef.current) {
        listRef.current.scrollTop = listRef.current.scrollHeight;
      }
    }, 0);
  }, []);

  const reset = useCallback(() => {
    setItems(Array.from({ length: 10 }, (_, i) => `Item ${i + 1}`));
    setFocusCount(0);
    setMeasurements(null);
    clear();
  }, [clear]);

  return (
    <div className="space-y-6">
      <ExperimentSection title="DOM Operations via Refs" icon="🌐"
        description="React provides refs as escape hatches for imperative DOM operations. These are the recommended patterns.">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Focus / Selection */}
          <div className="space-y-3">
            <div className="text-sm font-semibold text-[var(--color-text-primary)]">Focus & Selection</div>
            <input ref={inputRef} type="text" defaultValue="Click the buttons to interact with this input" className="w-full h-9 px-3 rounded-lg bg-[var(--color-bg-elevated)] border border-[var(--color-border)] text-sm text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/50" />
            <div className="flex gap-2">
              <Button onClick={handleFocus} variant="secondary" size="sm">focus()</Button>
              <Button onClick={handleSelect} variant="secondary" size="sm">select()</Button>
              <span className="text-xs font-mono text-[var(--color-text-muted)] self-center">focused {focusCount}x</span>
            </div>
          </div>

          {/* Scroll */}
          <div className="space-y-3">
            <div className="text-sm font-semibold text-[var(--color-text-primary)]">Scroll Control</div>
            <div ref={listRef} className="h-32 overflow-y-auto rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-elevated)] divide-y divide-[var(--color-border-subtle)]">
              {items.map((item, i) => (
                <div key={i} className="px-3 py-1.5 text-xs font-mono text-[var(--color-text-secondary)]">{item}</div>
              ))}
            </div>
            <div className="flex gap-2">
              <Button onClick={addItem} variant="secondary" size="sm">Add Item</Button>
              <Button onClick={handleScrollToBottom} variant="secondary" size="sm">Scroll to Bottom</Button>
            </div>
          </div>

          {/* Measurement */}
          <div className="space-y-3 lg:col-span-2">
            <div className="text-sm font-semibold text-[var(--color-text-primary)]">DOM Measurement</div>
            <div ref={targetRef} className="p-4 rounded-xl border-2 border-dashed border-[var(--color-accent)]/40 bg-[var(--color-accent-dim)] text-center text-sm text-[var(--color-text-muted)]">
              This element is measured via getBoundingClientRect()
            </div>
            <div className="flex items-center gap-3">
              <Button onClick={handleMeasure} variant="primary" size="sm">Measure Element</Button>
              {measurements && (
                <div className="text-xs font-mono text-[var(--color-accent)]">
                  {Math.round(measurements.width)}×{Math.round(measurements.height)} px at ({Math.round(measurements.x)}, {Math.round(measurements.y)})
                </div>
              )}
            </div>
          </div>
        </div>
        <ControlPanel onReset={reset} className="mt-4" />
      </ExperimentSection>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ExperimentSection title="Code" icon="💻">
          <CodeBlock code={CODE} title="dom-integration.tsx" />
        </ExperimentSection>
        <ExperimentSection title="Event Timeline" icon="⏱">
          <div className="rounded-xl border border-[var(--color-border)] overflow-hidden bg-[var(--color-bg-surface)]">
            <EventTimeline entries={entries} onClear={clear} />
          </div>
        </ExperimentSection>
      </div>

      <ExperimentSection title="Declarative vs Imperative" icon="🧠">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <InfoBlock title="React's declarative model" icon="⚛️" items={[
            'React owns the DOM — you describe what it should look like',
            'You should not directly manipulate React-managed DOM nodes',
            'Refs are escape hatches — not the primary tool',
            'Use declarative patterns first, refs when necessary',
          ]} />
          <InfoBlock title="When refs are appropriate" icon="✅" variant="success" items={[
            'Focus management (after form submission, modal open)',
            'Scroll position control',
            'DOM measurements (getBoundingClientRect)',
            'Integrating imperative third-party libraries',
            'Canvas drawing operations',
          ]} />
          <InfoBlock title="What to avoid" icon="❌" variant="danger" items={[
            'Directly mutating DOM attributes React manages',
            'Changing innerHTML of React-rendered elements',
            'Reading DOM state during render phase',
            'Bypassing React for visual updates',
          ]} />
          <InfoBlock title="SSR / hydration note" icon="⚠️" variant="warning" items={[
            'Refs are null during SSR — guard with ref.current?.method()',
            'DOM measurements in useLayoutEffect can affect hydration',
            'Always use optional chaining: ref.current?.focus()',
          ]} />
        </div>
      </ExperimentSection>
    </div>
  );
}
