import { lazy, Suspense, useEffect } from 'react';
import { LandingPage } from './components/landing/LandingPage';
import { updateDynamicFavicon } from './lib/favicon';
import { useTokenStore } from './store/useTokenStore';

const Workbench = lazy(() => import('./components/Workbench'));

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
    // Plain background while the studio chunk loads, so there's no white flash.
    <Suspense fallback={<div className="h-dvh w-screen bg-[#FAF9F6] dark:bg-zinc-950" />}>
      <Workbench />
    </Suspense>
  );
}

export default App;
