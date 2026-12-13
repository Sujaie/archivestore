import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ChevronDown } from 'lucide-react';
import { CHANNELS, getChannelPriceBounds, type ChannelConfig } from '../data/channels';
import { FaultyTerminal } from '../components/FaultyTerminal';
import { DecryptedText } from '../components/DecryptedText';
import { useBroadcast } from '../context/BroadcastContext';
import { useBroadcastAudio } from '../hooks/useBroadcastAudio';
import { fetchApiHealth, fetchChannelStats } from '../lib/api';

function formatSmpte24(elapsedMs: number): string {
  const totalFrames = Math.floor((elapsedMs / 1000) * 24);
  const frames = totalFrames % 24;
  const totalSeconds = Math.floor(totalFrames / 24);
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60) % 60;
  const hours = Math.floor(totalSeconds / 3600) % 24;

  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}:${pad(frames)}`;
}

export function NoirHeroPage() {
  const { transitionTo, transitionPhase } = useBroadcast();
  const { isAudioEnabled, toggleAudio, playTick } = useBroadcastAudio();

  const rootRef = useRef<HTMLDivElement>(null);
  const crtVeilRef = useRef<HTMLDivElement>(null);
  const crtBeamRef = useRef<HTMLDivElement>(null);
  const emblemRef = useRef<SVGSVGElement>(null);
  const titleWrapRef = useRef<HTMLHeadingElement>(null);
  const centerCopyRef = useRef<HTMLDivElement>(null);
  const telemetryRefs = useRef<Array<HTMLDivElement | null>>([]);
  const ctaRef = useRef<HTMLButtonElement>(null);

  const hasTriggeredExitRef = useRef(false);
  const mountedAtRef = useRef(performance.now());
  const transitionToRef = useRef(transitionTo);
  const transitionPhaseRef = useRef(transitionPhase);
  const exitResetTimerRef = useRef<number | null>(null);

  transitionToRef.current = transitionTo;
  transitionPhaseRef.current = transitionPhase;

  const [decryptActive, setDecryptActive] = useState(false);
  const [timecode, setTimecode] = useState('00:00:00:00');
  const [previewChannel, setPreviewChannel] = useState<ChannelConfig | null>(null);
  const [totalArtifacts, setTotalArtifacts] = useState<number>(84);

  useEffect(() => {
    hasTriggeredExitRef.current = false;
    mountedAtRef.current = performance.now();
    // Pre-warm sleeping API/Render instance silently on initial hero mount
    fetchApiHealth().catch(() => {});
    fetchChannelStats()
      .then((stats) => {
        const sum = stats.reduce((acc, s) => acc + s.count, 0);
        if (sum > 0) setTotalArtifacts(sum);
      })
      .catch(() => {});
    return () => {
      if (exitResetTimerRef.current !== null) {
        window.clearTimeout(exitResetTimerRef.current);
      }
    };
  }, []);

  const navigateSafely = useCallback((path: string) => {
    if (hasTriggeredExitRef.current) return;
    if (transitionPhaseRef.current !== 'idle') return;

    const started = transitionToRef.current(path);
    if (!started) return;

    hasTriggeredExitRef.current = true;
    exitResetTimerRef.current = window.setTimeout(() => {
      hasTriggeredExitRef.current = false;
    }, 900);
  }, []);

  const handleEnterArchive = useCallback(() => {
    playTick();
    navigateSafely('/hub');
  }, [navigateSafely, playTick]);

  // Live 24fps SMPTE timecode ticker
  useEffect(() => {
    const start = performance.now();
    const interval = window.setInterval(() => {
      setTimecode(formatSmpte24(performance.now() - start));
    }, 1000 / 24);

    return () => window.clearInterval(interval);
  }, []);

  // Choreographed Cinema Station-Ident Entrance
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set(crtBeamRef.current, { scaleX: 0, scaleY: 1, opacity: 1 });
      gsap.set(crtVeilRef.current, { scaleY: 1, opacity: 1, display: 'flex' });
      gsap.set(emblemRef.current, { opacity: 0, scale: 0.84, rotation: -35 });
      gsap.set(titleWrapRef.current, { yPercent: 115, opacity: 0 });
      gsap.set(centerCopyRef.current, { y: 18, opacity: 0 });
      gsap.set(telemetryRefs.current, { opacity: 0 });

      const tl = gsap.timeline();

      tl.to(crtBeamRef.current, {
        scaleX: 1,
        duration: 0.16,
        ease: 'power2.out',
      })
        .to(
          crtBeamRef.current,
          {
            scaleY: 80,
            opacity: 0,
            duration: 0.22,
            ease: 'power3.inOut',
          },
          0.14,
        )
        .to(
          crtVeilRef.current,
          {
            opacity: 0,
            duration: 0.24,
            ease: 'power2.out',
            onComplete: () => {
              if (crtVeilRef.current) crtVeilRef.current.style.display = 'none';
            },
          },
          0.16,
        )
        .to(
          emblemRef.current,
          {
            opacity: 1,
            scale: 1,
            rotation: 0,
            duration: 0.9,
            ease: 'expo.out',
          },
          0.28,
        )
        .call(() => setDecryptActive(true), [], 0.35)
        .to(
          titleWrapRef.current,
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.95,
            ease: 'expo.out',
          },
          0.35,
        )
        .to(
          telemetryRefs.current,
          {
            opacity: 1,
            duration: 0.75,
            stagger: 0.08,
            ease: 'power2.out',
          },
          1.3,
        )
        .to(
          centerCopyRef.current,
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: 'power3.out',
          },
          1.45,
        );
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const handleCtaMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const el = ctaRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.24;
    gsap.to(el, { x: dx, y: dy, duration: 0.25, ease: 'power2.out' });
  };

  const handleCtaLeave = () => {
    if (!ctaRef.current) return;
    gsap.to(ctaRef.current, { x: 0, y: 0, duration: 0.35, ease: 'elastic.out(1, 0.5)' });
  };

  // Wheel / swipe down exit trigger to /hub
  useEffect(() => {
    let touchStartY = 0;

    const canTrigger = () => performance.now() - mountedAtRef.current > 350;

    const onWheel = (e: WheelEvent) => {
      if (canTrigger() && e.deltaY > 28) {
        navigateSafely('/hub');
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0]?.clientY ?? 0;
    };

    const onTouchMove = (e: TouchEvent) => {
      const currentY = e.touches[0]?.clientY ?? touchStartY;
      if (canTrigger() && touchStartY - currentY > 42) {
        navigateSafely('/hub');
      }
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
    };
  }, [navigateSafely]);

  const previewMinPrice = previewChannel ? getChannelPriceBounds(previewChannel).minLabel : '';

  return (
    <main
      ref={rootRef}
      data-theme="noir"
      className="relative h-[100dvh] w-full overflow-hidden bg-[#050505] text-[#F2F2F2] select-none"
    >
      {/* Live High-Contrast Chiaroscuro FaultyTerminal Shader */}
      <div className="absolute inset-0">
        <FaultyTerminal />
      </div>

      {/* B&W Film-Noir Ghost Preview Behind Title When Hovering Right-Edge Indices */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center transition-opacity duration-500"
        style={{ opacity: previewChannel ? 0.24 : 0 }}
      >
        {previewChannel && (
          <div className="relative h-[78vh] w-[min(78vw,680px)] overflow-hidden">
            <img
              src={previewChannel.previews[0].imageUrl}
              alt=""
              className="h-full w-full object-cover grayscale contrast-150 brightness-90"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at center, transparent 15%, rgba(5,5,5,0.92) 78%)',
              }}
            />
          </div>
        )}
      </div>

      {/* Subtle Diagonal Venetian-Blind / Film-Noir Projector Light Beams */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-1/4 z-10"
        style={{
          background:
            'repeating-linear-gradient(124deg, transparent 0px, transparent 64px, rgba(255,255,255,0.032) 64px, rgba(255,255,255,0.032) 96px, transparent 96px, transparent 175px)',
          animation: 'noirVenetianDrift 22s ease-in-out infinite alternate',
        }}
      />

      {/* Ultra-Faint Scanlines & Film Grain */}
      <div className="crt-scanlines pointer-events-none absolute inset-0 z-10 opacity-[0.06]" />
      <div
        className="film-grain pointer-events-none absolute inset-0 z-10"
        style={{ opacity: 0.025 }}
      />

      {/* Sculptural Center Noir Shadow Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(5,5,5,0.88) 0%, rgba(5,5,5,0.55) 44%, rgba(5,5,5,0.12) 78%, rgba(5,5,5,0.45) 100%)',
        }}
      />

      {/* CRT Power-On Veil & Horizontal Expansion Beam */}
      <div
        ref={crtVeilRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-[#050505]"
      >
        <div
          ref={crtBeamRef}
          className="h-[2px] w-full bg-white shadow-[0_0_28px_rgba(255,255,255,0.9)]"
        />
      </div>

      {/* Unboxed Clean Corner Broadcast Telemetry + Audio Toggle + Bottom Storefront Crawl */}
      <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-5 sm:p-8">
        <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.24em] text-[#F2F2F2]/80 uppercase sm:text-xs">
          <div
            ref={(el) => {
              telemetryRefs.current[0] = el;
            }}
          >
            CH 00 // ARCHIVE
          </div>

          <div
            ref={(el) => {
              telemetryRefs.current[1] = el;
            }}
            className="pointer-events-auto flex items-center gap-4"
          >
            <button
              type="button"
              data-cursor="inspect"
              onClick={toggleAudio}
              className="rounded-full border border-white/25 bg-[#0A0A0A]/80 px-2.5 py-1 text-[9px] tracking-[0.18em] text-white/80 transition-colors hover:border-white hover:text-white"
            >
              [ AUDIO: {isAudioEnabled ? 'ON' : 'OFF'} ]
            </button>
            <div className="flex items-center gap-2">
              <span>REC</span>
              <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-[#F2F2F2]" />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 font-mono text-[10px] tracking-[0.22em] text-[#F2F2F2]/75 uppercase sm:text-xs">
          <div
            ref={(el) => {
              telemetryRefs.current[2] = el;
            }}
            className="shrink-0 tabular-nums"
          >
            {timecode}
          </div>

          {/* Noir Storefront Broadcast Telemetry Crawl */}
          <div className="hidden min-w-0 flex-1 overflow-hidden md:block">
            <div
              className="flex w-max whitespace-nowrap font-mono text-[10px] tracking-[0.24em] text-white/45"
              style={{ animation: 'noirCrawl 28s linear infinite' }}
            >
              {Array.from({ length: 4 }).map((_, i) => (
                <span key={i} className="mr-6">
                  ARCHIVE EDITION 04 LIVE &nbsp;·&nbsp; {totalArtifacts} CURATED ARTIFACTS &nbsp;·&nbsp; 7 DESIGN
                  CHANNELS &nbsp;·&nbsp; COMPLIMENTARY EXPRESS DISPATCH &nbsp;·&nbsp;
                </span>
              ))}
            </div>
          </div>

          <div
            ref={(el) => {
              telemetryRefs.current[3] = el;
            }}
            className="shrink-0"
          >
            7 FREQUENCIES ONLINE
          </div>
        </div>
      </div>

      {/* Right-Edge Vertical Frequency Preview Index (01–07) */}
      <aside
        aria-label="Direct Channel Frequency Index"
        className="fixed top-1/2 right-6 z-20 hidden -translate-y-1/2 flex-col items-end gap-2 sm:flex"
      >
        {CHANNELS.map((ch) => {
          const isHovered = previewChannel?.id === ch.id;
          return (
            <button
              key={ch.id}
              type="button"
              data-cursor="tune"
              onMouseEnter={() => {
                setPreviewChannel(ch);
                playTick();
              }}
              onMouseLeave={() => setPreviewChannel(null)}
              onFocus={() => setPreviewChannel(ch)}
              onBlur={() => setPreviewChannel(null)}
              onClick={() => {
                playTick();
                navigateSafely(`/channel/${ch.slug}`);
              }}
              className="group flex items-center gap-2.5 font-mono text-[10px] tracking-[0.2em] uppercase transition-colors"
            >
              <span
                className={`transition-all duration-200 ${
                  isHovered ? 'translate-x-0 text-white opacity-100' : 'translate-x-2 opacity-0'
                }`}
              >
                CH {ch.id} · {ch.shortDept} — FROM {getChannelPriceBounds(ch).minLabel}
              </span>
              <span
                className={`px-1.5 py-0.5 transition-all duration-200 ${
                  isHovered
                    ? 'bg-white font-bold text-[#050505]'
                    : 'text-white/55 group-hover:text-white'
                }`}
              >
                {ch.id}
              </span>
            </button>
          );
        })}
      </aside>

      {/* Center Station-Ident Stage */}
      <section className="relative z-20 flex h-full w-full flex-col items-center justify-center px-6 text-center">
        <svg
          ref={emblemRef}
          viewBox="0 0 96 96"
          className="mb-5 h-14 w-14 text-white/90 sm:h-16 sm:w-16"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="48" cy="48" r="42" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" />
          <circle
            cx="48"
            cy="48"
            r="32"
            stroke="currentColor"
            strokeOpacity="0.8"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <line x1="48" y1="2" x2="48" y2="16" stroke="currentColor" strokeWidth="1.2" />
          <line x1="48" y1="80" x2="48" y2="94" stroke="currentColor" strokeWidth="1.2" />
          <line x1="2" y1="48" x2="16" y2="48" stroke="currentColor" strokeWidth="1.2" />
          <line x1="80" y1="48" x2="94" y2="48" stroke="currentColor" strokeWidth="1.2" />
          <text
            x="48"
            y="45"
            textAnchor="middle"
            fill="currentColor"
            fontFamily="JetBrains Mono, monospace"
            fontSize="9"
            fontWeight="700"
            letterSpacing="2.2"
          >
            A // S
          </text>
          <text
            x="48"
            y="57"
            textAnchor="middle"
            fill="currentColor"
            fillOpacity="0.65"
            fontFamily="JetBrains Mono, monospace"
            fontSize="6.5"
            letterSpacing="1.6"
          >
            EST. 84
          </text>
        </svg>

        <div className="overflow-hidden py-2">
          <h1
            ref={titleWrapRef}
            className="flex flex-wrap items-baseline justify-center leading-none text-[#F5F5F5] uppercase drop-shadow-[0_0_24px_rgba(255,255,255,0.18)]"
          >
            <span
              className="text-[clamp(2.2rem,8.4vw,6.8rem)] font-bold tracking-[-0.04em]"
              style={{ fontFamily: 'var(--font-grotesk)' }}
            >
              <DecryptedText text="ARCHIVE" active={decryptActive} durationMs={860} />
            </span>
            <span
              className="ml-1 text-[clamp(2.4rem,9vw,7.4rem)] font-medium italic tracking-[0.04em] text-white/95 sm:ml-2"
              style={{
                fontFamily: 'var(--font-serif)',
                WebkitTextStroke: '0.6px rgba(255,255,255,0.45)',
              }}
            >
              <DecryptedText text="STORE" active={decryptActive} durationMs={1020} />
            </span>
          </h1>
        </div>

        <div ref={centerCopyRef} className="mt-6 flex flex-col items-center">
          <p className="font-mono text-xs tracking-[0.18em] text-[#F2F2F2]/75 sm:text-sm">
            {previewChannel
              ? `CH ${previewChannel.id} · ${previewChannel.name} — FROM ${previewMinPrice}`
              : 'Seven worlds. One permanent collection.'}
          </p>

          <button
            ref={ctaRef}
            type="button"
            data-cursor="tune"
            onClick={handleEnterArchive}
            onMouseEnter={() => playTick()}
            onMouseMove={handleCtaMove}
            onMouseLeave={handleCtaLeave}
            className="group relative mt-9 bg-transparent px-9 py-3.5 font-mono text-xs font-medium tracking-[0.26em] text-white uppercase transition-colors duration-200 hover:bg-white hover:text-[#050505] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            <span aria-hidden="true" className="absolute top-0 left-0 h-2.5 w-2.5 border-t border-l border-white/90" />
            <span aria-hidden="true" className="absolute top-0 right-0 h-2.5 w-2.5 border-t border-r border-white/90" />
            <span aria-hidden="true" className="absolute bottom-0 left-0 h-2.5 w-2.5 border-b border-l border-white/90" />
            <span aria-hidden="true" className="absolute right-0 bottom-0 h-2.5 w-2.5 border-r border-b border-white/90" />
            [ ENTER ARCHIVE ]
          </button>

          <button
            type="button"
            aria-label="Enter Archive Dome"
            data-cursor="tune"
            onClick={handleEnterArchive}
            className="mt-7 inline-flex h-8 w-8 items-center justify-center text-white/45 transition-colors hover:text-white"
          >
            <ChevronDown className="h-4 w-4 animate-bounce" />
          </button>
        </div>
      </section>

      <style>{`
        @keyframes noirVenetianDrift {
          0% { transform: translate3d(-4%, -2%, 0); opacity: 0.7; }
          100% { transform: translate3d(4%, 2%, 0); opacity: 1; }
        }
        @keyframes noirCrawl {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </main>
  );
}
