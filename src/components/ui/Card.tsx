import { cn } from '../../utils/cn';
import type React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  glass?: boolean;
  hover?: boolean;
  onClick?: () => void;
  as?: 'div' | 'section' | 'article';
}

export function Card({ children, className, glass = false, hover = false, onClick, as: Tag = 'div' }: CardProps) {
  return (
    <Tag
      className={cn(
        'rounded-xl border',
        glass
          ? 'bg-white/3 backdrop-blur-sm border-white/8'
          : 'bg-[var(--color-bg-surface)] border-[var(--color-border)]',
        hover && 'transition-all duration-200 cursor-pointer hover:border-[var(--color-border-strong)] hover:bg-[var(--color-bg-elevated)]',
        className,
      )}
      onClick={onClick}
    >
      {children}
    </Tag>
  );
}

interface CardHeaderProps {
  children: React.ReactNode;
  className?: string;
}

export function CardHeader({ children, className }: CardHeaderProps) {
  return (
    <div className={cn('px-4 py-3 border-b border-[var(--color-border)]', className)}>
      {children}
    </div>
  );
}

export function CardBody({ children, className }: CardHeaderProps) {
  return (
    <div className={cn('p-4', className)}>
      {children}
    </div>
  );
}
