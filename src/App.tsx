import { ControlSidebar } from './components/ControlSidebar';
import { ExportModal } from './components/ExportModal';
import { PreviewCanvas } from './components/PreviewCanvas';
import { TopBar } from './components/TopBar';

export function App() {
  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-zinc-950 text-zinc-100">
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
