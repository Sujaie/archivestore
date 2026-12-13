import { useState } from 'react';
import { Sun, Moon } from 'lucide-react';
import { formatINR, type ChannelConfig } from '../../data/channels';
import type { Product } from '../../types/product';
import { useCartPreview } from '../../context/CartPreviewContext';
import { useBroadcast } from '../../context/BroadcastContext';
import { useBroadcastAudio } from '../../hooks/useBroadcastAudio';
import { ArchivalImage } from '../../components/ArchivalImage';
import { ChannelFooter } from '../../components/ChannelFooter';

function lerp(a: number, b: number, t: number): number {
  return Math.round(a + (b - a) * t);
}

function interpolateHex(hexA: string, hexB: string, t: number): string {
  const cleanA = hexA.replace('#', '');
  const cleanB = hexB.replace('#', '');
  const rA = parseInt(cleanA.slice(0, 2), 16);
  const gA = parseInt(cleanA.slice(2, 4), 16);
  const bA = parseInt(cleanA.slice(4, 6), 16);
  const rB = parseInt(cleanB.slice(0, 2), 16);
  const gB = parseInt(cleanB.slice(2, 4), 16);
  const bB = parseInt(cleanB.slice(4, 6), 16);
  return `rgb(${lerp(rA, rB, t)}, ${lerp(gA, gB, t)}, ${lerp(bA, bB, t)})`;
}

const DUST_MOTES = [
  { top: '14%', left: '18%', size: 3, delay: '0s' },
  { top: '28%', left: '72%', size: 2, delay: '1.4s' },
  { top: '46%', left: '34%', size: 2.5, delay: '2.8s' },
  { top: '62%', left: '84%', size: 3, delay: '0.8s' },
  { top: '76%', left: '22%', size: 2, delay: '2.1s' },
  { top: '22%', left: '54%', size: 2.5, delay: '3.5s' },
];

export function ChannelHome({
  channel,
  products,
}: {
  channel: ChannelConfig;
  products: Product[];
}) {
  const { transitionTo } = useBroadcast();
  const { addItem } = useCartPreview();
  const { playTick } = useBroadcastAudio();
  const [dimmer, setDimmer] = useState(14);
  const t = dimmer / 100;

  const bgSurface = interpolateHex('#1C120C', '#FAF7F2', t);
  const bgCard = interpolateHex('#261810', '#FFFFFF', t);
  const textPrimary = t > 0.48 ? '#1C120C' : '#FAF7F2';
  const textMuted = t > 0.48 ? '#6E5A4C' : '#C2B1A3';
  const borderSubtle = t > 0.48 ? 'rgba(28, 18, 12, 0.16)' : 'rgba(250, 247, 242, 0.16)';

  const heroItem = products[0]!;
  const lifespanLabel = String(heroItem.channelMeta?.lifespan ?? '25,000+ HRS');

  return (
    <div
      data-theme="ch03"
      className="relative min-h-screen w-full transition-colors duration-150"
      style={{
        backgroundColor: bgSurface,
        color: textPrimary,
        fontFamily: 'var(--font-grotesk)',
      }}
    >
      {/* Floating Glass Kelvin Capsule */}
      <div
        className="fixed top-5 right-5 z-30 flex items-center gap-2.5 rounded-full border px-3.5 py-2 shadow-xl backdrop-blur-xl sm:top-6 sm:right-6"
        style={{
          borderColor: borderSubtle,
          backgroundColor: t > 0.48 ? 'rgba(255, 255, 255, 0.78)' : 'rgba(28, 18, 12, 0.82)',
        }}
      >
        <Moon className="h-3.5 w-3.5 text-[#F27B21]" />
        <input
          type="range"
          min={0}
          max={100}
          value={dimmer}
          onChange={(e) => setDimmer(Number(e.target.value))}
          aria-label="Ambient room temperature dimmer"
          className="h-1.5 w-20 cursor-pointer accent-[#F27B21] sm:w-28"
        />
        <Sun className="h-3.5 w-3.5 text-[#F27B21]" />
        <span className="w-12 text-right font-mono text-[10px] font-bold tracking-wider tabular-nums">
          {Math.round(2200 + t * 3000)}K
        </span>
      </div>

      {/* Warm Sunset / Espresso Hero */}
      <section
        className="relative flex min-h-[100dvh] items-center overflow-hidden border-b px-5 pt-20 pb-32 sm:px-10"
        style={{ borderColor: borderSubtle }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-[620px] w-[860px] -translate-x-1/2 rounded-full blur-3xl"
          style={{
            background: `radial-gradient(circle, rgba(242, 123, 33, ${(0.42 - t * 0.16).toFixed(2)}) 0%, rgba(242, 123, 33, 0.08) 48%, transparent 72%)`,
          }}
        />

        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {DUST_MOTES.map((mote, i) => (
            <span
              key={i}
              className="absolute rounded-full bg-[#F27B21]/35"
              style={{
                top: mote.top,
                left: mote.left,
                width: `${mote.size}px`,
                height: `${mote.size}px`,
                animation: `moteFloat 9s ease-in-out ${mote.delay} infinite alternate`,
              }}
            />
          ))}
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-6 text-center italic opacity-[0.07] select-none"
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: 'clamp(4.5rem, 18vw, 15.5rem)',
            lineHeight: 0.88,
          }}
        >
          Sanctuary
        </div>

        <div className="relative z-10 mx-auto w-full max-w-7xl">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="font-mono text-[11px] tracking-[0.22em] text-[#F27B21] uppercase">
                CH 03 // WARM ARCHITECTURAL SANCTUARY
              </p>
              <h1
                className="mt-4 text-[clamp(2.6rem,6.8vw,5.8rem)] leading-[0.95] font-medium italic"
                style={{ fontFamily: 'var(--font-serif)' }}
              >
                Light That Shapes The Room
              </h1>
              <p
                className="mt-5 max-w-xl text-base leading-relaxed sm:text-lg"
                style={{ color: textMuted }}
              >
                {channel.tagline} {channel.descriptor}
              </p>

              <div
                className="mt-8 grid max-w-lg grid-cols-2 gap-6 border-t pt-6"
                style={{ borderColor: borderSubtle }}
              >
                <div>
                  <span
                    className="block text-3xl font-semibold text-[#F27B21] sm:text-4xl"
                    style={{ fontFamily: 'var(--font-serif)' }}
                  >
                    {lifespanLabel}
                  </span>
                  <span
                    className="mt-1 block font-mono text-[10px] tracking-[0.18em] uppercase"
                    style={{ color: textMuted }}
                  >
                    WARM {String(heroItem.channelMeta?.kelvin ?? '2200K')} LED CORE
                  </span>
                </div>
                <div>
                  <span
                    className="block text-3xl font-semibold text-[#F27B21] sm:text-4xl"
                    style={{ fontFamily: 'var(--font-serif)' }}
                  >
                    80% EFFICIENCY
                  </span>
                  <span
                    className="mt-1 block font-mono text-[10px] tracking-[0.18em] uppercase"
                    style={{ color: textMuted }}
                  >
                    RECLAIMED BRASS &amp; FLAX
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div
                role="button"
                tabIndex={0}
                data-cursor="inspect"
                onClick={() => {
                  playTick();
                  transitionTo(`/product/${heroItem.slug}`);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    playTick();
                    transitionTo(`/product/${heroItem.slug}`);
                  }
                }}
                className="relative cursor-pointer overflow-hidden border p-3 shadow-2xl transition-transform duration-300 hover:-translate-y-0.5"
                style={{ borderColor: borderSubtle, backgroundColor: bgCard }}
              >
                <div className="aspect-[4/5] w-full overflow-hidden">
                  <ArchivalImage
                    src={heroItem.images[0] ?? ''}
                    alt={heroItem.title}
                    code={heroItem.sku}
                    loading="eager"
                  />
                </div>
                <div className="mt-3 flex items-center justify-between px-1 font-mono text-[11px]">
                  <span>{heroItem.title}</span>
                  <span className="text-[#F27B21]">{formatINR(heroItem.pricePaise)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Asymmetric Sticky Editorial Split Layout */}
      <section className="mx-auto max-w-7xl px-5 pt-16 pb-32 sm:px-10">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-12">
              <p className="font-mono text-[10px] tracking-[0.22em] text-[#F27B21] uppercase">
                SANCTUARY INDEX
              </p>
              <h2
                className="mt-3 text-4xl leading-tight font-medium"
                style={{ fontFamily: 'var(--font-serif)' }}
              >
                Tactile Objects for Quiet Hours
              </h2>
              <p className="mt-4 text-sm leading-relaxed" style={{ color: textMuted }}>
                Hover any luminaire or furniture piece to ignite its warm amber footprint. Slide the
                Kelvin Capsule at top-right to preview pieces from midnight espresso to morning
                alabaster.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:col-span-8">
            {products.map((item) => (
              <article
                key={item.sku}
                data-cursor="inspect"
                onClick={() => {
                  playTick();
                  transitionTo(`/product/${item.slug}`);
                }}
                className="group relative cursor-pointer border p-4 transition-all duration-300 hover:-translate-y-1"
                style={{ borderColor: borderSubtle, backgroundColor: bgCard }}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-3 -z-10 rounded-full opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(242, 123, 33, 0.42) 0%, transparent 72%)',
                  }}
                />

                <div className="aspect-[4/5] w-full overflow-hidden">
                  <ArchivalImage
                    src={item.images[0] ?? ''}
                    alt={item.title}
                    code={item.sku}
                    className="transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="mt-4 flex items-baseline justify-between gap-2">
                  <h3 className="text-2xl font-medium" style={{ fontFamily: 'var(--font-serif)' }}>
                    {item.title}
                  </h3>
                  <span className="font-mono text-xs font-bold text-[#F27B21]">
                    {formatINR(item.pricePaise)}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <p
                    className="font-mono text-[10px] tracking-[0.16em]"
                    style={{ color: textMuted }}
                  >
                    {item.sku} · {item.subtitle}
                    {item.channelMeta?.kelvin ? ` · ${String(item.channelMeta.kelvin)}` : ''}
                  </p>
                  <button
                    type="button"
                    data-cursor="bag"
                    onClick={(e) => {
                      e.stopPropagation();
                      playTick();
                      addItem(item);
                    }}
                    className="shrink-0 border border-[#F27B21]/40 px-2 py-0.5 font-mono text-[10px] tracking-[0.14em] text-[#F27B21] uppercase transition-colors hover:bg-[#F27B21] hover:text-white"
                  >
                    + BAG
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <ChannelFooter
        channel={channel}
        surfaceColor={bgCard}
        textColor={textPrimary}
        borderColor={borderSubtle}
      />

      <style>{`
        @keyframes moteFloat {
          0% { transform: translate3d(0, 0, 0); opacity: 0.25; }
          100% { transform: translate3d(18px, -24px, 0); opacity: 0.65; }
        }
      `}</style>
    </div>
  );
}
