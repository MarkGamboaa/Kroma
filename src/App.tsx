import { ControlSidebar } from './components/ControlSidebar';
import { ExportModal } from './components/ExportModal';
import { LandingPage } from './components/landing/LandingPage';
import { PreviewCanvas } from './components/PreviewCanvas';
import { TopBar } from './components/TopBar';
import { useTokenStore } from './store/useTokenStore';

export function App() {
  const view = useTokenStore((s) => s.view);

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
    </div>
  );
}

export default App;
