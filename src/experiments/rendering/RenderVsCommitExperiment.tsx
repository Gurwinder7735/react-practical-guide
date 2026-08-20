import { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { ExperimentSection, ControlPanel, InfoBlock } from '../../components/experiment/ExperimentPage';
import { Button } from '../../components/ui/Button';
import { MetricsPanel } from '../../components/visualization/MetricsPanel';
import { EventTimeline } from '../../components/visualization/EventTimeline';
import { LifecycleVisualizer } from '../../components/visualization/LifecycleVisualizer';
import { CodeBlock } from '../../components/code/CodeBlock';
import { useEventLog } from '../../hooks/useEventLog';
import { useRenderCount } from '../../hooks/useRenderCount';
import type { LifecyclePhase } from '../../types';

const DEMO_CODE = `// Render phase: React calls your component
function MyComponent({ value }: { value: number }) {
  renderCount.current++; // runs in render phase

  // ❌ Side effects in render are WRONG
  // document.title = value; // DON'T DO THIS

  return <div>{value}</div>; // pure calculation
}

// Commit phase: React updates the DOM
// useLayoutEffect fires here (before paint)
useLayoutEffect(() => {
  commitCount.current++;
  // DOM is ready, paint hasn't happened
}, [value]);

// After paint: passive effects
useEffect(() => {
  effectCount.current++;
  // DOM is updated AND painted
}, [value]);`;



export default function RenderVsCommitExperiment() {
  const renderCount = useRenderCount();
  const { entries, addEntry, clear } = useEventLog();
  const [activePhase, setActivePhase] = useState<LifecyclePhase>('idle');

  const [value, setValue] = useState(0);
  const layoutEffectCountRef = useRef(0);
  const effectCountRef = useRef(0);
  const domMutationCountRef = useRef(0);
  const [displayCounts, setDisplayCounts] = useState({ layout: 0, effect: 0, dom: 0 });

  const boxRef = useRef<HTMLDivElement>(null);

  // Track layout effects
  useLayoutEffect(() => {
    if (value === 0) return;
    layoutEffectCountRef.current++;
    domMutationCountRef.current++;
    setActivePhase('layout-effect');
    addEntry(`useLayoutEffect fired (before paint) — value: ${value}`, 'effect');
    // This runs before paint, so we can safely read/write DOM
    if (boxRef.current) {
      boxRef.current.style.transform = `scale(1.05)`;
    }
  }, [value, addEntry]);

  // Track passive effects
  useEffect(() => {
    if (value === 0) return;
    effectCountRef.current++;
    setDisplayCounts({
      layout: layoutEffectCountRef.current,
      effect: effectCountRef.current,
      dom: domMutationCountRef.current,
    });
    setActivePhase('passive-effect');
    addEntry(`useEffect fired (after paint) — value: ${value}`, 'effect');
    // Reset the scale
    if (boxRef.current) {
      boxRef.current.style.transform = `scale(1)`;
    }
  }, [value, addEntry]);

  const trigger = useCallback(() => {
    addEntry('setState → triggering render phase', 'state');
    setActivePhase('render');
    setValue(v => {
      const next = v + 1;
      addEntry(`Render phase: component function called (render #${renderCount.current + 1})`, 'render');
      return next;
    });
    // Commit phase happens synchronously after render
    setTimeout(() => {
      addEntry('Commit phase: React mutated DOM', 'commit');
      setActivePhase('commit');
    }, 0);
  }, [addEntry, renderCount]);

  const triggerMultiple = useCallback(() => {
    addEntry('3 state updates → BATCHED into 1 render', 'state');
    setActivePhase('render');
    setValue(v => v + 1);
    setValue(v => v + 1);
    setValue(v => v + 1);
    addEntry('React batches all 3 → single render phase', 'render');
  }, [addEntry]);

  const reset = useCallback(() => {
    setValue(0);
    layoutEffectCountRef.current = 0;
    effectCountRef.current = 0;
    domMutationCountRef.current = 0;
    setDisplayCounts({ layout: 0, effect: 0, dom: 0 });
    setActivePhase('idle');
    clear();
  }, [clear]);

  return (
    <div className="space-y-6">

      {/* ── VISUAL PIPELINE ── */}
      <ExperimentSection
        title="The Render → Commit Pipeline"
        icon="🔄"
        description="Click buttons to trigger state updates and watch the phases light up."
      >
        <ControlPanel onReset={reset}>
          <Button onClick={trigger} variant="primary">Trigger 1 Update</Button>
          <Button onClick={triggerMultiple} variant="secondary">Trigger 3 Updates (Batched)</Button>
          <div className="text-xs font-mono text-[var(--color-text-muted)]">value: {value}</div>
        </ControlPanel>

        {/* Animated box showing current state */}
        <div className="mt-4 flex items-center justify-center">
          <div
            ref={boxRef}
            className="w-24 h-24 rounded-2xl bg-[var(--color-accent-dim)] border-2 border-[var(--color-accent)]/50 flex flex-col items-center justify-center transition-transform duration-150"
          >
            <div className="text-3xl font-bold font-mono text-[var(--color-accent)]">{value}</div>
            <div className="text-[10px] text-[var(--color-text-muted)]">DOM value</div>
          </div>
        </div>
      </ExperimentSection>

      {/* ── PHASE COMPARISON ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Render phase */}
        <div className={`p-4 rounded-xl border transition-all duration-300 ${
          activePhase === 'render'
            ? 'border-purple-500/50 bg-purple-500/10'
            : 'border-[var(--color-border)] bg-[var(--color-bg-elevated)]'
        }`}>
          <div className="flex items-center gap-2 mb-3">
            <span className={`w-2.5 h-2.5 rounded-full ${activePhase === 'render' ? 'bg-purple-400 animate-pulse' : 'bg-white/20'}`} />
            <span className="font-semibold text-sm text-purple-400">Render Phase</span>
          </div>
          <ul className="text-xs text-[var(--color-text-secondary)] space-y-1.5">
            <li>• React calls your component function</li>
            <li>• Pure calculation — no DOM access</li>
            <li>• Can be interrupted in concurrent mode</li>
            <li>• May run multiple times before commit</li>
            <li>• StrictMode runs this TWICE in dev</li>
          </ul>
          <div className="mt-3 text-xs font-mono px-2 py-1 rounded bg-purple-500/10 text-purple-400">
            Renders: {renderCount.current}
          </div>
        </div>

        {/* Commit phase */}
        <div className={`p-4 rounded-xl border transition-all duration-300 ${
          activePhase === 'commit' || activePhase === 'layout-effect'
            ? 'border-[var(--color-accent)]/50 bg-[var(--color-accent-dim)]'
            : 'border-[var(--color-border)] bg-[var(--color-bg-elevated)]'
        }`}>
          <div className="flex items-center gap-2 mb-3">
            <span className={`w-2.5 h-2.5 rounded-full ${
              activePhase === 'commit' || activePhase === 'layout-effect'
                ? 'bg-[var(--color-accent)] animate-pulse'
                : 'bg-white/20'
            }`} />
            <span className="font-semibold text-sm text-[var(--color-accent)]">Commit Phase</span>
          </div>
          <ul className="text-xs text-[var(--color-text-secondary)] space-y-1.5">
            <li>• React applies DOM mutations</li>
            <li>• Always synchronous</li>
            <li>• Cannot be interrupted</li>
            <li>• useLayoutEffect fires here</li>
            <li>• One commit per batched update group</li>
          </ul>
          <div className="mt-3 text-xs font-mono px-2 py-1 rounded bg-[var(--color-accent-dim)] text-[var(--color-accent)]">
            DOM mutations: {displayCounts.dom}
          </div>
        </div>

        {/* After paint */}
        <div className={`p-4 rounded-xl border transition-all duration-300 ${
          activePhase === 'passive-effect' || activePhase === 'paint'
            ? 'border-emerald-500/50 bg-emerald-500/10'
            : 'border-[var(--color-border)] bg-[var(--color-bg-elevated)]'
        }`}>
          <div className="flex items-center gap-2 mb-3">
            <span className={`w-2.5 h-2.5 rounded-full ${
              activePhase === 'passive-effect' || activePhase === 'paint'
                ? 'bg-emerald-400 animate-pulse'
                : 'bg-white/20'
            }`} />
            <span className="font-semibold text-sm text-emerald-400">After Paint</span>
          </div>
          <ul className="text-xs text-[var(--color-text-secondary)] space-y-1.5">
            <li>• Browser has painted the frame</li>
            <li>• User can see the update</li>
            <li>• useEffect fires asynchronously</li>
            <li>• Safe to start async operations</li>
            <li>• Multiple effects may batch</li>
          </ul>
          <div className="mt-3 text-xs font-mono px-2 py-1 rounded bg-emerald-500/10 text-emerald-400">
            useEffect calls: {displayCounts.effect}
          </div>
        </div>
      </div>

      {/* ── LIFECYCLE + TIMELINE ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ExperimentSection title="Lifecycle Position" icon="🔄">
          <LifecycleVisualizer activePhase={activePhase} />
        </ExperimentSection>
        <ExperimentSection title="Event Timeline" icon="⏱">
          <div className="rounded-xl border border-[var(--color-border)] overflow-hidden bg-[var(--color-bg-surface)]">
            <EventTimeline entries={entries} onClear={clear} maxHeight="260px" />
          </div>
        </ExperimentSection>
      </div>

      {/* ── METRICS ── */}
      <ExperimentSection title="Metrics" icon="📊">
        <MetricsPanel
          metrics={[
            { label: 'Render Phase calls', value: renderCount.current, highlight: true },
            { label: 'DOM mutations', value: displayCounts.dom },
            { label: 'useLayoutEffect calls', value: displayCounts.layout },
            { label: 'useEffect calls', value: displayCounts.effect },
          ]}
          columns={4}
        />
      </ExperimentSection>

      {/* ── CODE ── */}
      <ExperimentSection title="Code" icon="💻">
        <CodeBlock code={DEMO_CODE} title="render-vs-commit.tsx" />
      </ExperimentSection>

      {/* ── WHY ── */}
      <ExperimentSection title="Why This Matters" icon="🧠">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <InfoBlock
            title="Render phase is pure"
            icon="🔄"
            items={[
              'React may call your component multiple times before committing',
              'Concurrent mode can pause, cancel, and restart renders',
              'Side effects in render break purity and cause bugs',
              'StrictMode double-invokes render to detect impurity',
            ]}
          />
          <InfoBlock
            title="Commit phase is final"
            icon="📝"
            items={[
              'Once React commits, the DOM is updated',
              'Commit is always synchronous — cannot be interrupted',
              'useLayoutEffect fires after commit, before paint',
              'One commit happens per batched update group',
            ]}
          />
          <InfoBlock
            title="Why they are separate"
            icon="💡"
            items={[
              'Separation enables concurrent features (interruption, prioritization)',
              'Multiple renders can be discarded if a higher-priority update arrives',
              'Only the committed state is visible to the user',
              'This is why you should never observe state in render for side effects',
            ]}
          />
          <InfoBlock
            title="Common mistakes"
            icon="⚠️"
            variant="warning"
            items={[
              'Mutating DOM in render (runs multiple times in concurrent mode)',
              'Logging or analytics in render (logs too many times)',
              'Thinking rendering = DOM update (it does not)',
              'Expecting effects to run at the same time as render',
            ]}
          />
        </div>
      </ExperimentSection>

    </div>
  );
}
