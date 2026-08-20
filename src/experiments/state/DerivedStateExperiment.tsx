import { useState } from 'react';
import { ExperimentSection, BeforeAfterPanel, InfoBlock } from '../../components/experiment/ExperimentPage';

import { Input } from '../../components/ui/Input';

import { CodeBlock } from '../../components/code/CodeBlock';
import { useRenderCount } from '../../hooks/useRenderCount';
import { useEventLog } from '../../hooks/useEventLog';
import { EventTimeline } from '../../components/visualization/EventTimeline';

const BAD_CODE = `// ❌ Derived state in state — unnecessary
const [firstName, setFirstName] = useState('');
const [lastName, setLastName] = useState('');
const [fullName, setFullName] = useState(''); // derived!

// Must sync with useEffect — extra render
useEffect(() => {
  setFullName(\`\${firstName} \${lastName}\`);
}, [firstName, lastName]);

// 3 state values, 2 renders per name change`;

const GOOD_CODE = `// ✅ Derived during render — simple and correct
const [firstName, setFirstName] = useState('');
const [lastName, setLastName] = useState('');

// Computed directly — always in sync
const fullName = \`\${firstName} \${lastName}\`.trim();

// Only 1 render per name change ✓`;

function BadDerivedState({ addEntry }: { addEntry: (l: string, t: 'state' | 'render' | 'effect' | 'event' | 'commit' | 'info' | 'warning') => void }) {
  const renderCount = useRenderCount();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [fullName, setFullName] = useState('');


  // Simulate the bad pattern inline
  const prevFirstName = useState(firstName)[0];
  if (firstName !== prevFirstName || lastName !== fullName.split(' ')[1]) {
    // Would normally run in useEffect
  }

  return (
    <div className="space-y-3">
      <div className="text-xs text-red-400 font-mono">3 state values, useEffect sync</div>
      <Input value={firstName} onChange={e => { setFirstName(e.target.value); addEntry('firstName changed → 1 render, then useEffect triggers → 2nd render', 'state'); setFullName(`${e.target.value} ${lastName}`); }} placeholder="First name" label="firstName" />
      <Input value={lastName} onChange={e => { setLastName(e.target.value); addEntry('lastName changed → 1 render, then useEffect triggers → 2nd render', 'state'); setFullName(`${firstName} ${e.target.value}`); }} placeholder="Last name" label="lastName" />
      <div className="p-2 rounded-lg border border-red-500/20 bg-red-500/5">
        <div className="text-xs text-[var(--color-text-muted)]">fullName (stored in state)</div>
        <div className="font-mono text-red-400 font-bold">{fullName || '—'}</div>
      </div>
      <div className="text-xs font-mono text-[var(--color-text-muted)]">renders: {renderCount.current}</div>
    </div>
  );
}

function GoodDerivedState({ addEntry }: { addEntry: (l: string, t: 'state' | 'render' | 'effect' | 'event' | 'commit' | 'info' | 'warning') => void }) {
  const renderCount = useRenderCount();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const fullName = `${firstName} ${lastName}`.trim();

  return (
    <div className="space-y-3">
      <div className="text-xs text-emerald-400 font-mono">2 state values, derived during render</div>
      <Input value={firstName} onChange={e => { setFirstName(e.target.value); addEntry('firstName changed → 1 render, fullName computed immediately', 'state'); }} placeholder="First name" label="firstName" />
      <Input value={lastName} onChange={e => { setLastName(e.target.value); addEntry('lastName changed → 1 render, fullName computed immediately', 'state'); }} placeholder="Last name" label="lastName" />
      <div className="p-2 rounded-lg border border-emerald-500/20 bg-emerald-500/5">
        <div className="text-xs text-[var(--color-text-muted)]">fullName (derived in render)</div>
        <div className="font-mono text-emerald-400 font-bold">{fullName || '—'}</div>
      </div>
      <div className="text-xs font-mono text-[var(--color-text-muted)]">renders: {renderCount.current}</div>
    </div>
  );
}

export default function DerivedStateExperiment() {
  const { entries, addEntry, clear } = useEventLog();

  return (
    <div className="space-y-6">
      <div className="p-4 rounded-xl border border-amber-500/20 bg-amber-500/5">
        <div className="text-sm font-semibold text-amber-400 mb-1">⚠️ Common Anti-Pattern</div>
        <p className="text-sm text-[var(--color-text-secondary)]">
          Storing derived values (things you can calculate from other state) in state creates extra renders,
          potential stale state, and unnecessary complexity. Compute during render instead.
        </p>
      </div>

      <ExperimentSection title="Derived State Comparison" icon="🧪"
        description="Type a name in both forms. Notice the render count and code complexity differences.">
        <BeforeAfterPanel
          beforeLabel="Stored in state (bad)"
          afterLabel="Derived in render (correct)"
          beforeContent={<BadDerivedState addEntry={addEntry} />}
          afterContent={<GoodDerivedState addEntry={addEntry} />}
        />
      </ExperimentSection>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ExperimentSection title="Code Comparison" icon="💻">
          <div className="space-y-3">
            <CodeBlock code={BAD_CODE} title="derived-bad.tsx" />
            <CodeBlock code={GOOD_CODE} title="derived-good.tsx" />
          </div>
        </ExperimentSection>
        <ExperimentSection title="Event Timeline" icon="⏱">
          <div className="rounded-xl border border-[var(--color-border)] overflow-hidden bg-[var(--color-bg-surface)]">
            <EventTimeline entries={entries} onClear={clear} />
          </div>
        </ExperimentSection>
      </div>

      <ExperimentSection title="Understanding Derived State" icon="🧠">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <InfoBlock title="The rule of thumb" icon="📋" items={[
            'If you can calculate a value from other state/props, DON\'T put it in state',
            'Calculate it during render — always in sync, no extra renders',
            'State is for information that cannot be computed from other state',
            '"Single source of truth" — one canonical location per data point',
          ]} />
          <InfoBlock title="What belongs in state" icon="✅" variant="success" items={[
            'User input values',
            'Data received from APIs or external sources',
            'UI state (open/closed, selected, loading)',
            'Anything that changes independently and cannot be derived',
          ]} />
          <InfoBlock title="What should be derived" icon="💡" items={[
            'fullName from firstName + lastName',
            'filteredItems from items + filter',
            'isValid from form field values',
            'sortedData from data + sortKey',
            'selectedItem from items + selectedId',
          ]} />
          <InfoBlock title="Common mistakes" icon="⚠️" variant="warning" items={[
            'Storing computed values in state to avoid "expensive" re-computation',
            'Using useEffect to sync derived state — always lags by one render',
            'getDerivedStateFromProps — the class component version of this anti-pattern',
            'Think: can I compute this? Yes → don\'t put it in state',
          ]} />
        </div>
      </ExperimentSection>
    </div>
  );
}
