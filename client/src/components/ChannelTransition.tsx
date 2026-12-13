import { useBroadcast } from '../context/BroadcastContext';

export function ChannelTransition() {
  const { transitionPhase, tuningLabel, prefersReducedMotion } = useBroadcast();

  if (transitionPhase === 'idle') return null;

  if (prefersReducedMotion) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[9990] bg-[#050505]/90 transition-opacity duration-150"
      />
    );
  }

  const isPinch = transitionPhase === 'pinch';
  const isStamp = transitionPhase === 'stamp';
  const isUnveil = transitionPhase === 'unveil';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9990] overflow-hidden"
    >
      {/* Top & Bottom Pitch-Black Cinema Shutters */}
      <div
        className="absolute inset-x-0 top-0 h-1/2 origin-top bg-[#050505]"
        style={{
          animation: isPinch
            ? 'crtShutterCloseTop 220ms cubic-bezier(0.7, 0, 0.84, 0) forwards'
            : isStamp
              ? 'none'
              : 'crtShutterOpenTop 220ms cubic-bezier(0.16, 1, 0.3, 1) forwards',
          transform: isStamp ? 'scaleY(1)' : undefined,
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-1/2 origin-bottom bg-[#050505]"
        style={{
          animation: isPinch
            ? 'crtShutterCloseBottom 220ms cubic-bezier(0.7, 0, 0.84, 0) forwards'
            : isStamp
              ? 'none'
              : 'crtShutterOpenBottom 220ms cubic-bezier(0.16, 1, 0.3, 1) forwards',
          transform: isStamp ? 'scaleY(1)' : undefined,
        }}
      />

      {/* Subtle Monochrome Static Burst during Pinch & Stamp */}
      {(isPinch || isStamp) && (
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, rgba(255,255,255,0.28) 0px, rgba(255,255,255,0.28) 1px, transparent 2px, transparent 5px)',
            animation: 'crtStaticFlicker 140ms steps(2) infinite',
          }}
        />
      )}

      {/* Razor-Thin 2px Horizontal Phosphor Beam */}
      <div
        className="absolute top-1/2 right-0 left-0 h-[2px] -translate-y-1/2 bg-white shadow-[0_0_24px_rgba(255,255,255,0.95)]"
        style={{
          opacity: isStamp ? 0.25 : 0.95,
          animation: isUnveil
            ? 'crtBeamFlashOut 220ms ease-out forwards'
            : isPinch
              ? 'crtBeamPinchIn 220ms ease-in forwards'
              : undefined,
        }}
      />

      {/* 220ms–380ms: Broadcast Tuner Stamp Dead-Center */}
      {isStamp && (
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <div className="border border-white/25 bg-[#070707] px-5 py-3 shadow-[0_0_40px_rgba(0,0,0,0.9)]">
            <p className="font-mono text-[11px] font-medium tracking-[0.28em] text-white uppercase sm:text-xs">
              {tuningLabel}
            </p>
            <div className="mt-2.5 flex items-center justify-center gap-1">
              {[0, 1, 2, 3, 4].map((bar) => (
                <span
                  key={bar}
                  className="inline-block w-3 bg-white"
                  style={{
                    height: '3px',
                    animation: `signalPulse 180ms ease-in-out ${bar * 28}ms infinite alternate`,
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes crtShutterCloseTop {
          0% { transform: scaleY(0); }
          100% { transform: scaleY(1); }
        }
        @keyframes crtShutterCloseBottom {
          0% { transform: scaleY(0); }
          100% { transform: scaleY(1); }
        }
        @keyframes crtShutterOpenTop {
          0% { transform: scaleY(1); }
          100% { transform: scaleY(0); }
        }
        @keyframes crtShutterOpenBottom {
          0% { transform: scaleY(1); }
          100% { transform: scaleY(0); }
        }
        @keyframes crtBeamPinchIn {
          0% { opacity: 0.15; transform: translateY(-50%) scaleX(0.35); }
          100% { opacity: 1; transform: translateY(-50%) scaleX(1); }
        }
        @keyframes crtBeamFlashOut {
          0% { opacity: 1; transform: translateY(-50%) scaleY(1); }
          100% { opacity: 0; transform: translateY(-50%) scaleY(18); }
        }
        @keyframes crtStaticFlicker {
          0% { transform: translateY(0px); opacity: 0.14; }
          100% { transform: translateY(-2px); opacity: 0.24; }
        }
        @keyframes signalPulse {
          0% { opacity: 0.25; transform: scaleY(0.6); }
          100% { opacity: 1; transform: scaleY(1.3); }
        }
      `}</style>
    </div>
  );
}
