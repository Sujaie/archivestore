import { CHANNELS } from '../data/channels';
import { useBroadcast } from '../context/BroadcastContext';
import { useBroadcastAudio } from '../hooks/useBroadcastAudio';

interface ArchiveFooterProps {
  surfaceColor?: string;
  textColor?: string;
  borderColor?: string;
}

export function ArchiveFooter({
  surfaceColor = 'var(--bg-surface)',
  textColor = 'var(--text-primary)',
  borderColor = 'var(--border-subtle)',
}: ArchiveFooterProps) {
  const { transitionTo, setActiveOverlay } = useBroadcast();
  const { playTick } = useBroadcastAudio();

  return (
    <footer
      className="relative border-t px-5 pt-14 pb-36 sm:px-10"
      style={{
        backgroundColor: surfaceColor,
        color: textColor,
        borderColor,
      }}
    >
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand Colophon */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <svg
                viewBox="0 0 64 64"
                className="h-6 w-6 shrink-0"
                fill="none"
                aria-hidden="true"
              >
                <rect x="6" y="6" width="52" height="52" stroke="currentColor" strokeWidth="2.5" />
                <circle cx="32" cy="32" r="14" stroke="currentColor" strokeWidth="2.5" />
                <path
                  d="M32 10V22M32 42V54M10 32H22M42 32H54"
                  stroke="currentColor"
                  strokeWidth="2.5"
                />
                <circle cx="32" cy="32" r="3.5" fill="currentColor" />
              </svg>
              <span className="font-mono text-xs font-bold tracking-[0.22em] uppercase">
                ARCHIVESTORE
              </span>
            </div>
            <p className="mt-4 max-w-sm font-mono text-[11px] leading-relaxed tracking-[0.14em] uppercase opacity-75">
              ARCHIVESTORE // SEVEN WORLDS. ONE PERMANENT COLLECTION.
            </p>
          </div>

          {/* Directory Columns */}
          <div className="grid grid-cols-2 gap-8 font-mono text-[11px] tracking-[0.16em] uppercase sm:grid-cols-3 md:col-span-7">
            <div>
              <p className="mb-3 text-[10px] opacity-55">FREQUENCIES 01–04</p>
              <ul className="space-y-2">
                {CHANNELS.slice(0, 4).map((ch) => (
                  <li key={ch.id}>
                    <button
                      type="button"
                      data-cursor="tune"
                      onClick={() => {
                        playTick();
                        transitionTo(`/channel/${ch.slug}`);
                      }}
                      className="text-left opacity-80 transition-opacity hover:underline hover:opacity-100"
                    >
                      CH {ch.id} · {ch.shortDept}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="mb-3 text-[10px] opacity-55">FREQUENCIES 05–07</p>
              <ul className="space-y-2">
                {CHANNELS.slice(4).map((ch) => (
                  <li key={ch.id}>
                    <button
                      type="button"
                      data-cursor="tune"
                      onClick={() => {
                        playTick();
                        transitionTo(`/channel/${ch.slug}`);
                      }}
                      className="text-left opacity-80 transition-opacity hover:underline hover:opacity-100"
                    >
                      CH {ch.id} · {ch.shortDept}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="mb-3 text-[10px] opacity-55">ARCHIVE TERMINALS</p>
              <ul className="space-y-2">
                <li>
                  <button
                    type="button"
                    data-cursor="tune"
                    onClick={() => {
                      playTick();
                      transitionTo('/hub');
                    }}
                    className="text-left opacity-80 transition-opacity hover:underline hover:opacity-100"
                  >
                    3D DOME
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    data-cursor="inspect"
                    onClick={() => {
                      playTick();
                      transitionTo('/hub?view=catalog');
                    }}
                    className="text-left opacity-80 transition-opacity hover:underline hover:opacity-100"
                  >
                    ARCHIVE INDEX
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    data-cursor="inspect"
                    onClick={() => {
                      playTick();
                      transitionTo('/orders');
                    }}
                    className="text-left opacity-80 transition-opacity hover:underline hover:opacity-100"
                  >
                    ORDER ARCHIVE
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    data-cursor="inspect"
                    onClick={() => {
                      playTick();
                      setActiveOverlay('pass');
                    }}
                    className="text-left opacity-80 transition-opacity hover:underline hover:opacity-100"
                  >
                    BROADCAST PRESS PASS
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div
          className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t pt-5 font-mono text-[10px] tracking-[0.18em] uppercase opacity-60"
          style={{ borderColor }}
        >
          <span>TEST-MODE CONCEPT STOREFRONT · RAZORPAY SANDBOX · NEON POSTGRESQL</span>
          <span>ALL PRICES INR · SERVER-VERIFIED</span>
        </div>
      </div>
    </footer>
  );
}
