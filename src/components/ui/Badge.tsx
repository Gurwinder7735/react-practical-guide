import { cn } from '../../utils/cn';
import type { Difficulty } from '../../types';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'difficulty' | 'category' | 'api' | 'success' | 'warning' | 'danger';
  difficulty?: Difficulty;
  className?: string;
}

const DIFFICULTY_STYLES: Record<Difficulty, string> = {
  beginner: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
  intermediate: 'bg-amber-500/15 text-amber-400 border-amber-500/25',
  advanced: 'bg-red-500/15 text-red-400 border-red-500/25',
  expert: 'bg-purple-500/15 text-purple-400 border-purple-500/25',
};

export function Badge({ children, variant = 'default', difficulty, className }: BadgeProps) {
  const base = 'inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium border font-mono';
  
  const styles = {
    default: 'bg-white/5 text-[var(--color-text-secondary)] border-white/10',
    category: 'bg-[var(--color-accent-dim)] text-[var(--color-accent)] border-[var(--color-accent)]/20',
    api: 'bg-[var(--color-react-dim)] text-[var(--color-react)] border-[var(--color-react)]/20',
    success: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
    warning: 'bg-amber-500/15 text-amber-400 border-amber-500/25',
    danger: 'bg-red-500/15 text-red-400 border-red-500/25',
    difficulty: difficulty ? DIFFICULTY_STYLES[difficulty] : DIFFICULTY_STYLES.beginner,
  };

  return (
    <span className={cn(base, styles[variant], className)}>
      {children}
    </span>
  );
}

interface DifficultyBadgeProps {
  difficulty: Difficulty;
}

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  beginner: '● Beginner',
  intermediate: '●● Intermediate',
  advanced: '●●● Advanced',
  expert: '●●●● Expert',
};

export function DifficultyBadge({ difficulty }: DifficultyBadgeProps) {
  return (
    <Badge variant="difficulty" difficulty={difficulty}>
      {DIFFICULTY_LABELS[difficulty]}
    </Badge>
  );
}

import type React from 'react';
