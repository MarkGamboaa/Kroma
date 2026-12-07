import { useEffect } from 'react';
import { ControlSidebar } from './components/ControlSidebar';
import { ExportModal } from './components/ExportModal';
import { LandingPage } from './components/landing/LandingPage';
import { PreviewCanvas } from './components/PreviewCanvas';
import { TopBar } from './components/TopBar';
import { Tour } from './components/Tour';
import { updateDynamicFavicon } from './lib/favicon';
import { useTokenStore } from './store/useTokenStore';

export function App() {
  const view = useTokenStore((s) => s.view);
  const primaryHue = useTokenStore((s) => s.config.primaryHue);
  const primaryChroma = useTokenStore((s) => s.config.primaryChroma);

  useEffect(() => {
    if (view === 'workbench') {
      updateDynamicFavicon(primaryHue, primaryChroma);
    }
  }, [view, primaryHue, primaryChroma]);

  if (view === 'landing') {
    return <LandingPage />;
  }

  return (
    <div className="h-dvh w-screen overflow-hidden flex flex-col bg-[#FAF9F6] dark:bg-zinc-950 text-stone-900 dark:text-zinc-100 transition-colors">
      <TopBar />
      <div className="flex-1 flex min-h-0 overflow-hidden">
        <ControlSidebar />
        <PreviewCanvas />
      </div>
      <ExportModal />
      <Tour />
    </div>
  );
}

export default App;
