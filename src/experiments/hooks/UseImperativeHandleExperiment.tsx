import { useState, useRef, useImperativeHandle, useCallback } from 'react';
import { ExperimentSection, ControlPanel, InfoBlock } from '../../components/experiment/ExperimentPage';
import { Button } from '../../components/ui/Button';
import { CodeBlock } from '../../components/code/CodeBlock';
import { useEventLog } from '../../hooks/useEventLog';
import { EventTimeline } from '../../components/visualization/EventTimeline';

interface VideoPlayerHandle {
  play: () => void;
  pause: () => void;
  mute: () => void;
  unmute: () => void;
  seek: (seconds: number) => void;
  getTime: () => number;
}

// React 19: ref is a regular prop
function VideoPlayer({ ref }: { ref: React.Ref<VideoPlayerHandle> }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [time, setTime] = useState(0);
  // volume state kept for future use
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useImperativeHandle(ref, () => ({
    play: () => {
      setIsPlaying(true);
      intervalRef.current = setInterval(() => setTime(t => t + 1), 1000);
    },
    pause: () => {
      setIsPlaying(false);
      if (intervalRef.current) clearInterval(intervalRef.current);
    },
    mute: () => setIsMuted(true),
    unmute: () => setIsMuted(false),
    seek: (seconds) => setTime(seconds),
    getTime: () => time,
  }), [time]);

  const formatTime = (s: number) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  return (
    <div className="rounded-xl border-2 border-[var(--color-accent)]/30 bg-[var(--color-bg-elevated)] overflow-hidden">
      {/* Video screen */}
      <div className="aspect-video bg-[var(--color-bg-base)] flex items-center justify-center relative">
        <div className="text-6xl">{isPlaying ? '▶️' : '⏸️'}</div>
        {isMuted && <div className="absolute top-2 right-2 text-xs bg-black/50 text-white px-2 py-1 rounded font-mono">🔇 MUTED</div>}
      </div>
      {/* Player controls */}
      <div className="px-4 py-3 border-t border-[var(--color-border)]">
        <div className="flex items-center gap-2 mb-2">
          <div className="flex-1 h-1.5 bg-white/10 rounded-full">
            <div className="h-full bg-[var(--color-accent)] rounded-full transition-all" style={{ width: `${Math.min(time / 120 * 100, 100)}%` }} />
          </div>
          <span className="text-xs font-mono text-[var(--color-text-muted)] tabular-nums">{formatTime(time)}</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-[var(--color-text-muted)] font-mono">
          <span>{isPlaying ? '▶ Playing' : '⏸ Paused'}</span>
          <span>|</span>
          <span>{isMuted ? '🔇 Muted' : '🔊 Audio'}</span>
          <span>|</span>
          <span>Internal component state</span>
        </div>
      </div>
    </div>
  );
}

const CODE = `// React 19: ref is a regular prop
function VideoPlayer({ ref }: { ref: React.Ref<VideoPlayerHandle> }) {
  const [isPlaying, setIsPlaying] = useState(false);

  useImperativeHandle(ref, () => ({
    // Expose only what the parent needs
    play: () => setIsPlaying(true),
    pause: () => setIsPlaying(false),
    seek: (seconds) => setTime(seconds),
    // Internal state (volume, buffered etc) stays private
  }), []);

  return <div>{/* ... */}</div>;
}

// Parent controls child imperatively
const playerRef = useRef<VideoPlayerHandle>(null);
playerRef.current?.play();
playerRef.current?.seek(30);`;

export default function UseImperativeHandleExperiment() {
  const playerRef = useRef<VideoPlayerHandle>(null);
  const { entries, addEntry, clear } = useEventLog();

  const play = useCallback(() => { playerRef.current?.play(); addEntry('parent: playerRef.current.play()', 'event'); }, [addEntry]);
  const pause = useCallback(() => { playerRef.current?.pause(); addEntry('parent: playerRef.current.pause()', 'event'); }, [addEntry]);
  const mute = useCallback(() => { playerRef.current?.mute(); addEntry('parent: playerRef.current.mute()', 'event'); }, [addEntry]);
  const unmute = useCallback(() => { playerRef.current?.unmute(); addEntry('parent: playerRef.current.unmute()', 'event'); }, [addEntry]);
  const seek30 = useCallback(() => { playerRef.current?.seek(30); addEntry('parent: playerRef.current.seek(30)', 'event'); }, [addEntry]);
  const reset = useCallback(() => { playerRef.current?.pause(); playerRef.current?.seek(0); playerRef.current?.unmute(); clear(); }, [clear]);

  return (
    <div className="space-y-6">
      <ExperimentSection title="Video Player (useImperativeHandle)" icon="🎬"
        description="The parent controls the child imperatively via a ref handle. The child's internal state stays private.">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <div className="text-xs font-mono text-[var(--color-text-muted)] mb-2">CHILD COMPONENT</div>
            <VideoPlayer ref={playerRef} />
          </div>
          <div>
            <div className="text-xs font-mono text-[var(--color-text-muted)] mb-2">PARENT CONTROLS (via ref.current)</div>
            <div className="space-y-2">
              {[
                { label: '▶ play()', onClick: play, variant: 'success' as const },
                { label: '⏸ pause()', onClick: pause, variant: 'secondary' as const },
                { label: '🔇 mute()', onClick: mute, variant: 'secondary' as const },
                { label: '🔊 unmute()', onClick: unmute, variant: 'secondary' as const },
                { label: '⏩ seek(30)', onClick: seek30, variant: 'secondary' as const },
              ].map(btn => (
                <Button key={btn.label} onClick={btn.onClick} variant={btn.variant} className="w-full justify-start font-mono">
                  {btn.label}
                </Button>
              ))}
            </div>
          </div>
        </div>
        <ControlPanel onReset={reset} className="mt-4" />
      </ExperimentSection>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ExperimentSection title="Code" icon="💻">
          <CodeBlock code={CODE} title="video-player.tsx" />
        </ExperimentSection>
        <ExperimentSection title="Event Timeline" icon="⏱">
          <div className="rounded-xl border border-[var(--color-border)] overflow-hidden bg-[var(--color-bg-surface)]">
            <EventTimeline entries={entries} onClear={clear} />
          </div>
        </ExperimentSection>
      </div>

      <ExperimentSection title="Understanding useImperativeHandle" icon="🧠">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <InfoBlock title="What it does" icon="🔧" items={[
            'Customizes what a parent sees when it holds a ref to a child',
            'Exposes a controlled API surface instead of the raw DOM node',
            'Like a public interface — you define what is visible',
            'Internal component state remains private and encapsulated',
          ]} />
          <InfoBlock title="React 19 change" icon="🆕" variant="success" items={[
            'In React 19, ref is a regular prop — no forwardRef needed',
            'function MyComponent({ ref }) works directly',
            'forwardRef still works but is no longer required',
            'Much cleaner API for exposing imperative handles',
          ]} />
          <InfoBlock title="When to use" icon="✅" variant="success" items={[
            'Video/audio player controls (play, pause, seek)',
            'Modal open/close from parent',
            'Focus management in complex compound inputs',
            'Canvas drawing operations',
            'Map zoom/pan controls',
          ]} />
          <InfoBlock title="When NOT to use" icon="❌" variant="danger" items={[
            'Normal parent-to-child data — use props',
            'Child-to-parent communication — use callback props',
            'Global state — use context or state management',
            'As a default pattern — React prefers declarative',
          ]} />
        </div>
      </ExperimentSection>
    </div>
  );
}

import type React from 'react';
