// ============================================================
// Core types for React Under The Hood
// ============================================================

export type Difficulty = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export type ExperimentCategory =
  | 'rendering'
  | 'hooks'
  | 'concurrency'
  | 'performance'
  | 'state'
  | 'browser';

export interface ExperimentMeta {
  id: string;
  category: ExperimentCategory;
  title: string;
  shortDescription: string;
  difficulty: Difficulty;
  concepts: string[];
  reactApis: string[];
  problem: string;
  whyItExists: string;
  mentalModel: string;
  whenToUse: string[];
  whenNotToUse: string[];
  commonMistakes: string[];
  realWorldExamples: string[];
  interviewQuestions: string[];
}

export interface EventLogEntry {
  id: string;
  timestamp: number;
  label: string;
  type: 'event' | 'state' | 'render' | 'commit' | 'effect' | 'info' | 'warning';
}

export interface MetricValue {
  label: string;
  value: string | number;
  unit?: string;
  highlight?: boolean;
  trend?: 'up' | 'down' | 'neutral';
}

export type LifecyclePhase =
  | 'trigger'
  | 'render'
  | 'reconcile'
  | 'commit'
  | 'layout-effect'
  | 'paint'
  | 'passive-effect'
  | 'idle';

export interface ExperimentRegistry {
  meta: ExperimentMeta;
  component: React.LazyExoticComponent<React.ComponentType>;
}

// Re-export React so consuming modules can import it together
import type React from 'react';
