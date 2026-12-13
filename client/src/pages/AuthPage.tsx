import { Navigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useBroadcast } from '../context/BroadcastContext';
import { useBroadcastAudio } from '../hooks/useBroadcastAudio';
import { PressPassPanel } from '../components/PressPassPanel';

function resolveSafeRedirect(raw: string | null): string {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) {
    return '/hub';
  }
  return raw;
}

export function AuthPage() {
  const { isAuthenticated, isAuthLoading } = useAuth();
  const { transitionTo } = useBroadcast();
  const { playTick } = useBroadcastAudio();
  const [searchParams] = useSearchParams();

  const redirectTarget = resolveSafeRedirect(searchParams.get('redirect'));

  if (!isAuthLoading && isAuthenticated) {
    return <Navigate to={redirectTarget} replace />;
  }

  return (
    <main
      data-theme="noir"
      className="min-h-screen w-full bg-[#0B0B0B] px-5 pt-10 pb-28 text-[#F5F4EF] sm:px-10"
    >
      <div className="mx-auto max-w-lg">
        {/* In-page Editorial Navigation */}
        <div className="flex items-center justify-between border-b border-white/15 pb-4 font-mono text-[10px] tracking-[0.22em] text-white/60 uppercase">
          <button
            type="button"
            data-cursor="tune"
            onClick={() => {
              playTick();
              transitionTo('/hub');
            }}
            className="inline-flex items-center gap-2 text-white/80 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            RETURN TO FREQUENCY DOME
          </button>
          <span>TERMINAL // AUTH</span>
        </div>

        <div className="mt-8 border border-white/20 bg-[#0B0B0B] p-6 shadow-2xl sm:p-8">
          <div className="mb-6 border-b border-white/15 pb-4">
            <p className="font-mono text-[10px] tracking-[0.25em] text-white/50 uppercase">
              CLEARANCE // TERMINAL
            </p>
            <h1 className="mt-1 font-mono text-xl font-bold tracking-[0.16em] uppercase">
              BROADCAST PRESS PASS
            </h1>
          </div>

          <PressPassPanel onSuccess={() => transitionTo(redirectTarget)} />
        </div>
      </div>
    </main>
  );
}
