import { useState, useCallback } from 'react';
import { ExperimentSection, ControlPanel, InfoBlock } from '../../components/experiment/ExperimentPage';
import { Button } from '../../components/ui/Button';

import { MetricsPanel } from '../../components/visualization/MetricsPanel';
import { EventTimeline } from '../../components/visualization/EventTimeline';
import { CodeBlock } from '../../components/code/CodeBlock';
import { useEventLog } from '../../hooks/useEventLog';

const KEY_INDEX_CODE = `// ❌ Index as key — state moves to wrong item on reorder
items.map((item, index) => (
  <ItemRow
    key={index}       // key = 0, 1, 2, 3...
    item={item}
  />
))

// When you insert at beginning:
// Old: [key=0: A, key=1: B, key=2: C]
// New: [key=0: NEW, key=1: A, key=2: B, key=3: C]
// React sees: key=0 UPDATED (reuses A's state for NEW)
// Internal state (e.g. input text) follows the key, not the data!`;

const KEY_STABLE_CODE = `// ✅ Stable ID as key — state follows correct item
items.map(item => (
  <ItemRow
    key={item.id}     // key = "abc123", "def456"...
    item={item}
  />
))

// When you insert at beginning:
// Old: [key="abc": A, key="def": B]
// New: [key="new1": NEW, key="abc": A, key="def": B]
// React creates NEW for "new1", preserves A and B's state
// Internal state stays with the correct item ✓`;

// ── List Item Row ─────────────────────────────────────────────────────────────

interface ListItemData {
  id: string;
  name: string;
}

function ItemRow({
  item,
  onRemove,
}: {
  item: ListItemData;
  onRemove: () => void;
}) {
  // This internal state should follow the ITEM, not the position
  const [inputValue, setInputValue] = useState('');
  const [highlight, setHighlight] = useState(false);

  return (
    <div
      className={`flex items-center gap-2 p-2.5 rounded-lg border transition-all duration-300 ${
        highlight
          ? 'border-amber-500/50 bg-amber-500/10'
          : 'border-[var(--color-border)] bg-[var(--color-bg-base)]'
      }`}
    >
      <span className="text-xs font-mono text-[var(--color-text-muted)] w-16 shrink-0 truncate">
        id:{item.id.slice(-4)}
      </span>
      <span className="text-sm text-[var(--color-text-primary)] font-medium w-20 shrink-0">{item.name}</span>
      <input
        type="text"
        value={inputValue}
        onChange={e => { setInputValue(e.target.value); setHighlight(true); }}
        onBlur={() => setHighlight(false)}
        placeholder="type something..."
        className="flex-1 h-7 px-2 text-xs rounded bg-white/5 border border-white/8 text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--color-accent)]/50"
      />
      <button
        onClick={onRemove}
        className="text-[var(--color-text-muted)] hover:text-red-400 text-xs px-1.5 transition-colors shrink-0"
      >
        ✕
      </button>
    </div>
  );
}

// ── List with key mode ────────────────────────────────────────────────────────

function ItemList({
  items,
  useIndexKey,
  onAddTop,
  onAddBottom,
  onRemove,
  onShuffle,
  label,
  labelColor,
}: {
  items: ListItemData[];
  useIndexKey: boolean;
  onAddTop: () => void;
  onAddBottom: () => void;
  onRemove: (id: string) => void;
  onShuffle: () => void;
  label: string;
  labelColor: string;
}) {
  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-2 mb-2">
        <span className={`w-2 h-2 rounded-full ${useIndexKey ? 'bg-red-400' : 'bg-emerald-400'}`} />
        <span className={`text-sm font-semibold ${labelColor}`}>{label}</span>
        <code className="text-xs px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[var(--color-text-muted)]">
          key={useIndexKey ? '{index}' : '{item.id}'}
        </code>
      </div>

      <div className={`flex-1 rounded-xl border p-3 space-y-2 min-h-[280px] ${
        useIndexKey ? 'border-red-500/20 bg-red-500/5' : 'border-emerald-500/20 bg-emerald-500/5'
      }`}>
        <div className="flex flex-wrap gap-1 mb-2">
          <Button size="sm" variant="secondary" onClick={onAddTop}>+ Insert at Top</Button>
          <Button size="sm" variant="secondary" onClick={onAddBottom}>+ Add at Bottom</Button>
          <Button size="sm" variant="ghost" onClick={onShuffle}>⇅ Shuffle</Button>
        </div>
        {items.map((item, index) => (
          <ItemRow
            key={useIndexKey ? index : item.id}
            item={item}
            onRemove={() => onRemove(item.id)}
          />
        ))}
        {items.length === 0 && (
          <div className="py-8 text-center text-sm text-[var(--color-text-muted)]">No items</div>
        )}
      </div>
    </div>
  );
}

// ── Main Experiment ───────────────────────────────────────────────────────────

let nextId = 10;
const INITIAL_ITEMS: ListItemData[] = [
  { id: 'id-1', name: 'Alice' },
  { id: 'id-2', name: 'Bob' },
  { id: 'id-3', name: 'Carol' },
];

export default function ReconciliationKeysExperiment() {
  const { entries, addEntry, clear } = useEventLog();
  const [items, setItems] = useState<ListItemData[]>(INITIAL_ITEMS);

  const addTop = useCallback(() => {
    const newItem = { id: `id-${nextId++}`, name: `New-${nextId - 10}` };
    addEntry(`Insert at top: ${newItem.name} (id: ${newItem.id})`, 'state');
    setItems(prev => [newItem, ...prev]);
  }, [addEntry]);

  const addBottom = useCallback(() => {
    const newItem = { id: `id-${nextId++}`, name: `New-${nextId - 10}` };
    addEntry(`Append at bottom: ${newItem.name}`, 'state');
    setItems(prev => [...prev, newItem]);
  }, [addEntry]);

  const remove = useCallback((id: string) => {
    addEntry(`Remove item: ${id}`, 'state');
    setItems(prev => prev.filter(item => item.id !== id));
  }, [addEntry]);

  const shuffle = useCallback(() => {
    addEntry('Shuffle items', 'state');
    setItems(prev => [...prev].sort(() => Math.random() - 0.5));
  }, [addEntry]);

  const reset = useCallback(() => {
    setItems(INITIAL_ITEMS);
    clear();
  }, [clear]);

  return (
    <div className="space-y-6">

      {/* ── KEY INSIGHT ── */}
      <div className="p-4 rounded-xl border border-[var(--color-accent)]/25 bg-[var(--color-accent-dim)]">
        <div className="text-sm font-semibold text-[var(--color-accent)] mb-1">🔑 The Core Experiment</div>
        <p className="text-sm text-[var(--color-text-secondary)]">
          Type something in the input fields of both lists. Then click <strong>"Insert at Top"</strong>.
          Watch what happens to the input values — with index keys the typed text stays at the position,
          with stable ID keys the typed text stays with the correct item.
        </p>
      </div>

      {/* ── LIVE EXPERIMENT ── */}
      <ExperimentSection
        title="Live Experiment — Type in the inputs, then reorder"
        icon="🧪"
        description="Both lists have identical data. The only difference is the key prop."
      >
        <ControlPanel onReset={reset} />
        <div className="mt-3 grid grid-cols-1 lg:grid-cols-2 gap-4">
          <ItemList
            items={items}
            useIndexKey={true}
            onAddTop={addTop}
            onAddBottom={addBottom}
            onRemove={remove}
            onShuffle={shuffle}
            label="Index Keys (broken)"
            labelColor="text-red-400"
          />
          <ItemList
            items={items}
            useIndexKey={false}
            onAddTop={addTop}
            onAddBottom={addBottom}
            onRemove={remove}
            onShuffle={shuffle}
            label="Stable ID Keys (correct)"
            labelColor="text-emerald-400"
          />
        </div>
      </ExperimentSection>

      {/* ── IDENTITY MAP ── */}
      <ExperimentSection
        title="Component Identity Map"
        icon="🗺"
        description="React uses the key to decide: is this the same component instance or a new one?"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-xs font-mono">
            <thead>
              <tr className="border-b border-[var(--color-border)]">
                <th className="text-left px-3 py-2 text-[var(--color-text-muted)]">Position</th>
                <th className="text-left px-3 py-2 text-[var(--color-text-muted)]">Data ID</th>
                <th className="text-left px-3 py-2 text-[var(--color-text-muted)]">Data Name</th>
                <th className="text-left px-3 py-2 text-red-400">key=index</th>
                <th className="text-left px-3 py-2 text-emerald-400">key=id</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border-subtle)]">
              {items.map((item, i) => (
                <tr key={item.id} className="hover:bg-white/3">
                  <td className="px-3 py-2 text-[var(--color-text-muted)]">[{i}]</td>
                  <td className="px-3 py-2 text-[var(--color-accent)]">{item.id}</td>
                  <td className="px-3 py-2 text-[var(--color-text-primary)]">{item.name}</td>
                  <td className="px-3 py-2 text-red-400">{i} ← changes on reorder</td>
                  <td className="px-3 py-2 text-emerald-400">{item.id} ← stable always</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ExperimentSection>

      {/* ── METRICS ── */}
      <ExperimentSection title="Metrics" icon="📊">
        <MetricsPanel
          metrics={[
            { label: 'Item Count', value: items.length },
            { label: 'Events Logged', value: entries.length },
          ]}
          columns={2}
        />
      </ExperimentSection>

      {/* ── CODE ── */}
      <ExperimentSection title="Code" icon="💻">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <CodeBlock code={KEY_INDEX_CODE} title="key-index.tsx" highlightLines={[2]} />
          <CodeBlock code={KEY_STABLE_CODE} title="key-stable.tsx" highlightLines={[2]} />
        </div>
      </ExperimentSection>

      {/* ── TIMELINE ── */}
      <ExperimentSection title="Event Timeline" icon="⏱">
        <div className="rounded-xl border border-[var(--color-border)] overflow-hidden bg-[var(--color-bg-surface)]">
          <EventTimeline entries={entries} onClear={clear} />
        </div>
      </ExperimentSection>

      {/* ── WHY / WHEN / NOT ── */}
      <ExperimentSection title="Understanding Keys & Reconciliation" icon="🧠">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <InfoBlock
            title="How React uses keys"
            icon="🔑"
            items={[
              'Key is React\'s identity system for list items — like a passport',
              'React uses key to decide: is this the same component, or should I create a new one?',
              'Same key = same component instance = state preserved',
              'Different/missing key = destroy old, create new = state reset',
            ]}
          />
          <InfoBlock
            title="Why index keys cause bugs"
            icon="❌"
            variant="danger"
            items={[
              'Index changes when list is reordered/filtered',
              'React sees key=0 and matches it to the first item, even if data changed',
              'Component state (inputs, focus, animations) moves to the wrong item',
              'This is why form inputs seem to "remember" the wrong values',
            ]}
          />
          <InfoBlock
            title="When to use stable keys"
            icon="✅"
            variant="success"
            items={[
              'Any list that can be reordered, filtered, or sorted',
              'Lists where items have user-entered state (inputs, selections)',
              'Lists with animations that depend on item identity',
              'Always prefer stable IDs from your data source',
            ]}
          />
          <InfoBlock
            title="Intentional state reset with key"
            icon="💡"
            items={[
              'Changing a component\'s key intentionally resets its state',
              'Useful for resetting forms: <Form key={userId} />',
              'React unmounts old, mounts new — a clean slate',
              'Cleaner than useEffect + manual state reset',
            ]}
          />
        </div>
      </ExperimentSection>

    </div>
  );
}
