import { cn } from '../../utils/cn';
import type { MetricValue } from '../../types';

interface MetricsPanelProps {
  metrics: MetricValue[];
  className?: string;
  columns?: 2 | 3 | 4;
}

export function MetricsPanel({ metrics, className, columns = 3 }: MetricsPanelProps) {
  const colClass = { 2: 'grid-cols-2', 3: 'grid-cols-2 sm:grid-cols-3', 4: 'grid-cols-2 sm:grid-cols-4' }[columns];

  return (
    <div className={cn(`grid gap-2 ${colClass}`, className)}>
      {metrics.map((metric, i) => (
        <MetricCard key={i} metric={metric} />
      ))}
    </div>
  );
}

function MetricCard({ metric }: { metric: MetricValue }) {
  return (
    <div className={cn(
      'flex flex-col gap-1 p-3 rounded-lg border transition-all duration-200',
      metric.highlight
        ? 'border-[var(--color-accent)]/40 bg-[var(--color-accent-dim)]'
        : 'border-[var(--color-border)] bg-[var(--color-bg-elevated)]',
    )}>
      <span className="text-xs text-[var(--color-text-muted)] font-medium uppercase tracking-wider">
        {metric.label}
      </span>
      <div className="flex items-baseline gap-1">
        <span className={cn(
          'text-2xl font-bold font-mono tabular-nums leading-none',
          metric.highlight ? 'text-[var(--color-accent)]' : 'text-[var(--color-text-primary)]',
        )}>
          {metric.value}
        </span>
        {metric.unit && (
          <span className="text-xs text-[var(--color-text-muted)]">{metric.unit}</span>
        )}
        {metric.trend && (
          <span className={cn(
            'text-xs ml-auto',
            metric.trend === 'up' && 'text-emerald-400',
            metric.trend === 'down' && 'text-red-400',
            metric.trend === 'neutral' && 'text-[var(--color-text-muted)]',
          )}>
            {metric.trend === 'up' ? '↑' : metric.trend === 'down' ? '↓' : '→'}
          </span>
        )}
      </div>
    </div>
  );
}

// Convenience: single metric display
interface MetricBadgeProps {
  label: string;
  value: string | number;
  highlight?: boolean;
}

export function MetricBadge({ label, value, highlight }: MetricBadgeProps) {
  return (
    <div className={cn(
      'inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border font-mono text-sm',
      highlight
        ? 'border-[var(--color-accent)]/40 bg-[var(--color-accent-dim)] text-[var(--color-accent)]'
        : 'border-[var(--color-border)] bg-[var(--color-bg-elevated)] text-[var(--color-text-secondary)]',
    )}>
      <span className="text-xs text-[var(--color-text-muted)]">{label}</span>
      <span className="font-bold">{value}</span>
    </div>
  );
}
