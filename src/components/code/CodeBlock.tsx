import { useState, useCallback } from 'react';
import { cn } from '../../utils/cn';
import { Button } from '../ui/Button';

// Simple hand-rolled syntax highlighter for TSX/JSX
// Handles: keywords, strings, comments, numbers, JSX tags, function names, types

interface TokenizerRule {
  pattern: RegExp;
  className: string;
}

const RULES: TokenizerRule[] = [
  { pattern: /\/\/[^\n]*/g, className: 'token-comment' },
  { pattern: /\/\*[\s\S]*?\*\//g, className: 'token-comment' },
  { pattern: /(["'`])(?:\\.|(?!\1)[^\\])*?\1/g, className: 'token-string' },
  { pattern: /\b(import|export|from|default|const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|new|class|extends|typeof|instanceof|void|null|undefined|true|false|async|await|try|catch|finally|throw|this|super|of|in|type|interface|enum|implements|abstract|readonly|as|is|keyof|never|any|unknown)\b/g, className: 'token-keyword' },
  { pattern: /\b(React|useState|useEffect|useRef|useMemo|useCallback|useLayoutEffect|useImperativeHandle|useSyncExternalStore|useTransition|useDeferredValue|flushSync|startTransition|Suspense|StrictMode|memo|forwardRef|createContext|useContext|useReducer|useId|use)\b/g, className: 'token-function' },
  { pattern: /\b(number|string|boolean|object|void|never|any|unknown|Record|Array|Promise|Set|Map)\b/g, className: 'token-type' },
  { pattern: /\b\d+(\.\d+)?\b/g, className: 'token-number' },
  { pattern: /<\/?[A-Za-z][A-Za-z0-9.]*(?:\s|\/|>)/g, className: 'token-jsx-tag' },
  { pattern: /\b[a-z][a-zA-Z0-9]*(?=\s*\()/g, className: 'token-function' },
  { pattern: /[+\-*/%=<>!&|^~?:]+/g, className: 'token-operator' },
];

function tokenize(code: string): React.ReactNode[] {
  // Find all tokens and their positions
  const tokens: { start: number; end: number; className: string }[] = [];
  const covered = new Set<number>();

  for (const rule of RULES) {
    rule.pattern.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = rule.pattern.exec(code)) !== null) {
      const start = match.index;
      const end = start + match[0].length;
      // Skip if any char is already covered
      let overlap = false;
      for (let i = start; i < end; i++) {
        if (covered.has(i)) { overlap = true; break; }
      }
      if (!overlap) {
        tokens.push({ start, end, className: rule.className });
        for (let i = start; i < end; i++) covered.add(i);
      }
    }
  }

  tokens.sort((a, b) => a.start - b.start);

  const result: React.ReactNode[] = [];
  let pos = 0;
  for (const token of tokens) {
    if (pos < token.start) {
      result.push(<span key={`plain-${pos}`} className="token-plain">{code.slice(pos, token.start)}</span>);
    }
    result.push(
      <span key={`token-${token.start}`} className={token.className}>
        {code.slice(token.start, token.end)}
      </span>
    );
    pos = token.end;
  }
  if (pos < code.length) {
    result.push(<span key={`plain-end`} className="token-plain">{code.slice(pos)}</span>);
  }
  return result;
}

interface CodeBlockProps {
  code: string;
  language?: string;
  title?: string;
  showLineNumbers?: boolean;
  highlightLines?: number[];
  className?: string;
  maxHeight?: string;
}

export function CodeBlock({
  code,
  language = 'tsx',
  title,
  showLineNumbers = true,
  highlightLines = [],
  className,
  maxHeight = '400px',
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [code]);

  const lines = code.split('\n');
  const highlightSet = new Set(highlightLines);

  return (
    <div className={cn('rounded-xl border border-[var(--color-border)] bg-[#0d0d14] overflow-hidden shadow-sm', className)}>
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-[var(--color-border)] bg-[var(--color-bg-surface)]">
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
            <div className="w-2.5 h-2.5 rounded-full bg-amber-500/60" />
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/60" />
          </div>
          {title && <span className="text-xs text-[var(--color-text-muted)] font-mono">{title}</span>}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-[var(--color-text-muted)] uppercase tracking-wider">{language}</span>
          <Button size="sm" variant="ghost" onClick={handleCopy} className="text-xs gap-1.5">
            {copied ? '✓ Copied' : 'Copy'}
          </Button>
        </div>
      </div>

      {/* Code */}
      <div className="overflow-auto" style={{ maxHeight }}>
        <pre className="p-5 text-[13px] leading-6 font-mono min-w-max">
          {lines.map((line, i) => (
            <div
              key={i}
              className={cn(
                'flex gap-4',
                highlightSet.has(i + 1) && 'bg-[var(--color-accent-dim)] -mx-4 px-4 border-l-2 border-[var(--color-accent)]',
              )}
            >
              {showLineNumbers && (
                <span className="text-[var(--color-text-muted)] select-none text-right tabular-nums" style={{ minWidth: '2ch' }}>
                  {i + 1}
                </span>
              )}
              <span>{tokenize(line)}</span>
            </div>
          ))}
        </pre>
      </div>
    </div>
  );
}

import type React from 'react';
