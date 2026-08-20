import { cn } from '../../utils/cn';
import type { LifecyclePhase } from '../../types';

interface LifecycleVisualizerProps {
  activePhase?: LifecyclePhase;
  variant?: 'default' | 'flush-sync';
  className?: string;
}

interface PhaseStep {
  id: LifecyclePhase;
  label: string;
  sublabel?: string;
  note?: string;
}

const DEFAULT_PHASES: PhaseStep[] = [
  { id: 'trigger', label: 'Trigger', sublabel: 'event / setState / prop' },
  { id: 'render', label: 'Render', sublabel: 'Component functions called' },
  { id: 'reconcile', label: 'Reconcile', sublabel: 'Diff virtual → previous' },
  { id: 'commit', label: 'Commit', sublabel: 'DOM mutations applied' },
  { id: 'layout-effect', label: 'Layout Effects', sublabel: 'useLayoutEffect fires' },
  { id: 'paint', label: 'Browser Paint', sublabel: 'User sees update' },
  { id: 'passive-effect', label: 'Passive Effects', sublabel: 'useEffect fires' },
];

const PHASE_COLORS: Record<LifecyclePhase, string> = {
  trigger: 'border-blue-500 bg-blue-500/15 text-blue-300',
  render: 'border-purple-500 bg-purple-500/15 text-purple-300',
  reconcile: 'border-indigo-500 bg-indigo-500/15 text-indigo-300',
  commit: 'border-[var(--color-accent)] bg-[var(--color-accent-dim)] text-[var(--color-accent)]',
  'layout-effect': 'border-amber-500 bg-amber-500/15 text-amber-300',
  paint: 'border-emerald-500 bg-emerald-500/15 text-emerald-300',
  'passive-effect': 'border-cyan-500 bg-cyan-500/15 text-cyan-300',
  idle: 'border-white/10 bg-white/3 text-[var(--color-text-muted)]',
};

const PHASE_INACTIVE = 'border-white/8 bg-white/3 text-[var(--color-text-muted)]';

export function LifecycleVisualizer({ activePhase, variant: _variant = 'default', className }: LifecycleVisualizerProps) {
  return (
    <div className={cn('', className)}>
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xs font-mono text-[var(--color-text-muted)] uppercase tracking-wider">Simplified Mental Model</span>
        <span className="px-1.5 py-0.5 rounded text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/20">not exact React internals</span>
      </div>
      <div className="flex flex-col gap-0">
        {DEFAULT_PHASES.map((phase, i) => {
          const isActive = activePhase === phase.id;
          return (
            <div key={phase.id} className="flex items-stretch gap-3">
              {/* Connector line */}
              <div className="flex flex-col items-center w-5 flex-shrink-0">
                <div className={cn(
                  'w-3 h-3 rounded-full border-2 flex-shrink-0 transition-all duration-300',
                  isActive ? PHASE_COLORS[phase.id].split(' ')[0] + ' ' + PHASE_COLORS[phase.id].split(' ')[1] : 'border-white/15 bg-white/5',
                )} />
                {i < DEFAULT_PHASES.length - 1 && (
                  <div className={cn(
                    'w-px flex-1 min-h-3 transition-colors duration-300',
                    isActive ? 'bg-white/30' : 'bg-white/10',
                  )} />
                )}
              </div>
              {/* Phase content */}
              <div className={cn(
                'flex-1 mb-2 px-3 py-2 rounded-lg border text-sm transition-all duration-300',
                isActive ? PHASE_COLORS[phase.id] : PHASE_INACTIVE,
              )}>
                <div className="font-medium leading-tight">{phase.label}</div>
                {phase.sublabel && (
                  <div className="text-xs opacity-70 mt-0.5">{phase.sublabel}</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
