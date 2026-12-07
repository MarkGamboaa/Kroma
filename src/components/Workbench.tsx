import { ControlSidebar } from './ControlSidebar';
import { ExportModal } from './ExportModal';
import { PreviewCanvas } from './PreviewCanvas';
import { TopBar } from './TopBar';
import { Tour } from './Tour';

// Loaded on demand from App so the landing page doesn't download the studio.
export default function Workbench() {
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
