import { Suspense, useState } from 'react';
import { ExperimentSection, InfoBlock } from '../../components/experiment/ExperimentPage';
import { Button } from '../../components/ui/Button';
import { CodeBlock } from '../../components/code/CodeBlock';

function createResource<T>(promise: Promise<T>) {
  let status: 'pending' | 'success' | 'error' = 'pending';
  let result: T;
  let error: unknown;
  const suspender = promise.then(
    r => { status = 'success'; result = r; },
    e => { status = 'error'; error = e; },
  );
  return {
    read(): T {
      if (status === 'pending') throw suspender;
      if (status === 'error') throw error;
      return result!;
    },
  };
}

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

function createDashboardResources(_key: number) {
  return {
    profile: createResource(sleep(800).then(() => ({ name: 'Alice Johnson', role: 'Engineer', avatar: '👩‍💻' }))),
    analytics: createResource(sleep(1500).then(() => ({ views: 12483, growth: '+23%', sessions: 4201 }))),
    recommendations: createResource(sleep(2200).then(() => ([
      { id: 1, title: 'Optimize bundle size', priority: 'high' },
      { id: 2, title: 'Add E2E tests', priority: 'medium' },
      { id: 3, title: 'Update dependencies', priority: 'low' },
    ]))),
  };
}

function ProfileCard({ resource }: { resource: ReturnType<typeof createDashboardResources>['profile'] }) {
  const data = resource.read();
  return (
    <div className="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] space-y-2">
      <div className="text-3xl">{data.avatar}</div>
      <div className="font-semibold text-[var(--color-text-primary)]">{data.name}</div>
      <div className="text-sm text-[var(--color-text-muted)]">{data.role}</div>
      <div className="text-xs text-emerald-400 font-mono">✓ Loaded</div>
    </div>
  );
}

function AnalyticsCard({ resource }: { resource: ReturnType<typeof createDashboardResources>['analytics'] }) {
  const data = resource.read();
  return (
    <div className="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] space-y-3">
      <div className="font-semibold text-[var(--color-text-primary)]">Analytics</div>
      <div className="grid grid-cols-3 gap-2 text-center">
        <div><div className="text-2xl font-bold font-mono text-[var(--color-accent)]">{data.views.toLocaleString()}</div><div className="text-xs text-[var(--color-text-muted)]">Views</div></div>
        <div><div className="text-2xl font-bold font-mono text-emerald-400">{data.growth}</div><div className="text-xs text-[var(--color-text-muted)]">Growth</div></div>
        <div><div className="text-2xl font-bold font-mono text-blue-400">{data.sessions.toLocaleString()}</div><div className="text-xs text-[var(--color-text-muted)]">Sessions</div></div>
      </div>
    </div>
  );
}

function RecommendationsCard({ resource }: { resource: ReturnType<typeof createDashboardResources>['recommendations'] }) {
  const data = resource.read();
  const colors = { high: 'text-red-400', medium: 'text-amber-400', low: 'text-emerald-400' };
  return (
    <div className="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-surface)] space-y-2">
      <div className="font-semibold text-[var(--color-text-primary)]">Recommendations</div>
      {data.map(item => (
        <div key={item.id} className="flex items-center justify-between text-sm">
          <span className="text-[var(--color-text-secondary)]">{item.title}</span>
          <span className={`text-xs font-mono ${colors[item.priority as keyof typeof colors]}`}>{item.priority}</span>
        </div>
      ))}
    </div>
  );
}

function SkeletonCard({ height = 'h-32' }: { height?: string }) {
  return (
    <div className={`${height} rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)] animate-pulse flex flex-col gap-2 p-4`}>
      <div className="h-3 bg-white/8 rounded w-1/3" />
      <div className="h-3 bg-white/5 rounded w-2/3" />
      <div className="h-3 bg-white/5 rounded w-1/2" />
    </div>
  );
}

const CODE = `// Each section has its OWN Suspense boundary
// They load independently — no waterfall

<Suspense fallback={<ProfileSkeleton />}>
  <ProfileCard resource={resources.profile} />
</Suspense>

<Suspense fallback={<AnalyticsSkeleton />}>
  <AnalyticsCard resource={resources.analytics} />
</Suspense>

// vs ONE boundary for all — blocks entire dashboard
<Suspense fallback={<FullDashboardSkeleton />}>
  <ProfileCard resource={resources.profile} />
  <AnalyticsCard resource={resources.analytics} />
  <RecommendationsCard resource={resources.recommendations} />
</Suspense>`;

export default function SuspenseExperiment() {
  const [key, setKey] = useState(0);
  const [useSingleBoundary, setUseSingleBoundary] = useState(false);
  const [resources] = useState(() => createDashboardResources(0));
  const [currentResources, setCurrentResources] = useState(resources);

  const reload = () => {
    setKey(k => k + 1);
    setCurrentResources(createDashboardResources(Date.now()));
  };

  return (
    <div className="space-y-6">
      <div className="p-4 rounded-xl border border-[var(--color-accent)]/25 bg-[var(--color-accent-dim)]">
        <p className="text-sm text-[var(--color-text-secondary)]">
          This dashboard has three sections with different load times (800ms, 1.5s, 2.2s).
          Click Reload to restart loading. Toggle between one boundary vs independent boundaries.
        </p>
      </div>

      <ExperimentSection title="Suspense Dashboard" icon="🧪">
        <div className="flex gap-2 mb-4 flex-wrap">
          <Button onClick={reload} variant="primary">Reload Dashboard</Button>
          <Button onClick={() => setUseSingleBoundary(b => !b)} variant="secondary">
            {useSingleBoundary ? '→ Use Independent Boundaries' : '→ Use Single Boundary'}
          </Button>
          <div className="text-xs font-mono text-[var(--color-text-muted)] self-center">
            Mode: {useSingleBoundary ? 'Single boundary (all-or-nothing)' : 'Independent boundaries'}
          </div>
        </div>

        <div key={key} className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {useSingleBoundary ? (
            <Suspense fallback={<><SkeletonCard /><SkeletonCard /><SkeletonCard /></>}>
              <ProfileCard resource={currentResources.profile} />
              <AnalyticsCard resource={currentResources.analytics} />
              <RecommendationsCard resource={currentResources.recommendations} />
            </Suspense>
          ) : (
            <>
              <Suspense fallback={<SkeletonCard />}>
                <ProfileCard resource={currentResources.profile} />
              </Suspense>
              <Suspense fallback={<SkeletonCard />}>
                <AnalyticsCard resource={currentResources.analytics} />
              </Suspense>
              <Suspense fallback={<SkeletonCard />}>
                <RecommendationsCard resource={currentResources.recommendations} />
              </Suspense>
            </>
          )}
        </div>
      </ExperimentSection>

      <ExperimentSection title="Code" icon="💻">
        <CodeBlock code={CODE} title="suspense.tsx" />
      </ExperimentSection>

      <ExperimentSection title="Understanding Suspense" icon="🧠">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <InfoBlock title="How Suspense works" icon="🔄" items={[
            'A Suspense-enabled data source "throws" a Promise when not ready',
            'React catches the promise at the nearest Suspense boundary',
            'React renders the fallback while waiting',
            'When the promise resolves, React retries rendering',
          ]} />
          <InfoBlock title="Single vs multiple boundaries" icon="🎯" items={[
            'Single boundary: all-or-nothing — one slow section delays everything',
            'Multiple boundaries: independent — each loads and reveals individually',
            'Multiple boundaries give a "progressive reveal" experience',
            'Single boundary is simpler but less granular',
          ]} />
          <InfoBlock title="When to use Suspense" icon="✅" variant="success" items={[
            'Code splitting with React.lazy',
            'Data fetching with Suspense-enabled libraries (React Query, Relay)',
            'Dashboard widgets that load independently',
            'Progressive loading of non-critical content',
          ]} />
          <InfoBlock title="Common mistakes" icon="⚠️" variant="warning" items={[
            'useEffect data fetching is NOT Suspense-compatible',
            'Suspense boundary too high — large UI sections blocked',
            'Suspense boundary too low — loses coordination benefit',
            'Using without a Suspense-aware data library',
          ]} />
        </div>
      </ExperimentSection>
    </div>
  );
}
