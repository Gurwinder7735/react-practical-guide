import { useState } from 'react';
import { cn } from '../../utils/cn';
import type React from 'react';

interface Tab {
  id: string;
  label: string;
  icon?: string;
}

interface TabsProps {
  tabs: Tab[];
  defaultTab?: string;
  onChange?: (id: string) => void;
  children: (activeTab: string) => React.ReactNode;
  className?: string;
}

export function Tabs({ tabs, defaultTab, onChange, children, className }: TabsProps) {
  const [active, setActive] = useState(defaultTab ?? tabs[0]?.id ?? '');

  const handleSelect = (id: string) => {
    setActive(id);
    onChange?.(id);
  };

  return (
    <div className={cn('flex flex-col', className)}>
      <div className="flex gap-0.5 border-b border-[var(--color-border)] px-1" role="tablist">
        {tabs.map(tab => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={active === tab.id}
            onClick={() => handleSelect(tab.id)}
            className={cn(
              'px-4 py-2.5 text-sm font-medium transition-all duration-150 border-b-2 -mb-px focus-visible:outline-2 focus-visible:outline-[var(--color-accent)] focus-visible:outline-offset-1 rounded-t',
              active === tab.id
                ? 'border-[var(--color-accent)] text-[var(--color-text-primary)]'
                : 'border-transparent text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:border-white/20',
            )}
          >
            {tab.icon && <span className="mr-1">{tab.icon}</span>}
            {tab.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="flex-1">
        {children(active)}
      </div>
    </div>
  );
}
