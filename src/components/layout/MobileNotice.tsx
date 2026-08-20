import { useState, useCallback } from 'react';
import { Button } from '../ui/Button';

export function MobileNotice() {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
    }
  }, []);

  return (
    <div className="fixed inset-0 z-50 lg:hidden flex flex-col items-center justify-center p-6 bg-[var(--color-bg-base)] text-center select-none overflow-y-auto">
      <div className="relative max-w-sm w-full p-8 rounded-2xl bg-[var(--color-bg-surface)] border border-[var(--color-border-strong)] shadow-2xl flex flex-col items-center">
        {/* Glow accent */}
        <div className="absolute -top-12 w-28 h-28 bg-[var(--color-accent)] opacity-20 blur-3xl rounded-full pointer-events-none" />

        {/* Icon */}
        <div className="w-16 h-16 rounded-2xl bg-[var(--color-accent-dim)] border border-[var(--color-accent)]/30 flex items-center justify-center text-3xl mb-5 shadow-inner">
          🖥️
        </div>

        {/* Badge */}
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/25 text-[11px] font-mono text-amber-400 mb-3 uppercase tracking-wider">
          <span>⚠️</span> Desktop Only
        </div>

        {/* Heading */}
        <h2 className="text-xl font-bold text-[var(--color-text-primary)] mb-2 font-mono">
          Please Open on Desktop
        </h2>

        {/* Description */}
        <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed mb-6">
          <strong className="text-[var(--color-text-primary)]">React Under The Hood</strong> contains interactive side-by-side execution visualizers, live performance metrics, and dual code blocks built specifically for desktop screens.
        </p>

        {/* Features preview */}
        <div className="w-full grid grid-cols-2 gap-2 mb-6 text-left">
          <div className="p-2.5 rounded-lg bg-[var(--color-bg-elevated)] border border-[var(--color-border)] text-xs text-[var(--color-text-muted)] font-mono">
            ⚡ Side-by-Side Visualizers
          </div>
          <div className="p-2.5 rounded-lg bg-[var(--color-bg-elevated)] border border-[var(--color-border)] text-xs text-[var(--color-text-muted)] font-mono">
            ⏱ Event Timelines
          </div>
          <div className="p-2.5 rounded-lg bg-[var(--color-bg-elevated)] border border-[var(--color-border)] text-xs text-[var(--color-text-muted)] font-mono">
            📊 Live Metrics
          </div>
          <div className="p-2.5 rounded-lg bg-[var(--color-bg-elevated)] border border-[var(--color-border)] text-xs text-[var(--color-text-muted)] font-mono">
            💻 Interactive Code
          </div>
        </div>

        {/* Action Button */}
        <Button
          onClick={handleCopy}
          variant="primary"
          className="w-full text-sm font-medium py-2.5 shadow-md gap-2"
        >
          {copied ? '✓ Link Copied to Clipboard!' : '📋 Copy Link to Open on Laptop'}
        </Button>

        {/* Footer info */}
        <p className="text-[11px] text-[var(--color-text-muted)] mt-5">
          react-practical-guide.netlify.app
        </p>
      </div>
    </div>
  );
}
