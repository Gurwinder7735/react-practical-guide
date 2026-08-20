import { useRef, useEffect } from 'react';
import { cn } from '../../utils/cn';
import { Button } from '../ui/Button';
import type { EventLogEntry } from '../../types';

const TYPE_STYLES: Record<EventLogEntry['type'], string> = {
  event: 'text-blue-400',
  state: 'text-purple-400',
  render: 'text-amber-400',
  commit: 'text-[var(--color-accent)]',
  effect: 'text-cyan-400',
  info: 'text-[var(--color-text-secondary)]',
  warning: 'text-orange-400',
};

const TYPE_DOTS: Record<EventLogEntry['type'], string> = {
  event: 'bg-blue-400',
  state: 'bg-purple-400',
  render: 'bg-amber-400',
  commit: 'bg-[var(--color-accent)]',
  effect: 'bg-cyan-400',
  info: 'bg-white/30',
  warning: 'bg-orange-400',
};

interface EventTimelineProps {
  entries: EventLogEntry[];
  onClear: () => void;
  className?: string;
  maxHeight?: string;
}

export function EventTimeline({ entries, onClear, className, maxHeight = '280px' }: EventTimelineProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new entries
  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [entries]);

  return (
    <div className={cn('flex flex-col', className)}>
      <div className="flex items-center justify-between px-3 py-2 border-b border-[var(--color-border)]">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-mono text-[var(--color-text-secondary)]">EVENT TIMELINE</span>
          <span className="text-xs text-[var(--color-text-muted)] font-mono">({entries.length})</span>
        </div>
        <Button size="sm" variant="ghost" onClick={onClear} className="text-xs">
          Clear
        </Button>
      </div>

      <div
        ref={scrollRef}
        className="overflow-y-auto font-mono text-xs"
        style={{ maxHeight }}
      >
        {entries.length === 0 ? (
          <div className="px-3 py-6 text-center text-[var(--color-text-muted)]">
            No events yet. Interact with the experiment above.
          </div>
        ) : (
          <div className="divide-y divide-[var(--color-border-subtle)]">
            {entries.map((entry, i) => (
              <div
                key={entry.id}
                className={cn(
                  'flex items-start gap-2.5 px-3 py-1.5 hover:bg-white/3 transition-colors',
                  i === entries.length - 1 && 'animate-[fadeIn_0.2s_ease-in]',
                )}
              >
                <span className="text-[var(--color-text-muted)] text-[10px] pt-0.5 shrink-0 tabular-nums">
                  {new Date(entry.timestamp).toLocaleTimeString('en', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}.{String(new Date(entry.timestamp).getMilliseconds()).padStart(3, '0')}
                </span>
                <span className={cn('w-1.5 h-1.5 rounded-full mt-1.5 shrink-0', TYPE_DOTS[entry.type])} />
                <span className={cn('leading-5', TYPE_STYLES[entry.type])}>{entry.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
