import { useBroadcast } from '../context/BroadcastContext';

export function NotFoundPage() {
  const { transitionTo } = useBroadcast();

  return (
    <main
      data-theme="noir"
      className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-[#070707] px-6 pb-24 text-center text-[#F2F2F2]"
    >
      <div className="crt-scanlines pointer-events-none absolute inset-0 opacity-60" />
      <div className="film-grain pointer-events-none absolute inset-0" />

      <div className="relative z-10 max-w-lg border border-white/20 bg-[#121212]/90 p-8 sm:p-12">
        <p className="font-mono text-[10px] tracking-[0.28em] text-white/55 uppercase">
          ERR 404 // UNREGISTERED FREQUENCY
        </p>
        <h1
          className="mt-4 text-3xl font-bold tracking-[0.1em] text-white uppercase sm:text-5xl"
          style={{ fontFamily: 'var(--font-grotesk)' }}
        >
          NO SIGNAL // CHANNEL NOT FOUND
        </h1>
        <p className="mt-4 font-mono text-xs leading-relaxed tracking-[0.14em] text-white/65">
          The requested frequency is off-air or outside the 7 permanent ArchiveStore channels.
        </p>

        <button
          type="button"
          data-cursor="tune"
          onClick={() => transitionTo('/hub')}
          className="mt-8 border border-white bg-white px-6 py-3 font-mono text-xs font-bold tracking-[0.22em] text-[#070707] uppercase transition-colors hover:bg-transparent hover:text-white"
        >
          [ RETURN TO DOME HUB ]
        </button>
      </div>
    </main>
  );
}
