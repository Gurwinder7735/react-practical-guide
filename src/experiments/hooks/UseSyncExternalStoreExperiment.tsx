import { useState, useSyncExternalStore, useCallback } from 'react';
import { ExperimentSection, InfoBlock } from '../../components/experiment/ExperimentPage';
import { Button } from '../../components/ui/Button';
import { MetricsPanel } from '../../components/visualization/MetricsPanel';
import { CodeBlock } from '../../components/code/CodeBlock';
import { EventTimeline } from '../../components/visualization/EventTimeline';
import { useEventLog } from '../../hooks/useEventLog';

// ── Tiny external store ────────────────────────────────────────────────────────

interface StoreState { count: number; theme: string; message: string; }

function createStore(initial: StoreState) {
  let state = { ...initial };
  const listeners = new Set<() => void>();

  return {
    getState: () => state,
    setState: (updater: Partial<StoreState> | ((s: StoreState) => Partial<StoreState>)) => {
      const patch = typeof updater === 'function' ? updater(state) : updater;
      state = { ...state, ...patch };
      listeners.forEach(fn => fn());
    },
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

const store = createStore({ count: 0, theme: 'dark', message: 'Hello from store!' });

// ── Subscriber components ─────────────────────────────────────────────────────

function CountDisplay({ onRender }: { onRender: () => void }) {
  const count = useSyncExternalStore(store.subscribe, () => store.getState().count);
  onRender();
  return (
    <div className="p-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-elevated)] text-center">
      <div className="text-xs text-[var(--color-text-muted)]">CountDisplay</div>
      <div className="text-3xl font-bold font-mono text-[var(--color-accent)]">{count}</div>
      <div className="text-xs text-emerald-400">subscribed to count</div>
    </div>
  );
}

function MessageDisplay({ onRender }: { onRender: () => void }) {
  const message = useSyncExternalStore(store.subscribe, () => store.getState().message);
  onRender();
  return (
    <div className="p-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-elevated)] text-center">
      <div className="text-xs text-[var(--color-text-muted)]">MessageDisplay</div>
      <div className="text-sm font-mono text-purple-400 font-bold">{message}</div>
      <div className="text-xs text-emerald-400">subscribed to message</div>
    </div>
  );
}

const CODE = `// Create an external store
const store = createStore({ count: 0, message: '' });

// Subscribe with useSyncExternalStore
function Counter() {
  const count = useSyncExternalStore(
    store.subscribe,   // subscribe fn — call listener on change
    store.getState,    // getSnapshot — current state
    store.getState,    // getServerSnapshot — for SSR
  );
  return <div>{count}</div>;
}

// All components subscribing to the store
// stay in sync even in concurrent rendering`;

export default function UseSyncExternalStoreExperiment() {
  const { entries, addEntry, clear } = useEventLog();
  const [renderCounts, setRenderCounts] = useState({ count: 0, message: 0 });

  const incrementCount = useCallback(() => {
    store.setState(s => ({ count: s.count + 1 }));
    addEntry('store.setState({ count: count + 1 })', 'state');
  }, [addEntry]);

  const changeMessage = useCallback(() => {
    store.setState({ message: `Updated at ${new Date().toLocaleTimeString()}` });
    addEntry('store.setState({ message: ... })', 'state');
  }, [addEntry]);

  const resetStore = useCallback(() => {
    store.setState({ count: 0, message: 'Hello from store!' });
    setRenderCounts({ count: 0, message: 0 });
    clear();
    addEntry('Store reset', 'info');
  }, [addEntry, clear]);

  const trackCountRender = useCallback(() => {
    setRenderCounts(r => ({ ...r, count: r.count + 1 }));
    addEntry('CountDisplay re-rendered', 'render');
  }, [addEntry]);

  const trackMessageRender = useCallback(() => {
    setRenderCounts(r => ({ ...r, message: r.message + 1 }));
    addEntry('MessageDisplay re-rendered', 'render');
  }, [addEntry]);

  return (
    <div className="space-y-6">
      <div className="p-4 rounded-xl border border-[var(--color-accent)]/25 bg-[var(--color-accent-dim)]">
        <div className="text-sm font-semibold text-[var(--color-accent)] mb-1">External Store Subscription</div>
        <p className="text-sm text-[var(--color-text-secondary)]">
          This experiment uses a custom external store (not useState or useContext).
          useSyncExternalStore is the correct way to subscribe in concurrent React — preventing tearing.
        </p>
      </div>

      <ExperimentSection title="External Store Demo" icon="🧪"
        description="Update different parts of the store and observe which components re-render.">
        <div className="flex flex-wrap gap-2 mb-4">
          <Button onClick={incrementCount} variant="primary">Update Count</Button>
          <Button onClick={changeMessage} variant="secondary">Update Message</Button>
          <Button onClick={resetStore} variant="ghost">Reset Store</Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <CountDisplay onRender={trackCountRender} />
          <MessageDisplay onRender={trackMessageRender} />
        </div>

        <div className="mt-3 p-3 rounded-xl border border-amber-500/20 bg-amber-500/5 text-xs text-amber-400 font-mono">
          ⚡ Note: All subscribed components re-render on any store change (even if their slice did not change).
          More granular subscriptions can be done with selector functions.
        </div>
      </ExperimentSection>

      <ExperimentSection title="Metrics" icon="📊">
        <MetricsPanel metrics={[
          { label: 'Store Count', value: 0, highlight: true },
          { label: 'CountDisplay renders', value: renderCounts.count },
          { label: 'MessageDisplay renders', value: renderCounts.message },
          { label: 'Subscribers', value: 2 },
        ]} columns={4} />
      </ExperimentSection>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ExperimentSection title="Code" icon="💻">
          <CodeBlock code={CODE} title="use-sync-external-store.tsx" />
        </ExperimentSection>
        <ExperimentSection title="Event Timeline" icon="⏱">
          <div className="rounded-xl border border-[var(--color-border)] overflow-hidden bg-[var(--color-bg-surface)]">
            <EventTimeline entries={entries} onClear={clear} />
          </div>
        </ExperimentSection>
      </div>

      <ExperimentSection title="Understanding useSyncExternalStore" icon="🧠">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <InfoBlock title="What is tearing?" icon="💥" items={[
            'In concurrent mode, React can render components at different priorities',
            'If components read from a mutable store during render, they may see different values',
            'This visual inconsistency is called "tearing"',
            'useSyncExternalStore prevents tearing by synchronizing reads',
          ]} />
          <InfoBlock title="Why not useEffect?" icon="❌" variant="danger" items={[
            'useEffect-based subscriptions can cause tearing in concurrent mode',
            'The render and effect run asynchronously — store may change between them',
            'useSyncExternalStore was designed specifically to avoid this',
            'React Redux, Zustand now use useSyncExternalStore internally',
          ]} />
          <InfoBlock title="The three arguments" icon="📋" items={[
            'subscribe(listener): call listener when store changes',
            'getSnapshot(): return current store value (must be stable)',
            'getServerSnapshot(): return value for SSR (optional)',
            'getSnapshot must return same reference if value unchanged',
          ]} />
          <InfoBlock title="Real-world use" icon="🌍" items={[
            'React Redux uses this for all store subscriptions since v8',
            'Zustand uses this internally',
            'Browser API hooks (window size, online status, geolocation)',
            'Any mutable external state that React should sync with',
          ]} />
        </div>
      </ExperimentSection>
    </div>
  );
}
