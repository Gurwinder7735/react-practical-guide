import { useState, useCallback, Suspense } from 'react';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { MobileNotice } from './components/layout/MobileNotice';
import { CommandPalette } from './components/navigation/CommandPalette';
import { HomePage } from './pages/HomePage';
import { ExperimentPage } from './components/experiment/ExperimentPage';
import { getExperimentById } from './data/experimentRegistry';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useTheme } from './hooks/useTheme';
import './App.css';

export default function App() {
  useTheme(); // Apply theme class to html element

  const [currentExperimentId, setCurrentExperimentId] = useState<string | undefined>(undefined);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [_recentIds, setRecentIds] = useLocalStorage<string[]>('ruth-recent', []);

  const navigateTo = useCallback((id: string) => {
    setCurrentExperimentId(id);
    setCommandPaletteOpen(false);
    // Update recent
    setRecentIds(prev => {
      const filtered = prev.filter(r => r !== id);
      return [id, ...filtered].slice(0, 10);
    });
    // Scroll main content to top
    document.getElementById('main-content')?.scrollTo(0, 0);
  }, [setRecentIds]);

  const goHome = useCallback(() => {
    setCurrentExperimentId(undefined);
    document.getElementById('main-content')?.scrollTo(0, 0);
  }, []);

  const currentEntry = currentExperimentId ? getExperimentById(currentExperimentId) : undefined;

  return (
    <div className="flex flex-col h-screen bg-[var(--color-bg-base)] text-[var(--color-text-primary)] overflow-hidden">
      {/* Header */}
      <Header
        onCommandPalette={() => setCommandPaletteOpen(true)}
        currentTitle={currentEntry?.meta.title}
      />

      {/* Body: Sidebar + Main */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar — always visible on desktop */}
        <Sidebar
          currentExperimentId={currentExperimentId}
          onNavigate={navigateTo}
          onHome={goHome}
        />

        {/* Main content — scrollable */}
        <main id="main-content" className="flex-1 overflow-y-auto">
          {currentEntry ? (
            <ExperimentPage meta={currentEntry.meta} onHome={goHome}>
              <Suspense fallback={<ExperimentLoadingFallback />}>
                <currentEntry.component />
              </Suspense>
            </ExperimentPage>
          ) : (
            <HomePage onNavigate={navigateTo} />
          )}
        </main>
      </div>

      {/* Command Palette */}
      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onNavigate={navigateTo}
      />

      {/* Mobile Not Supported Notice */}
      <MobileNotice />
    </div>
  );
}

function ExperimentLoadingFallback() {
  return (
    <div className="flex items-center justify-center min-h-64">
      <div className="flex items-center gap-3 text-[var(--color-text-muted)]">
        <div className="w-5 h-5 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin" />
        <span className="text-sm font-mono">Loading experiment...</span>
      </div>
    </div>
  );
}
