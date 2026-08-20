import { useState, useEffect, useRef, useCallback } from 'react';
import { ExperimentSection, ControlPanel, InfoBlock } from '../../components/experiment/ExperimentPage';
import { Button } from '../../components/ui/Button';
import { MetricsPanel } from '../../components/visualization/MetricsPanel';
import { CodeBlock } from '../../components/code/CodeBlock';
import { useEventLog } from '../../hooks/useEventLog';
import { EventTimeline } from '../../components/visualization/EventTimeline';

const CODE = `// Pattern for third-party imperative widget integration
const containerRef = useRef<HTMLDivElement>(null);
const widgetRef = useRef<FakeWidget | null>(null);

useEffect(() => {
  if (!containerRef.current) return;

  // Initialize widget on mount
  widgetRef.current = new FakeWidget(containerRef.current, {
    color: config.color,
    speed: config.speed,
  });

  // Cleanup on unmount — CRITICAL!
  return () => {
    widgetRef.current?.destroy();
    widgetRef.current = null;
  };
}, []); // Only on mount

// Update widget when config changes
useEffect(() => {
  widgetRef.current?.update(config);
}, [config]);`;

// Fake imperative widget
class FakeWidget {
  private container: HTMLElement;
  private interval: ReturnType<typeof setInterval> | null = null;
  private color: string;
  private speed: number;
  private frame = 0;

  constructor(container: HTMLElement, config: { color: string; speed: number }) {
    this.container = container;
    this.color = config.color;
    this.speed = config.speed;
    this.render();
    this.startAnimation();
  }

  render() {
    this.container.innerHTML = `
      <div style="display:flex;align-items:center;gap:8px;padding:12px;font-family:monospace;font-size:12px;color:#888">
        <div style="width:12px;height:12px;border-radius:50%;background:${this.color};animation:pulse 1s infinite"></div>
        FakeWidget running | color: ${this.color} | speed: ${this.speed}x | frame: ${this.frame}
      </div>
    `;
  }

  startAnimation() {
    this.interval = setInterval(() => {
      this.frame++;
      this.render();
    }, 1000 / this.speed);
  }

  update(config: { color: string; speed: number }) {
    this.color = config.color;
    this.speed = config.speed;
    if (this.interval) clearInterval(this.interval);
    this.startAnimation();
  }

  destroy() {
    if (this.interval) clearInterval(this.interval);
    this.container.innerHTML = '<div style="padding:12px;color:#555;font-family:monospace;font-size:12px">Widget destroyed ✓</div>';
  }
}

export default function ThirdPartyIntegrationExperiment() {
  const { entries, addEntry, clear } = useEventLog();
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetRef = useRef<FakeWidget | null>(null);
  const [mounted, setMounted] = useState(false);
  const [config, setConfig] = useState({ color: '#7c6dfa', speed: 2 });
  const [initCount, setInitCount] = useState(0);
  const [destroyCount, setDestroyCount] = useState(0);
  const [updateCount, setUpdateCount] = useState(0);

  useEffect(() => {
    if (!mounted || !containerRef.current) return;
    addEntry('useEffect: initializing FakeWidget', 'effect');
    widgetRef.current = new FakeWidget(containerRef.current, config);
    setInitCount(c => c + 1);

    return () => {
      addEntry('useEffect cleanup: destroying FakeWidget', 'warning');
      widgetRef.current?.destroy();
      widgetRef.current = null;
      setDestroyCount(c => c + 1);
    };
  }, [mounted]);

  useEffect(() => {
    if (!widgetRef.current) return;
    addEntry(`useEffect: updating widget config`, 'effect');
    widgetRef.current.update(config);
    setUpdateCount(c => c + 1);
  }, [config]);

  const reset = useCallback(() => {
    setMounted(false);
    setInitCount(0);
    setDestroyCount(0);
    setUpdateCount(0);
    setConfig({ color: '#7c6dfa', speed: 2 });
    clear();
  }, [clear]);

  return (
    <div className="space-y-6">
      <ExperimentSection title="Imperative Widget Integration" icon="🔧"
        description="A simulated third-party widget (FakeWidget) with its own initialization, update, and destroy lifecycle — integrated via useEffect.">
        <ControlPanel onReset={reset}>
          <Button onClick={() => setMounted(m => !m)} variant={mounted ? 'danger' : 'success'}>
            {mounted ? 'Unmount Widget' : 'Mount Widget'}
          </Button>
          <Button onClick={() => setConfig(c => ({ ...c, color: ['#7c6dfa', '#f87171', '#34d399', '#fbbf24'][Math.floor(Math.random() * 4)] }))} disabled={!mounted} variant="secondary" size="sm">
            Change Color
          </Button>
          <Button onClick={() => setConfig(c => ({ ...c, speed: c.speed === 4 ? 1 : c.speed + 1 }))} disabled={!mounted} variant="secondary" size="sm">
            Speed: {config.speed}x
          </Button>
        </ControlPanel>

        <div className="mt-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)] min-h-16">
          {mounted ? <div ref={containerRef} /> : (
            <div className="p-4 text-sm text-[var(--color-text-muted)] text-center font-mono">Widget not mounted — click "Mount Widget"</div>
          )}
        </div>
      </ExperimentSection>

      <ExperimentSection title="Metrics" icon="📊">
        <MetricsPanel metrics={[
          { label: 'Widget Initializations', value: initCount, highlight: initCount > 0 },
          { label: 'Widget Destroys', value: destroyCount },
          { label: 'Config Updates', value: updateCount },
          { label: 'Status', value: mounted ? 'Running' : 'Unmounted' },
        ]} columns={4} />
      </ExperimentSection>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ExperimentSection title="Code" icon="💻">
          <CodeBlock code={CODE} title="third-party-integration.tsx" />
        </ExperimentSection>
        <ExperimentSection title="Event Timeline" icon="⏱">
          <div className="rounded-xl border border-[var(--color-border)] overflow-hidden bg-[var(--color-bg-surface)]">
            <EventTimeline entries={entries} onClear={clear} />
          </div>
        </ExperimentSection>
      </div>

      <ExperimentSection title="Effect Lifecycle → Widget Lifecycle" icon="🧠">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <InfoBlock title="The pattern" icon="🔧" items={[
            'useEffect setup → widget.initialize(container)',
            'useEffect cleanup → widget.destroy() — CRITICAL',
            'Separate effect for config updates → widget.update(config)',
            'Empty deps [] = only on mount/unmount',
          ]} />
          <InfoBlock title="Why cleanup is critical" icon="⚠️" variant="warning" items={[
            'Without cleanup: widget keeps running after unmount',
            'Memory leak: interval/timer never cleared',
            'StrictMode: mounts → unmounts → remounts — cleanup reveals bugs',
            'React\'s philosophy: every effect should have a corresponding cleanup',
          ]} />
          <InfoBlock title="Why useEffect for this" icon="✅" variant="success" items={[
            'useEffect is React\'s API for syncing with external systems',
            'External systems include: DOM libraries, WebSockets, timers, subscriptions',
            'The setup + cleanup pattern mirrors subscribe/unsubscribe',
            'React guarantees cleanup runs before every re-run and on unmount',
          ]} />
          <InfoBlock title="Common mistakes" icon="❌" variant="danger" items={[
            'Initializing widget in the component body — runs on every render',
            'Not returning a cleanup function — widget leaks',
            'Re-initializing instead of updating when config changes',
            'Initializing in render instead of effect',
          ]} />
        </div>
      </ExperimentSection>
    </div>
  );
}
