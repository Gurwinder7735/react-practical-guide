import { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { ExperimentSection, ControlPanel, BeforeAfterPanel, InfoBlock } from '../../components/experiment/ExperimentPage';
import { Button } from '../../components/ui/Button';

import { MetricsPanel } from '../../components/visualization/MetricsPanel';
import { EventTimeline } from '../../components/visualization/EventTimeline';
import { LifecycleVisualizer } from '../../components/visualization/LifecycleVisualizer';
import { CodeBlock } from '../../components/code/CodeBlock';
import { useEventLog } from '../../hooks/useEventLog';
import { useRenderCount } from '../../hooks/useRenderCount';
import type { LifecyclePhase } from '../../types';

// ── Tooltip Demo ──────────────────────────────────────────────────────────────

interface TooltipTarget {
  text: string;
  description: string;
}

const TARGETS: TooltipTarget[] = [
  { text: 'Hover me (top)', description: 'Shows tooltip below if room, above if not' },
  { text: 'Another target', description: 'Watch the tooltip position change' },
];



const USE_LAYOUT_EFFECT_CODE = `// ✅ useLayoutEffect — no flicker
function TooltipWithLayoutEffect({ target, tooltip }) {
  const tooltipRef = useRef(null);
  const [position, setPosition] = useState({ top: 0, left: 0 });

  useLayoutEffect(() => {
    // Runs BEFORE browser paints
    // DOM is available, but user has not seen it yet
    const rect = tooltipRef.current.getBoundingClientRect();
    setPosition(computePosition(rect)); // corrects position before paint
  }, [target]);

  return <div ref={tooltipRef} style={position}>{tooltip}</div>;
}`;

// ── Actual Tooltip implementation ────────────────────────────────────────────

function UseEffectTooltip({ onFlicker }: { onFlicker: () => void }) {
  const [visible, setVisible] = useState(false);
  const [targetIndex, setTargetIndex] = useState(0);
  const [top, setTop] = useState(0);
  const [flickerDetected, setFlickerDetected] = useState(false);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const flickerCount = useRef(0);

  // Intentional artificial delay to make the flicker observable
  useEffect(() => {
    if (!visible || !tooltipRef.current || !containerRef.current) return;

    // Simulate the "wrong initial position" by briefly setting top=0 then correcting
    const initial = top;
    setTop(0); // wrong position first
    
    const frame = requestAnimationFrame(() => {
      if (!tooltipRef.current || !containerRef.current) return;
      const containerRect = containerRef.current.getBoundingClientRect();
      const tooltipRect = tooltipRef.current.getBoundingClientRect();
      const corrected = containerRect.height / 2 - tooltipRect.height / 2 + 20;
      setTop(corrected);
      if (Math.abs(corrected - initial) > 2) {
        flickerCount.current += 1;
        setFlickerDetected(true);
        onFlicker();
        setTimeout(() => setFlickerDetected(false), 800);
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [visible, targetIndex, onFlicker, top]);

  return (
    <div className="space-y-3">
      <div className="text-xs text-[var(--color-text-muted)] mb-2">Hook: <span className="font-mono text-amber-400">useEffect</span></div>
      <div ref={containerRef} className="relative h-32 flex flex-col items-center justify-center gap-2 rounded-lg border border-red-500/20 bg-[var(--color-bg-base)]">
        {TARGETS.map((target, i) => (
          <button
            key={i}
            onMouseEnter={() => { setTargetIndex(i); setVisible(true); }}
            onMouseLeave={() => setVisible(false)}
            className="px-3 py-1.5 rounded-lg bg-white/8 border border-white/12 text-sm text-[var(--color-text-primary)] hover:bg-white/12 transition-colors"
          >
            {target.text}
          </button>
        ))}
        {visible && (
          <div
            ref={tooltipRef}
            className="absolute left-2 right-2 px-2 py-1 rounded-lg bg-[var(--color-bg-elevated)] border border-amber-500/30 text-xs text-amber-300 transition-all duration-100 pointer-events-none z-10"
            style={{ top }}
          >
            {TARGETS[targetIndex].description}
          </div>
        )}
      </div>
      {flickerDetected && (
        <div className="text-xs text-center font-mono px-2 py-1.5 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20 animate-pulse">
          ⚡ Flicker detected! Paint → correct → repaint
        </div>
      )}
      <div className="text-xs font-mono text-[var(--color-text-muted)]">
        Flicker events: <span className="text-red-400 font-bold">{flickerCount.current}</span>
      </div>
    </div>
  );
}

function UseLayoutEffectTooltip() {
  const [visible, setVisible] = useState(false);
  const [targetIndex, setTargetIndex] = useState(0);
  const [top, setTop] = useState(0);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const correctionCount = useRef(0);

  // useLayoutEffect runs before paint — no flicker
  useLayoutEffect(() => {
    if (!visible || !tooltipRef.current || !containerRef.current) return;
    const containerRect = containerRef.current.getBoundingClientRect();
    const tooltipRect = tooltipRef.current.getBoundingClientRect();
    const corrected = containerRect.height / 2 - tooltipRect.height / 2 + 20;
    setTop(corrected);
    correctionCount.current += 1;
  }, [visible, targetIndex]);

  return (
    <div className="space-y-3">
      <div className="text-xs text-[var(--color-text-muted)] mb-2">Hook: <span className="font-mono text-emerald-400">useLayoutEffect</span></div>
      <div ref={containerRef} className="relative h-32 flex flex-col items-center justify-center gap-2 rounded-lg border border-emerald-500/20 bg-[var(--color-bg-base)]">
        {TARGETS.map((target, i) => (
          <button
            key={i}
            onMouseEnter={() => { setTargetIndex(i); setVisible(true); }}
            onMouseLeave={() => setVisible(false)}
            className="px-3 py-1.5 rounded-lg bg-white/8 border border-white/12 text-sm text-[var(--color-text-primary)] hover:bg-white/12 transition-colors"
          >
            {target.text}
          </button>
        ))}
        {visible && (
          <div
            ref={tooltipRef}
            className="absolute left-2 right-2 px-2 py-1 rounded-lg bg-[var(--color-bg-elevated)] border border-emerald-500/30 text-xs text-emerald-300 pointer-events-none z-10"
            style={{ top }}
          >
            {TARGETS[targetIndex].description}
          </div>
        )}
      </div>
      <div className="text-xs font-mono px-2 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-center">
        ✓ No flicker — position corrected before paint
      </div>
      <div className="text-xs font-mono text-[var(--color-text-muted)]">
        Layout corrections: <span className="text-emerald-400 font-bold">{correctionCount.current}</span>
      </div>
    </div>
  );
}

// ── Main Experiment ───────────────────────────────────────────────────────────

export default function UseLayoutEffectExperiment() {
  const renderCount = useRenderCount();
  const { entries, addEntry, clear } = useEventLog();
  const [activePhase, setActivePhase] = useState<LifecyclePhase>('idle');
  const [effectCount, setEffectCount] = useState(0);
  const [layoutEffectCount, setLayoutEffectCount] = useState(0);
  const [flickerCount, setFlickerCount] = useState(0);

  // Demonstrate execution order with a simple counter
  const [trigger, setTrigger] = useState(0);

  const handleFlicker = useCallback(() => {
    setFlickerCount(c => c + 1);
    addEntry('⚡ useEffect flicker detected!', 'warning');
  }, [addEntry]);

  const handleTrigger = useCallback(() => {
    addEntry('setState → triggering render', 'state');
    setActivePhase('render');
    setTrigger(t => t + 1);
    setTimeout(() => {
      addEntry('useLayoutEffect fired (before paint)', 'effect');
      setLayoutEffectCount(c => c + 1);
      setActivePhase('layout-effect');
      setTimeout(() => {
        addEntry('Browser paint', 'info');
        setActivePhase('paint');
        setTimeout(() => {
          addEntry('useEffect fired (after paint)', 'effect');
          setEffectCount(c => c + 1);
          setActivePhase('passive-effect');
        }, 30);
      }, 20);
    }, 10);
  }, [addEntry]);

  const reset = useCallback(() => {
    setTrigger(0);
    setEffectCount(0);
    setLayoutEffectCount(0);
    setFlickerCount(0);
    setActivePhase('idle');
    clear();
  }, [clear]);

  return (
    <div className="space-y-6">

      {/* ── TOOLTIP DEMO ── */}
      <ExperimentSection
        title="Tooltip Positioning Demo"
        icon="🧪"
        description="Hover over the buttons in each panel. Watch for the difference in positioning behavior."
      >
        <BeforeAfterPanel
          beforeLabel="useEffect (after paint)"
          afterLabel="useLayoutEffect (before paint)"
          beforeContent={<UseEffectTooltip onFlicker={handleFlicker} />}
          afterContent={<UseLayoutEffectTooltip />}
        />
      </ExperimentSection>

      {/* ── EXECUTION ORDER DEMO ── */}
      <ExperimentSection
        title="Execution Order Visualizer"
        icon="⏱"
        description="Click the trigger button to observe when each hook fires relative to browser paint."
      >
        <ControlPanel onReset={reset}>
          <Button onClick={handleTrigger} variant="primary" size="md">Trigger Render</Button>
          <div className="text-xs font-mono text-[var(--color-text-muted)]">trigger: {trigger}</div>
        </ControlPanel>

        <div className="mt-3 grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-xl border border-[var(--color-border)] overflow-hidden bg-[var(--color-bg-surface)]">
            <div className="px-3 py-2 border-b border-[var(--color-border)] text-xs font-mono text-[var(--color-text-muted)]">
              EXECUTION ORDER (approximate, illustrative)
            </div>
            <div className="p-4 space-y-2">
              {[
                { label: 'Render phase', color: 'text-purple-400', icon: '🔄' },
                { label: 'Commit phase (DOM updates)', color: 'text-[var(--color-accent)]', icon: '📝' },
                { label: 'useLayoutEffect fires ← blocks paint', color: 'text-amber-400', icon: '⚡' },
                { label: 'Browser paint', color: 'text-emerald-400', icon: '🎨' },
                { label: 'useEffect fires (async)', color: 'text-cyan-400', icon: '🔁' },
              ].map((step, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-lg">{step.icon}</span>
                  <span className={`text-sm font-mono ${step.color}`}>{step.label}</span>
                </div>
              ))}
            </div>
          </div>
          <EventTimeline entries={entries} onClear={clear} />
        </div>
      </ExperimentSection>

      {/* ── METRICS ── */}
      <ExperimentSection title="Metrics" icon="📊">
        <MetricsPanel
          metrics={[
            { label: 'Renders', value: renderCount.current },
            { label: 'useEffect calls', value: effectCount },
            { label: 'useLayoutEffect calls', value: layoutEffectCount },
            { label: 'Flicker events', value: flickerCount, highlight: flickerCount > 0 },
          ]}
          columns={4}
        />
      </ExperimentSection>

      {/* ── LIFECYCLE ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ExperimentSection title="React Lifecycle" icon="🔄">
          <LifecycleVisualizer activePhase={activePhase} />
        </ExperimentSection>

        <ExperimentSection title="Code" icon="💻">
          <CodeBlock code={USE_LAYOUT_EFFECT_CODE} title="useLayoutEffect.tsx" />
        </ExperimentSection>
      </div>

      {/* ── WHY / WHEN / NOT ── */}
      <ExperimentSection title="Understanding useLayoutEffect" icon="🧠">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <InfoBlock
            title="The critical difference"
            icon="🎯"
            items={[
              'useEffect fires asynchronously AFTER the browser has painted',
              'useLayoutEffect fires synchronously AFTER commit, BEFORE paint',
              'useLayoutEffect blocks the browser from painting until it finishes',
              'This prevents the "render → paint → measure → re-render → repaint" flicker',
            ]}
          />
          <InfoBlock
            title="When to use useLayoutEffect"
            icon="✅"
            variant="success"
            items={[
              'Reading DOM measurements that affect rendering (getBoundingClientRect)',
              'Positioning tooltips, popovers, dropdowns based on DOM dimensions',
              'Scroll position restoration before user sees the page',
              'Synchronizing with imperative animations that affect layout',
            ]}
          />
          <InfoBlock
            title="When NOT to use useLayoutEffect"
            icon="❌"
            variant="danger"
            items={[
              'Data fetching — this blocks paint unnecessarily',
              'Subscriptions, timers, event listeners — use useEffect',
              'Operations that do not need DOM measurements — use useEffect',
              'Server-side rendering — useLayoutEffect is a no-op on server, useEffect is not called at all on server',
            ]}
          />
          <InfoBlock
            title="Common mistakes"
            icon="⚠️"
            variant="warning"
            items={[
              'Defaulting to useLayoutEffect for all hooks',
              'Using useLayoutEffect for expensive work (blocks paint for too long)',
              'Expecting SSR-safe behavior — use useEffect for SSR or guard with typeof window check',
            ]}
          />
        </div>
      </ExperimentSection>

    </div>
  );
}
