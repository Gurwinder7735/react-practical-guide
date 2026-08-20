import { Suspense } from 'react';
import { cn } from '../../utils/cn';
import { Badge, DifficultyBadge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Breadcrumb } from '../layout/Header';
import { CATEGORY_LABELS, CATEGORY_ICONS } from '../../data/experimentRegistry';
import type { ExperimentMeta } from '../../types';

interface ExperimentPageProps {
  meta: ExperimentMeta;
  onHome: () => void;
  children: React.ReactNode;
}

export function ExperimentPage({ meta, onHome, children }: ExperimentPageProps) {
  return (
    <div className="flex flex-col min-h-full">
      {/* Breadcrumb header */}
      <div className="px-6 py-4 border-b border-[var(--color-border)] bg-[var(--color-bg-surface)] shrink-0">
        <Breadcrumb
          items={[
            { label: 'Home', onClick: onHome },
            { label: CATEGORY_LABELS[meta.category] },
            { label: meta.title },
          ]}
        />
        <div className="mt-3 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xl">{CATEGORY_ICONS[meta.category]}</span>
              <h1 className="text-2xl font-bold text-[var(--color-text-primary)] font-mono">
                {meta.title}
              </h1>
            </div>
            <p className="text-[var(--color-text-secondary)] text-sm max-w-2xl">
              {meta.shortDescription}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <DifficultyBadge difficulty={meta.difficulty} />
            <Badge variant="category">{CATEGORY_LABELS[meta.category]}</Badge>
            {meta.reactApis.slice(0, 3).map(api => (
              <Badge key={api} variant="api">{api}</Badge>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-6 space-y-6 max-w-7xl mx-auto w-full">
        <Suspense fallback={<ExperimentSkeleton />}>
          {children}
        </Suspense>
      </div>
    </div>
  );
}

// Section wrapper
interface ExperimentSectionProps {
  title: string;
  icon?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
  defaultCollapsed?: boolean;
}

export function ExperimentSection({
  title,
  icon,
  description,
  children,
  className,
}: ExperimentSectionProps) {
  return (
    <section className={cn('', className)}>
      <div className="flex items-start gap-2 mb-3">
        {icon && <span className="text-base mt-0.5">{icon}</span>}
        <div>
          <h2 className="text-base font-semibold text-[var(--color-text-primary)]">{title}</h2>
          {description && (
            <p className="text-sm text-[var(--color-text-muted)] mt-0.5">{description}</p>
          )}
        </div>
      </div>
      {children}
    </section>
  );
}

// Before/After panel
interface BeforeAfterPanelProps {
  beforeLabel?: string;
  afterLabel?: string;
  beforeContent: React.ReactNode;
  afterContent: React.ReactNode;
  className?: string;
}

export function BeforeAfterPanel({
  beforeLabel = 'Without',
  afterLabel = 'With',
  beforeContent,
  afterContent,
  className,
}: BeforeAfterPanelProps) {
  return (
    <div className={cn('grid grid-cols-1 lg:grid-cols-2 gap-4', className)}>
      <div className="flex flex-col">
        <div className="flex items-center gap-2 mb-2">
          <span className="w-2 h-2 rounded-full bg-red-400" />
          <span className="text-sm font-semibold text-red-400">{beforeLabel}</span>
        </div>
        <div className="flex-1 rounded-xl border border-red-500/20 bg-red-500/5 p-4">
          {beforeContent}
        </div>
      </div>
      <div className="flex flex-col">
        <div className="flex items-center gap-2 mb-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span className="text-sm font-semibold text-emerald-400">{afterLabel}</span>
        </div>
        <div className="flex-1 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
          {afterContent}
        </div>
      </div>
    </div>
  );
}

// Control panel
interface ControlPanelProps {
  children?: React.ReactNode;
  onReset?: () => void;
  className?: string;
}

export function ControlPanel({ children, onReset, className }: ControlPanelProps) {
  return (
    <div className={cn(
      'flex flex-wrap items-center gap-3 p-4 rounded-xl bg-[var(--color-bg-elevated)] border border-[var(--color-border)]',
      className,
    )}>
      {children}
      {onReset && (
        <Button variant="ghost" size="sm" onClick={onReset} className="ml-auto text-[var(--color-text-muted)]">
          ↺ Reset
        </Button>
      )}
    </div>
  );
}

// Info blocks
interface InfoBlockProps {
  title: string;
  items: string[];
  variant?: 'default' | 'success' | 'warning' | 'danger';
  icon?: string;
}

export function InfoBlock({ title, items, variant = 'default', icon }: InfoBlockProps) {
  const styles = {
    default: 'border-[var(--color-border)] bg-[var(--color-bg-elevated)]',
    success: 'border-emerald-500/20 bg-emerald-500/5',
    warning: 'border-amber-500/20 bg-amber-500/5',
    danger: 'border-red-500/20 bg-red-500/5',
  };
  const titleStyles = {
    default: 'text-[var(--color-text-primary)]',
    success: 'text-emerald-400',
    warning: 'text-amber-400',
    danger: 'text-red-400',
  };

  return (
    <div className={cn('p-4 rounded-xl border', styles[variant])}>
      <h3 className={cn('text-sm font-semibold mb-2 flex items-center gap-1.5', titleStyles[variant])}>
        {icon && <span>{icon}</span>}
        {title}
      </h3>
      <ul className="space-y-1.5">
        {items.map((item, i) => (
          <li key={i} className="text-sm text-[var(--color-text-secondary)] flex items-start gap-2">
            <span className="mt-1.5 w-1 h-1 rounded-full bg-current flex-shrink-0 opacity-50" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ExperimentSkeleton() {
  return (
    <div className="animate-pulse space-y-4">
      {[120, 200, 160, 300].map((h, i) => (
        <div key={i} className="rounded-xl bg-white/5" style={{ height: h }} />
      ))}
    </div>
  );
}

import type React from 'react';
