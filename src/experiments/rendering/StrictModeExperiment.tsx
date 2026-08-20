import { useState, useEffect, useRef, useCallback } from 'react';
import { ExperimentSection, ControlPanel, InfoBlock } from '../../components/experiment/ExperimentPage';
import { Button } from '../../components/ui/Button';
import { MetricsPanel } from '../../components/visualization/MetricsPanel';
import { EventTimeline } from '../../components/visualization/EventTimeline';
import { CodeBlock } from '../../components/code/CodeBlock';
import { useEventLog } from '../../hooks/useEventLog';

const STRICT_MODE_CODE = `// StrictMode double-invokes effects in development
// to help detect missing cleanup

useEffect(() => {
  const subscription = subscribe(); // mount

  return () => {
    subscription.unsubscribe(); // cleanup (must be idempotent)
  };
}, []);

// In development with StrictMode:
// 1. Mount → effect runs → subscribe()
// 2. Unmount → cleanup runs → unsubscribe()
// 3. Remount → effect runs → subscribe() again
// This verifies cleanup works correctly`;

export default function StrictModeExperiment() {
  const { entries, addEntry, clear } = useEventLog();
  const [mountCount, setMountCount] = useState(0);
  const [cleanupCount, setCleanupCount] = useState(0);
  const [isStrict] = useState(true);
  const effectRef = useRef(0);
  const cleanupRef = useRef(0);

  const reset = useCallback(() => {
    setMountCount(0);
    setCleanupCount(0);
    effectRef.current = 0;
    cleanupRef.current = 0;
    clear();
  }, [clear]);

  return (
    <div className="space-y-6">
      <ExperimentSection title="StrictMode Effect Timeline" icon="🧪"
        description="StrictMode intentionally mounts, unmounts, and remounts components in development to surface cleanup bugs.">
        <div className="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)]">
          <EffectLifecycleDemo addEntry={addEntry} isStrict={isStrict} />
        </div>
        <ControlPanel onReset={reset}>
          <div className="text-xs text-[var(--color-text-muted)] font-mono">
            StrictMode double-invokes: mount → cleanup → mount. This only happens in development.
          </div>
        </ControlPanel>
      </ExperimentSection>

      <ExperimentSection title="Metrics" icon="📊">
        <MetricsPanel metrics={[
          { label: 'Mount events', value: mountCount },
          { label: 'Cleanup events', value: cleanupCount },
          { label: 'In development', value: 'Yes', highlight: true },
          { label: 'In production', value: 'No' },
        ]} columns={4} />
      </ExperimentSection>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ExperimentSection title="Event Timeline" icon="⏱">
          <div className="rounded-xl border border-[var(--color-border)] overflow-hidden bg-[var(--color-bg-surface)]">
            <EventTimeline entries={entries} onClear={clear} />
          </div>
        </ExperimentSection>
        <ExperimentSection title="Code" icon="💻">
          <CodeBlock code={STRICT_MODE_CODE} title="strict-mode.tsx" />
        </ExperimentSection>
      </div>

      <ExperimentSection title="Understanding StrictMode" icon="🧠">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <InfoBlock title="What StrictMode does" icon="🔍" items={[
            'Double-invokes render functions to detect side effects',
            'Double-invokes effects (mount → cleanup → mount) to detect cleanup issues',
            'Warns about deprecated APIs',
            'Detects unexpected state mutations',
            'Zero runtime cost in production',
          ]} />
          <InfoBlock title="Why effects run twice" icon="💡" items={[
            'Simulates concurrent mode behavior (mount, unmount, remount)',
            'Ensures cleanup is correctly implemented',
            'If your effect breaks on remount, your cleanup is incomplete',
            'Fix: always return a proper cleanup function from useEffect',
          ]} />
          <InfoBlock title="This is intentional" icon="✅" variant="success" items={[
            'StrictMode reveals real problems in your effects',
            'If double-invoke causes a bug, your code has a bug',
            'The solution is NEVER to remove StrictMode — fix the effect',
            'Proper cleanup makes components resilient to concurrent mode',
          ]} />
          <InfoBlock title="Common mistakes" icon="⚠️" variant="warning" items={[
            'Disabling StrictMode to stop effects from "running twice"',
            'Effects that initialize without cleanup (resource leak)',
            'Subscriptions that stack up on remount',
            'Non-idempotent initializations that break on second run',
          ]} />
        </div>
      </ExperimentSection>
    </div>
  );
}

function EffectLifecycleDemo({ addEntry, isStrict: _isStrict }: {
  addEntry: (label: string, type: 'event' | 'state' | 'render' | 'commit' | 'effect' | 'info' | 'warning') => void;
  isStrict: boolean;
}) {
  const [mounted, setMounted] = useState(false);
  const mountCountRef = useRef(0);
  const cleanupCountRef = useRef(0);
  const [counts, setCounts] = useState({ mount: 0, cleanup: 0 });

  useEffect(() => {
    if (!mounted) return;
    mountCountRef.current++;
    setCounts(c => ({ ...c, mount: mountCountRef.current }));
    addEntry(`useEffect setup ran (mount #${mountCountRef.current})`, 'effect');

    return () => {
      cleanupCountRef.current++;
      setCounts(c => ({ ...c, cleanup: cleanupCountRef.current }));
      addEntry(`useEffect cleanup ran (cleanup #${cleanupCountRef.current})`, 'warning');
    };
  }, [mounted, addEntry]);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <Button onClick={() => { setMounted(true); addEntry('Component mounted', 'render'); }} disabled={mounted} variant="success" size="sm">Mount Component</Button>
        <Button onClick={() => { setMounted(false); addEntry('Component unmounted', 'render'); }} disabled={!mounted} variant="danger" size="sm">Unmount Component</Button>
      </div>
      {mounted && (
        <div className="p-3 rounded-lg border border-emerald-500/25 bg-emerald-500/5 text-sm text-emerald-400 font-mono">
          ✓ Component is mounted
          <div className="text-xs text-[var(--color-text-muted)] mt-1">
            In StrictMode dev: effect ran {counts.mount} times, cleanup ran {counts.cleanup} times
          </div>
        </div>
      )}
      <div className="grid grid-cols-2 gap-2 text-xs font-mono">
        <div className="p-2 rounded-lg bg-[var(--color-bg-elevated)] border border-[var(--color-border)]">
          <div className="text-[var(--color-text-muted)]">Effect mounts</div>
          <div className="text-2xl font-bold text-emerald-400">{counts.mount}</div>
        </div>
        <div className="p-2 rounded-lg bg-[var(--color-bg-elevated)] border border-[var(--color-border)]">
          <div className="text-[var(--color-text-muted)]">Cleanups</div>
          <div className="text-2xl font-bold text-amber-400">{counts.cleanup}</div>
        </div>
      </div>
    </div>
  );
}
