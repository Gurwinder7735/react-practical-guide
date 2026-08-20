import { lazy } from 'react';
import type { ExperimentMeta } from '../types';

// ============================================================
// Lazy-loaded experiment components
// ============================================================

const FlushSyncExperiment = lazy(() => import('../experiments/rendering/FlushSyncExperiment'));
const RenderVsCommitExperiment = lazy(() => import('../experiments/rendering/RenderVsCommitExperiment'));
const UseLayoutEffectExperiment = lazy(() => import('../experiments/hooks/UseLayoutEffectExperiment'));
const UseRefExperiment = lazy(() => import('../experiments/hooks/UseRefExperiment'));
const StaleClosureExperiment = lazy(() => import('../experiments/state/StaleClosureExperiment'));
const ReconciliationKeysExperiment = lazy(() => import('../experiments/state/ReconciliationKeysExperiment'));
const BatchingExperiment = lazy(() => import('../experiments/rendering/BatchingExperiment'));
const MemoExperiment = lazy(() => import('../experiments/performance/MemoExperiment'));
const UseMemoExperiment = lazy(() => import('../experiments/performance/UseMemoExperiment'));
const UseCallbackExperiment = lazy(() => import('../experiments/performance/UseCallbackExperiment'));
const StartTransitionExperiment = lazy(() => import('../experiments/concurrency/StartTransitionExperiment'));
const UseDeferredValueExperiment = lazy(() => import('../experiments/concurrency/UseDeferredValueExperiment'));
const SuspenseExperiment = lazy(() => import('../experiments/concurrency/SuspenseExperiment'));
const UseSyncExternalStoreExperiment = lazy(() => import('../experiments/hooks/UseSyncExternalStoreExperiment'));
const StrictModeExperiment = lazy(() => import('../experiments/rendering/StrictModeExperiment'));
const DerivedStateExperiment = lazy(() => import('../experiments/state/DerivedStateExperiment'));
const PreviousValueExperiment = lazy(() => import('../experiments/hooks/PreviousValueExperiment'));
const UseImperativeHandleExperiment = lazy(() => import('../experiments/hooks/UseImperativeHandleExperiment'));
const DomIntegrationExperiment = lazy(() => import('../experiments/browser/DomIntegrationExperiment'));
const ThirdPartyIntegrationExperiment = lazy(() => import('../experiments/browser/ThirdPartyIntegrationExperiment'));

// ============================================================
// Experiment metadata registry
// ============================================================

export interface RegistryEntry {
  meta: ExperimentMeta;
  component: React.LazyExoticComponent<React.ComponentType>;
  available: boolean;
}

import type React from 'react';

export const experimentRegistry: RegistryEntry[] = [
  // ── RENDERING ─────────────────────────────────────────────
  {
    available: true,
    component: FlushSyncExperiment,
    meta: {
      id: 'flush-sync',
      category: 'rendering',
      title: 'flushSync',
      shortDescription: 'Force React to flush updates synchronously for immediate DOM access',
      difficulty: 'advanced',
      concepts: ['synchronous rendering', 'batching', 'DOM measurement', 'commit phase'],
      reactApis: ['flushSync'],
      problem: 'React batches state updates by default. If you need to read the DOM immediately after a state update, React may not have committed the change yet.',
      whyItExists: 'Some browser APIs (like DOM measurement, scroll position, print) require the DOM to reflect state before proceeding. flushSync provides an escape hatch.',
      mentalModel: 'flushSync is like asking React to "stop batching and commit everything right now before returning". It is synchronous and blocks the calling thread.',
      whenToUse: [
        'Measuring DOM dimensions immediately after a state update',
        'Integrating with third-party imperative APIs that read the DOM',
        'Browser print callbacks requiring current DOM state',
        'scrollIntoView after updating list content',
      ],
      whenNotToUse: [
        'As a general performance optimization — it is the opposite',
        'Inside React event handlers where batching is beneficial',
        'To "fix" stale closure issues — use functional updates instead',
        'In frequently-called handlers — it forces synchronous work',
      ],
      commonMistakes: [
        'Using flushSync thinking it makes React faster',
        'Nesting flushSync inside another flushSync',
        'Using inside render — this throws an error',
        'Using to read state values — read them directly from variables instead',
      ],
      realWorldExamples: [
        'Chat apps scrolling to bottom after new message',
        'Rich text editors measuring cursor position',
        'Virtual scroll libraries updating scroll position',
        'Drag-and-drop requiring immediate position feedback',
      ],
      interviewQuestions: [
        'What is the difference between flushSync and unstable_batchedUpdates?',
        'Why does React batch state updates by default in React 18+?',
        'When would flushSync cause a performance problem?',
      ],
    },
  },
  {
    available: true,
    component: RenderVsCommitExperiment,
    meta: {
      id: 'render-vs-commit',
      category: 'rendering',
      title: 'Render vs Commit',
      shortDescription: 'Visualize the difference between React rendering and DOM committing',
      difficulty: 'intermediate',
      concepts: ['render phase', 'commit phase', 'reconciliation', 'virtual DOM', 'fiber'],
      reactApis: ['useState', 'useEffect', 'useLayoutEffect'],
      problem: 'Developers often think "rendering" means "updating the DOM". React rendering is a pure calculation phase. DOM mutation is a separate commit phase.',
      whyItExists: 'Understanding the two-phase architecture explains why React can batch, interrupt, defer, and prioritize updates.',
      mentalModel: 'Render phase = React calling your component functions and building a new virtual tree. Commit phase = React comparing the new tree to the DOM and making mutations.',
      whenToUse: [
        'When debugging unexpected behavior in useEffect vs useLayoutEffect',
        'When optimizing component performance',
        'When understanding concurrent features like startTransition',
      ],
      whenNotToUse: [
        'This is a mental model, not an API to use',
      ],
      commonMistakes: [
        'Assuming render = DOM update',
        'Reading DOM state during render phase (which runs multiple times in StrictMode)',
        'Side effects in render (should be in useEffect)',
      ],
      realWorldExamples: [
        'Understanding why StrictMode double-invokes renders',
        'Debugging effects that run too many times',
        'Understanding why concurrent mode can interrupt renders',
      ],
      interviewQuestions: [
        'What is the difference between the render phase and commit phase?',
        'Can React call your render function without updating the DOM?',
        'Why is it unsafe to have side effects in render?',
      ],
    },
  },
  {
    available: true,
    component: BatchingExperiment,
    meta: {
      id: 'batching',
      category: 'rendering',
      title: 'Automatic Batching',
      shortDescription: 'Multiple state updates in one event produce a single render',
      difficulty: 'intermediate',
      concepts: ['batching', 'automatic batching', 'render optimization', 'event loop'],
      reactApis: ['useState', 'flushSync', 'startTransition'],
      problem: 'Without batching, every setState call would trigger a separate render, causing performance problems.',
      whyItExists: 'React groups state updates that happen in the same event handler (and in React 18+, in async code) to minimize renders.',
      mentalModel: 'Think of batching as React collecting all state updates from an event and applying them together as one render at the end.',
      whenToUse: ['This is automatic — no API needed'],
      whenNotToUse: ['You rarely need to opt out of batching'],
      commonMistakes: [
        'Expecting multiple setStates to cause multiple renders',
        'Forgetting that React 18 batches in setTimeout too',
        'Using flushSync to "force" intermediate renders unnecessarily',
      ],
      realWorldExamples: [
        'Form handlers updating multiple fields',
        'Game loops updating position and score simultaneously',
        'Fetch handlers updating data + loading state together',
      ],
      interviewQuestions: [
        'How did batching behavior change between React 17 and React 18?',
        'What happens when you call setState inside a setTimeout in React 18?',
      ],
    },
  },
  {
    available: true,
    component: StrictModeExperiment,
    meta: {
      id: 'strict-mode',
      category: 'rendering',
      title: 'StrictMode',
      shortDescription: 'Development-only behavior: double invocation, detecting side effects',
      difficulty: 'intermediate',
      concepts: ['strict mode', 'effect cleanup', 'purity', 'double invocation'],
      reactApis: ['StrictMode', 'useEffect', 'useState'],
      problem: 'Accidental side effects in render or effects without cleanup can cause bugs in concurrent React.',
      whyItExists: 'StrictMode intentionally double-invokes renders and effects in development to surface impurity bugs early.',
      mentalModel: 'StrictMode simulates the behavior concurrent React may exhibit — mounting, unmounting, and re-mounting components — to ensure your code handles it gracefully.',
      whenToUse: ['Always in development — no production cost'],
      whenNotToUse: ['Never disable it to silence warnings — fix the underlying issue'],
      commonMistakes: [
        'Thinking effects run twice in production',
        'Disabling StrictMode to fix effect-runs-twice behavior',
        'Effects without cleanup causing issues on remount',
      ],
      realWorldExamples: [
        'Detecting subscriptions without cleanup',
        'Finding non-idempotent initializations',
        'Catching impure component functions',
      ],
      interviewQuestions: [
        'Why does useEffect run twice in development with React StrictMode?',
        'What does StrictMode detect?',
        'How do you write an effect that handles the StrictMode double-invocation correctly?',
      ],
    },
  },

  // ── HOOKS ──────────────────────────────────────────────────
  {
    available: true,
    component: UseLayoutEffectExperiment,
    meta: {
      id: 'use-layout-effect',
      category: 'hooks',
      title: 'useLayoutEffect vs useEffect',
      shortDescription: 'Learn when layout measurements must happen before the browser paints',
      difficulty: 'advanced',
      concepts: ['paint timing', 'layout measurement', 'effect timing', 'browser rendering pipeline'],
      reactApis: ['useLayoutEffect', 'useEffect'],
      problem: 'useEffect runs after the browser paints, so DOM measurements in useEffect can cause a visible flicker (render → paint → measure → re-render → repaint).',
      whyItExists: 'useLayoutEffect runs synchronously after commit but before paint, allowing DOM measurements and corrections that are invisible to the user.',
      mentalModel: 'useLayoutEffect = synchronous, blocks paint. useEffect = asynchronous, after paint. Only use useLayoutEffect when you need measurements before the user sees the frame.',
      whenToUse: [
        'Tooltip/popover positioning that depends on rendered size',
        'Scroll position restoration',
        'Animating a measured DOM element',
        'Reading layout before paint causes flicker',
      ],
      whenNotToUse: [
        'Data fetching (use useEffect)',
        'Event listeners (use useEffect)',
        'Default — start with useEffect and only switch when flicker appears',
        'Server-side rendering — useLayoutEffect is a no-op on the server',
      ],
      commonMistakes: [
        'Using useLayoutEffect by default instead of useEffect',
        'Using useLayoutEffect for data fetching, blocking paint unnecessarily',
        'Assuming it is equivalent to componentDidMount timing',
      ],
      realWorldExamples: [
        'Popover positioning libraries (Floating UI, Popper.js)',
        'Tooltip repositioning',
        'Virtualized list scroll restoration',
        'Measuring text element dimensions for overflow detection',
      ],
      interviewQuestions: [
        'What is the execution order of useEffect vs useLayoutEffect?',
        'When would you see a visual flicker with useEffect that useLayoutEffect fixes?',
        'Why is useLayoutEffect problematic in server-side rendering?',
      ],
    },
  },
  {
    available: true,
    component: UseRefExperiment,
    meta: {
      id: 'use-ref',
      category: 'hooks',
      title: 'useRef',
      shortDescription: 'Mutable values and DOM references that do not trigger re-renders',
      difficulty: 'beginner',
      concepts: ['refs', 'mutable values', 'DOM access', 'render optimization'],
      reactApis: ['useRef', 'useState'],
      problem: 'State triggers re-renders. Sometimes you need to store a value across renders without causing a re-render (timers, DOM nodes, previous values).',
      whyItExists: 'useRef provides a stable object with a .current property that persists across renders without causing them.',
      mentalModel: 'Think of useRef as a box that lives for the lifetime of the component. You can put anything in .current. React never looks inside it.',
      whenToUse: [
        'Storing DOM node references',
        'Storing interval/timeout IDs',
        'Storing previous values',
        'Storing values that affect behavior but not rendering',
        'Avoiding stale closures in long-lived callbacks',
      ],
      whenNotToUse: [
        'Values that affect what is rendered — use state instead',
        'Values that need to trigger re-renders',
        'Communication between components — use state or context',
      ],
      commonMistakes: [
        'Reading ref.current during render for conditional rendering',
        'Expecting ref change to trigger a re-render',
        'Using ref instead of state for values that affect the UI',
      ],
      realWorldExamples: [
        'Focus management',
        'Storing animation frame IDs',
        'Storing scroll position',
        'Accessing child component DOM nodes',
        'Debounce/throttle timers',
      ],
      interviewQuestions: [
        'What is the difference between useRef and useState?',
        'Can you store the previous state value using useRef? How?',
        'Why does changing ref.current not cause a re-render?',
      ],
    },
  },
  {
    available: true,
    component: UseImperativeHandleExperiment,
    meta: {
      id: 'use-imperative-handle',
      category: 'hooks',
      title: 'useImperativeHandle',
      shortDescription: 'Expose controlled imperative handles from child to parent via refs',
      difficulty: 'advanced',
      concepts: ['imperative API', 'ref forwarding', 'encapsulation', 'parent-child communication'],
      reactApis: ['useImperativeHandle', 'useRef'],
      problem: 'React is declarative. Sometimes parents need to imperatively trigger actions in children (play, pause, focus, scroll) without managing that state externally.',
      whyItExists: 'useImperativeHandle lets child components expose a controlled API surface via refs, while keeping internal state private.',
      mentalModel: 'Instead of exposing the whole DOM node, you expose exactly the methods you want. Like a public interface with a private implementation.',
      whenToUse: [
        'Video/audio player controls (play, pause, seek)',
        'Focus management in complex inputs',
        'Canvas drawing APIs',
        'Animation triggers',
        'Scroll-to-top in scroll containers',
      ],
      whenNotToUse: [
        'Simple parent-to-child state passing — use props',
        'Child-to-parent communication — use callbacks',
        'Global state — use context or state management',
        'As a default communication pattern',
      ],
      commonMistakes: [
        'Exposing entire DOM nodes when only a subset of methods is needed',
        'Using for normal data flow instead of props',
        'Forgetting to use with React.forwardRef (in pre-React 19) or ref prop',
      ],
      realWorldExamples: [
        'React Player expose play/pause/seek',
        'Form library exposing reset() and submit()',
        'Map component exposing panTo() and setZoom()',
        'Modal exposing open() and close()',
      ],
      interviewQuestions: [
        'What does useImperativeHandle do?',
        'How has ref handling changed in React 19?',
        'When is an imperative handle better than lifting state up?',
      ],
    },
  },
  {
    available: true,
    component: UseSyncExternalStoreExperiment,
    meta: {
      id: 'use-sync-external-store',
      category: 'hooks',
      title: 'useSyncExternalStore',
      shortDescription: 'Subscribe to external stores safely in concurrent React',
      difficulty: 'expert',
      concepts: ['external store', 'tearing', 'concurrent rendering', 'subscription'],
      reactApis: ['useSyncExternalStore'],
      problem: 'In concurrent React, components can render at different priorities. Reading from external stores (Redux, Zustand, etc.) without synchronization can cause tearing — different components seeing different snapshots of the same store.',
      whyItExists: 'useSyncExternalStore is the official React API for subscribing to external stores correctly in concurrent mode.',
      mentalModel: 'React needs to know: "what is the current snapshot?" and "tell me when it changes". useSyncExternalStore provides exactly this contract.',
      whenToUse: [
        'Building state management libraries',
        'Subscribing to browser APIs (window size, network status)',
        'Integrating non-React stores',
        'Any mutable external state that React should sync with',
      ],
      whenNotToUse: [
        'Internal component state — use useState',
        'Derived state — derive during render',
        'Simple prop drilling scenarios',
      ],
      commonMistakes: [
        'Subscribing to external stores with useEffect (causes tearing in concurrent mode)',
        'Not providing getServerSnapshot for SSR',
        'Returning unstable references from getSnapshot',
      ],
      realWorldExamples: [
        'Redux uses this internally since React 18',
        'Zustand store subscriptions',
        'Browser network status hooks',
        'Window resize hooks',
      ],
      interviewQuestions: [
        'What is tearing in concurrent React?',
        'Why is useEffect not sufficient for subscribing to external stores?',
        'What are the three arguments to useSyncExternalStore?',
      ],
    },
  },
  {
    available: true,
    component: PreviousValueExperiment,
    meta: {
      id: 'previous-value',
      category: 'hooks',
      title: 'Previous Value with useRef',
      shortDescription: 'Store previous render values without causing extra renders',
      difficulty: 'intermediate',
      concepts: ['refs', 'previous state', 'render cycle', 'comparison'],
      reactApis: ['useRef', 'useEffect'],
      problem: 'Sometimes you need access to what a value was in the previous render — for animations, comparisons, transitions.',
      whyItExists: 'Refs persist across renders without causing them. Combined with an effect, they can capture the previous render\'s value.',
      mentalModel: 'On every render: current value flows in, previous ref captures last render\'s value, ref updates after render.',
      whenToUse: [
        'Comparing previous and current props for animations',
        'Detecting when a specific value changes',
        'Implementing "changed since last render" indicators',
        'Before/after comparisons in your UI',
      ],
      whenNotToUse: [
        'When you need the change to trigger a re-render — use state',
        'For complex state machine transitions — use useReducer',
      ],
      commonMistakes: [
        'Using state to store previous values (causes extra renders)',
        'Reading previous ref before it updates',
        'Forgetting that the pattern only captures the most recent previous value',
      ],
      realWorldExamples: [
        'Animating list reorder by comparing old/new positions',
        'Showing "was: X, now: Y" in debug UIs',
        'Detecting direction of a slider change',
      ],
      interviewQuestions: [
        'How do you access the previous value of a state variable?',
        'Why does storing previous values in state cause extra renders?',
      ],
    },
  },

  // ── STATE ──────────────────────────────────────────────────
  {
    available: true,
    component: StaleClosureExperiment,
    meta: {
      id: 'stale-closure',
      category: 'state',
      title: 'Stale Closures',
      shortDescription: 'Why callbacks and timers capture stale state values',
      difficulty: 'advanced',
      concepts: ['closures', 'stale state', 'functional updates', 'refs'],
      reactApis: ['useState', 'useRef', 'useCallback'],
      problem: 'JavaScript closures capture variables at the time of creation. A setTimeout callback captures the state value from when it was created, not when it fires.',
      whyItExists: 'This is a fundamental JavaScript behavior that becomes a React footgun when combined with hooks and closures.',
      mentalModel: 'Every render creates a new closure with that render\'s values. Async callbacks close over one render\'s values and will see them as stale if state changes afterward.',
      whenToUse: ['Pattern to avoid — solutions include functional updates and refs'],
      whenNotToUse: ['This is a pitfall, not a feature'],
      commonMistakes: [
        'Using count directly in setTimeout/setInterval callbacks',
        'Using outdated state in event listeners added via useEffect',
        'Thinking useCallback dependency arrays are optional',
      ],
      realWorldExamples: [
        'Polling intervals reading stale data',
        'Debounced handlers with stale form values',
        'WebSocket handlers with stale component state',
        'Animation loops with stale position values',
      ],
      interviewQuestions: [
        'What is a stale closure in React?',
        'How do you solve the stale closure problem in React hooks?',
        'What is the difference between setState(x + 1) and setState(prev => prev + 1)?',
      ],
    },
  },
  {
    available: true,
    component: ReconciliationKeysExperiment,
    meta: {
      id: 'reconciliation-keys',
      category: 'state',
      title: 'Reconciliation & Keys',
      shortDescription: 'How React identifies list items and why stable keys matter',
      difficulty: 'intermediate',
      concepts: ['reconciliation', 'keys', 'component identity', 'virtual DOM', 'fiber'],
      reactApis: ['key prop'],
      problem: 'React needs to decide: is this a new component instance, or the same one? With array index keys, reordering causes state to follow the wrong element.',
      whyItExists: 'The key prop is React\'s identity system for list items. Stable keys ensure state moves with the correct item during reorders.',
      mentalModel: 'key = the component\'s identity document. React fiber uses the key to decide: preserve this component\'s state, or destroy and recreate it.',
      whenToUse: [
        'Always on list items with stable IDs',
        'Intentionally resetting component state by changing key',
        'React.Fragment key for keyed fragments',
      ],
      whenNotToUse: [
        'Array index as key when list order can change',
        'Random keys (Math.random()) — causes remount every render',
        'Non-unique keys within the same parent',
      ],
      commonMistakes: [
        'Using array index as key in sortable/filterable lists',
        'Using Math.random() as key',
        'Using keys on the wrong element (container vs item)',
      ],
      realWorldExamples: [
        'Todo list reordering',
        'Drag-and-drop list sorting',
        'Paginated data with stale state',
        'Resetting a form by changing the key on the form component',
      ],
      interviewQuestions: [
        'What is the React reconciliation algorithm?',
        'What happens when you use array index as key and reorder a list?',
        'How can you use keys to intentionally reset component state?',
      ],
    },
  },
  {
    available: true,
    component: DerivedStateExperiment,
    meta: {
      id: 'derived-state',
      category: 'state',
      title: 'Derived State',
      shortDescription: 'Computing values during render vs storing them in state',
      difficulty: 'beginner',
      concepts: ['derived state', 'single source of truth', 'render computation'],
      reactApis: ['useState', 'useMemo', 'useEffect'],
      problem: 'Developers often store derived values in state and sync them with useEffect, creating extra renders, stale state risks, and complexity.',
      whyItExists: 'Values that can be computed from other state/props should be computed during render, not stored separately.',
      mentalModel: 'If you can calculate a value from state or props, don\'t put it in state. Calculate it during render. State is for information that cannot be derived.',
      whenToUse: ['Derive values during render whenever possible'],
      whenNotToUse: [
        'State for data received from outside (props, API responses)',
        'State for user input',
        'State for things that change without causing a render (refs)',
      ],
      commonMistakes: [
        'Storing fullName when you have firstName and lastName in state',
        'Using useEffect to sync derived state',
        'Creating extra renders by setting derived state in effects',
      ],
      realWorldExamples: [
        'fullName from firstName + lastName',
        'filteredItems from items + filter',
        'isValid from form fields',
        'sortedData from data + sortKey',
      ],
      interviewQuestions: [
        'What is derived state in React?',
        'What is wrong with storing derived values in state?',
        'When is it appropriate to use useEffect to set state?',
      ],
    },
  },

  // ── PERFORMANCE ────────────────────────────────────────────
  {
    available: true,
    component: MemoExperiment,
    meta: {
      id: 'react-memo',
      category: 'performance',
      title: 'React.memo',
      shortDescription: 'Skip child re-renders when props have not changed',
      difficulty: 'intermediate',
      concepts: ['memoization', 'shallow equality', 'reference equality', 'render optimization'],
      reactApis: ['React.memo', 'useCallback', 'useMemo'],
      problem: 'When a parent re-renders, all children re-render by default — even when their props have not changed.',
      whyItExists: 'React.memo wraps a component so it only re-renders when its props have changed (by shallow equality).',
      mentalModel: 'React.memo is like a gatekeeper: "are these props the same as last time? Yes → skip render. No → render."',
      whenToUse: [
        'Expensive child components with stable props',
        'Child components in frequently-updating parent trees',
        'Components receiving only primitive props',
      ],
      whenNotToUse: [
        'Components that almost always need to re-render',
        'Wrapping every component preemptively',
        'When props include new objects/functions every render (defeats memoization)',
      ],
      commonMistakes: [
        'Passing new object/array literals as props (breaks memo)',
        'Passing inline functions as props (breaks memo)',
        'Not pairing memo with useCallback and useMemo for object/function props',
        'Assuming memo makes components faster — profiling first',
      ],
      realWorldExamples: [
        'Expensive data visualization components',
        'List items in large virtualized lists',
        'Static sidebar or header components',
      ],
      interviewQuestions: [
        'How does React.memo work?',
        'Why does React.memo fail when you pass a new object every render?',
        'What is the difference between React.memo and useMemo?',
      ],
    },
  },
  {
    available: true,
    component: UseMemoExperiment,
    meta: {
      id: 'use-memo',
      category: 'performance',
      title: 'useMemo',
      shortDescription: 'Cache expensive computed values between renders',
      difficulty: 'intermediate',
      concepts: ['memoization', 'expensive computation', 'dependency array', 'cache'],
      reactApis: ['useMemo'],
      problem: 'Expensive calculations (filtering, sorting, aggregating large datasets) run on every render, even when inputs have not changed.',
      whyItExists: 'useMemo caches the result of a computation and only recalculates when its dependencies change.',
      mentalModel: 'useMemo is a cache with a dependency-based invalidation key. If deps unchanged → return cached result. If deps changed → recalculate.',
      whenToUse: [
        'Provably expensive calculations (sort/filter of thousands of items)',
        'Referentially stable values passed to React.memo children',
        'Calculations with expensive recursive/algorithmic complexity',
      ],
      whenNotToUse: [
        'Trivially cheap calculations',
        'Values that change on every render anyway',
        'Premature optimization without measuring',
        'Simple array literals or object literals (use useCallback for functions)',
      ],
      commonMistakes: [
        'Using useMemo on every computed value by default',
        'Wrong dependency arrays causing stale calculations',
        'Using useMemo as a state synchronization tool',
        'Memoizing trivially cheap operations',
      ],
      realWorldExamples: [
        'Filtering and sorting large datasets',
        'Aggregating chart data',
        'Computing derived statistics from large arrays',
        'Building a search index from raw data',
      ],
      interviewQuestions: [
        'What does useMemo do and when should you use it?',
        'What is the difference between useMemo and React.memo?',
        'Why does useMemo with an empty dependency array still run once?',
      ],
    },
  },
  {
    available: true,
    component: UseCallbackExperiment,
    meta: {
      id: 'use-callback',
      category: 'performance',
      title: 'useCallback',
      shortDescription: 'Stable function references to prevent unnecessary child re-renders',
      difficulty: 'intermediate',
      concepts: ['function identity', 'reference equality', 'memoization', 'dependency array'],
      reactApis: ['useCallback', 'React.memo'],
      problem: 'Functions are re-created on every render. When passed to memoized children, new function references defeat the memoization.',
      whyItExists: 'useCallback returns the same function reference between renders unless dependencies change.',
      mentalModel: 'useCallback is useMemo for functions: "only give me a new function if these deps changed".',
      whenToUse: [
        'Functions passed as props to React.memo-wrapped children',
        'Functions used as useEffect dependencies',
        'Event handlers in performance-critical lists',
      ],
      whenNotToUse: [
        'Functions not passed to children',
        'Functions that recreate on every render regardless',
        'Simple event handlers in normal components',
        'Premature optimization',
      ],
      commonMistakes: [
        'Using useCallback everywhere by default',
        'Wrong dependency arrays causing stale function logic',
        'Not pairing with React.memo on child components',
        'Using useCallback for functions only used internally',
      ],
      realWorldExamples: [
        'List row click handlers passed to memoized row components',
        'Submit handlers passed to memoized form fields',
        'Event callbacks passed to third-party components',
      ],
      interviewQuestions: [
        'What is the relationship between useCallback and React.memo?',
        'What happens if you forget a dependency in useCallback?',
        'Is useCallback always beneficial?',
      ],
    },
  },

  // ── CONCURRENCY ────────────────────────────────────────────
  {
    available: true,
    component: StartTransitionExperiment,
    meta: {
      id: 'start-transition',
      category: 'concurrency',
      title: 'startTransition / useTransition',
      shortDescription: 'Mark non-urgent updates as transitions to keep UI responsive',
      difficulty: 'advanced',
      concepts: ['concurrent rendering', 'transitions', 'priority', 'interruptibility', 'pending state'],
      reactApis: ['startTransition', 'useTransition'],
      problem: 'Updating a large dataset causes the input to feel sluggish because React blocks on the expensive re-render.',
      whyItExists: 'Transitions let you tell React: this update is non-urgent. React can interrupt it to handle more urgent updates (like typing) first.',
      mentalModel: 'Without transitions: urgent + non-urgent updates block each other. With transitions: urgent updates run immediately; non-urgent updates can be interrupted and retried.',
      whenToUse: [
        'Search/filter over large datasets',
        'Tab/page navigation with heavy rendering',
        'Heavy chart/visualization updates',
        'Any state update that is "non-urgent UI response"',
      ],
      whenNotToUse: [
        'Urgent UI updates (typing, clicking, direct interaction)',
        'Network requests — transitions do not speed up async work',
        'Everything — overuse defeats the purpose',
      ],
      commonMistakes: [
        'Thinking transitions make expensive code faster — they do not',
        'Using startTransition for data fetching',
        'Wrapping every setState in startTransition',
        'Confusing isPending with loading state from async work',
      ],
      realWorldExamples: [
        'Search-as-you-type with large datasets',
        'Navigation between heavy pages',
        'Real-time filter UI',
        'Heavy chart update while user continues interacting',
      ],
      interviewQuestions: [
        'What does startTransition do?',
        'Does startTransition make expensive rendering faster?',
        'What is the difference between startTransition and setTimeout?',
      ],
    },
  },
  {
    available: true,
    component: UseDeferredValueExperiment,
    meta: {
      id: 'use-deferred-value',
      category: 'concurrency',
      title: 'useDeferredValue',
      shortDescription: 'Defer a value to deprioritize expensive renders derived from it',
      difficulty: 'advanced',
      concepts: ['deferred value', 'concurrent rendering', 'debounce vs defer', 'stale rendering'],
      reactApis: ['useDeferredValue'],
      problem: 'Controlled input feeding an expensive component causes lag on every keystroke.',
      whyItExists: 'useDeferredValue tells React: "render this value, but if a higher-priority update comes in, you can defer the render using this value until idle".',
      mentalModel: 'useDeferredValue is like startTransition for values you do not own. The deferred value may lag behind the actual value when React is busy.',
      whenToUse: [
        'When you do not control the state setter (received as a prop)',
        'Expensive renders derived from fast-changing input values',
        'Same scenarios as startTransition but for values not state updates',
      ],
      whenNotToUse: [
        'As a debounce replacement — it is not',
        'When you control the state — use startTransition instead',
        'For network requests',
      ],
      commonMistakes: [
        'Confusing useDeferredValue with debounce',
        'Using when startTransition is more appropriate',
        'Not rendering both actual and deferred versions (causes full replacement instead of interruption)',
      ],
      realWorldExamples: [
        'Search input connected to expensive result list',
        'Slider connected to expensive visualization',
        'Text editor with expensive syntax highlighting',
      ],
      interviewQuestions: [
        'What is the difference between useDeferredValue and debounce?',
        'When would you use useDeferredValue vs useTransition?',
        'What does "deferred" mean in terms of React\'s concurrent rendering?',
      ],
    },
  },
  {
    available: true,
    component: SuspenseExperiment,
    meta: {
      id: 'suspense',
      category: 'concurrency',
      title: 'Suspense',
      shortDescription: 'Declarative loading states and coordinated async rendering',
      difficulty: 'advanced',
      concepts: ['suspense', 'loading boundaries', 'async rendering', 'waterfall', 'parallel loading'],
      reactApis: ['Suspense', 'lazy'],
      problem: 'Without Suspense, components must manage their own loading states with useState, causing loading UI inconsistencies and prop drilling.',
      whyItExists: 'Suspense lets components declare "I am waiting for something" and React shows a fallback until ready, coordinated at the boundary level.',
      mentalModel: 'Suspense is a try/catch for async rendering. A component "throws" a promise (via data library integration). React catches it and shows the fallback until the promise resolves.',
      whenToUse: [
        'Code splitting with React.lazy',
        'Data fetching with Suspense-enabled libraries (React Query, Relay)',
        'Coordinating multiple async sections independently',
      ],
      whenNotToUse: [
        'Direct useEffect-based data fetching (not Suspense-compatible)',
        'When fine-grained loading control is needed per field',
      ],
      commonMistakes: [
        'Putting Suspense boundary too high (blocks large UI areas)',
        'Putting Suspense boundary too low (no coordination benefit)',
        'Using with non-Suspense-enabled data libraries',
      ],
      realWorldExamples: [
        'Route-level code splitting',
        'Dashboard with independently loading widgets',
        'Progressive profile page loading',
      ],
      interviewQuestions: [
        'How does Suspense work mechanically?',
        'What is the difference between a single Suspense boundary and multiple boundaries?',
        'What does it mean for a data library to be "Suspense-compatible"?',
      ],
    },
  },

  // ── BROWSER ────────────────────────────────────────────────
  {
    available: true,
    component: DomIntegrationExperiment,
    meta: {
      id: 'dom-integration',
      category: 'browser',
      title: 'DOM Integration',
      shortDescription: 'Bridging React\'s declarative model with imperative browser APIs',
      difficulty: 'intermediate',
      concepts: ['refs', 'focus', 'scroll', 'measurement', 'declarative vs imperative'],
      reactApis: ['useRef', 'useEffect', 'useLayoutEffect'],
      problem: 'Browser APIs (focus, scroll, selection, measurement) are imperative. React is declarative. Combining them requires care.',
      whyItExists: 'React provides refs and effect hooks specifically for imperative DOM interactions.',
      mentalModel: 'React owns the DOM declaratively. Refs give you escape hatches to imperatively interact with specific DOM nodes when needed.',
      whenToUse: [
        'Focus management after navigation',
        'Scroll position manipulation',
        'DOM measurements (getBoundingClientRect)',
        'Integrating browser selection APIs',
      ],
      whenNotToUse: [
        'For things React can handle declaratively',
        'Bypassing React rendering for visual updates',
      ],
      commonMistakes: [
        'Mutating DOM outside React\'s control (causes conflicts)',
        'Reading DOM in render phase',
        'Not cleaning up event listeners added via refs',
      ],
      realWorldExamples: [
        'Modal focus trap',
        'Infinite scroll measurement',
        'Textarea auto-resize',
        'Canvas drawing integration',
      ],
      interviewQuestions: [
        'When should you use a ref vs state for DOM interaction?',
        'What happens if you directly mutate the DOM outside React?',
      ],
    },
  },
  {
    available: true,
    component: ThirdPartyIntegrationExperiment,
    meta: {
      id: 'third-party-integration',
      category: 'browser',
      title: 'Third-Party Integration',
      shortDescription: 'Synchronizing React lifecycle with imperative external widgets',
      difficulty: 'advanced',
      concepts: ['effects', 'cleanup', 'lifecycle', 'external systems', 'synchronization'],
      reactApis: ['useEffect', 'useRef', 'useLayoutEffect'],
      problem: 'Imperative libraries (charts, maps, rich text editors) have their own lifecycle: initialize, update, destroy. Syncing with React lifecycle is error-prone.',
      whyItExists: 'useEffect was designed for exactly this: synchronizing React with external systems.',
      mentalModel: 'Effect lifecycle maps to widget lifecycle: setup → widget.initialize(), cleanup → widget.destroy(), deps change → widget.update().',
      whenToUse: [
        'Initializing chart libraries',
        'Integrating map libraries',
        'Rich text editors (Quill, CodeMirror, Monaco)',
        'D3.js visualizations',
        'Any imperative external library',
      ],
      whenNotToUse: [
        'Pure React-to-React communication — use state/context/props',
        'Data fetching in most cases — use a dedicated library',
      ],
      commonMistakes: [
        'Not providing cleanup (causes memory leaks)',
        'Re-initializing instead of updating when deps change',
        'Initializing in wrong effect — useLayoutEffect vs useEffect',
      ],
      realWorldExamples: [
        'Integrating Chart.js or Recharts',
        'Leaflet/Mapbox map integration',
        'Monaco editor in VS Code web',
        'Stripe.js payment elements',
      ],
      interviewQuestions: [
        'How do you safely integrate an imperative library into React?',
        'Why is cleanup critical in effects used for third-party libraries?',
        'What happens if you initialize a chart library without cleanup?',
      ],
    },
  },
];

// ── HELPERS ────────────────────────────────────────────────────────────────

export const CATEGORIES: ExperimentCategory[] = [
  'rendering',
  'hooks',
  'concurrency',
  'performance',
  'state',
  'browser',
];

export type ExperimentCategory = import('../types').ExperimentCategory;

export function getExperimentById(id: string): RegistryEntry | undefined {
  return experimentRegistry.find(e => e.meta.id === id);
}

export function getExperimentsByCategory(category: ExperimentCategory): RegistryEntry[] {
  return experimentRegistry.filter(e => e.meta.category === category);
}

export function searchExperiments(query: string): RegistryEntry[] {
  const q = query.toLowerCase();
  return experimentRegistry.filter(e => {
    const { meta } = e;
    return (
      meta.title.toLowerCase().includes(q) ||
      meta.shortDescription.toLowerCase().includes(q) ||
      meta.category.toLowerCase().includes(q) ||
      meta.concepts.some(c => c.toLowerCase().includes(q)) ||
      meta.reactApis.some(a => a.toLowerCase().includes(q))
    );
  });
}

export const CATEGORY_LABELS: Record<ExperimentCategory, string> = {
  rendering: 'Rendering',
  hooks: 'Hooks',
  concurrency: 'Concurrency',
  performance: 'Performance',
  state: 'State',
  browser: 'Browser',
};

export const CATEGORY_ICONS: Record<ExperimentCategory, string> = {
  rendering: '⚡',
  hooks: '🪝',
  concurrency: '🔀',
  performance: '🚀',
  state: '📦',
  browser: '🌐',
};

export const CATEGORY_COLORS: Record<ExperimentCategory, string> = {
  rendering: 'text-blue-400',
  hooks: 'text-purple-400',
  concurrency: 'text-green-400',
  performance: 'text-orange-400',
  state: 'text-yellow-400',
  browser: 'text-cyan-400',
};
