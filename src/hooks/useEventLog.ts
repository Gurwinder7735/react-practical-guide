import { useState, useCallback, useRef } from 'react';
import type { EventLogEntry } from '../types';
import { uid, formatTimestamp } from '../utils/format';

export function useEventLog(maxEntries = 100) {
  const [entries, setEntries] = useState<EventLogEntry[]>([]);
  const countRef = useRef(0);

  const addEntry = useCallback((
    label: string,
    type: EventLogEntry['type'] = 'info',
  ) => {
    countRef.current += 1;
    const entry: EventLogEntry = {
      id: uid(),
      timestamp: Date.now(),
      label,
      type,
    };
    setEntries(prev => {
      const next = [...prev, entry];
      return next.length > maxEntries ? next.slice(next.length - maxEntries) : next;
    });
  }, [maxEntries]);

  const clear = useCallback(() => {
    setEntries([]);
    countRef.current = 0;
  }, []);

  // Returns a formatted string for the timestamp column
  const format = formatTimestamp;

  return { entries, addEntry, clear, format };
}
