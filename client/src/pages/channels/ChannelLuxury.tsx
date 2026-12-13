import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { formatINR, type ChannelConfig } from '../../data/channels';
import type { Product } from '../../types/product';
import { useCartPreview } from '../../context/CartPreviewContext';
import { useBroadcast } from '../../context/BroadcastContext';
import { useBroadcastAudio } from '../../hooks/useBroadcastAudio';
import { ArchivalImage } from '../../components/ArchivalImage';
import { ChannelFooter } from '../../components/ChannelFooter';

const LOOKBOOK_LABELS = [
  '(01) Structured Leather',
  '(02) Heritage Horology',
  '(03) Crimson Silk & Optics',
  '(04) Vermeil Signet',
];

export function ChannelLuxury({
  channel,
  products,
}: {
  channel: ChannelConfig;
  products: Product[];
}) {
  const { transitionTo } = useBroadcast();
  const { addItem } = useCartPreview();
  const { playTick } = useBroadcastAudio();
  const rootRef = useRef<HTMLDivElement>(null);
  const scriptPathRef = useRef<SVGPathElement>(null);
  const [activeLookIdx, setActiveLookIdx] = useState<number | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (scriptPathRef.current) {
        const len = scriptPathRef.current.getTotalLength();
        gsap.set(scriptPathRef.current, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(scriptPathRef.current, {
          strokeDashoffset: 0,
          duration: 1.5,
          delay: 0.2,
          ease: 'power2.out',
        });
      }

      gsap.fromTo(
        '[data-lux-reveal]',
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform',
        },
      );
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const heroImage = products[0]?.images[0] ?? '';

  return (
    <div
      ref={rootRef}
      data-theme="ch05"
      className="min-h-screen w-full bg-[#FFFFFF] text-[#0D0D0D]"
      style={{
        fontFamily: 'var(--font-grotesk)',
        backgroundImage:
          'radial-gradient(ellipse at 18% 12%, rgba(142, 11, 19, 0.04) 0%, transparent 48%)',
      }}
    >
      {/* Asymmetric Crimson-Framed Hero Block with Giant Letter-Portal Cutout */}
      <section className="relative overflow-hidden border-b border-[#0D0D0D]/15">
        <div className="grid min-h-[92dvh] lg:grid-cols-12">
          <div className="relative flex flex-col justify-between p-6 pb-20 sm:p-12 sm:pb-24 lg:col-span-7">
            <div
              data-lux-reveal
              className="flex items-center justify-between font-mono text-[10px] tracking-[0.24em] text-[#8E0B13] uppercase"
            >
              <span>CH 05 // CRIMSON PARISIAN MAISON</span>
              <span>ARCHIVE PRIVÉE</span>
            </div>

            <div className="my-12">
              <div className="relative inline-block">
                <span
                  data-lux-reveal
                  className="block text-4xl leading-none text-[#8E0B13] sm:text-5xl"
                  style={{ fontFamily: 'var(--font-script)' }}
                >
                  Édition Parisienne
                </span>
                <svg
                  viewBox="0 0 260 18"
                  className="mt-1 h-4 w-56 text-[#8E0B13]"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    ref={scriptPathRef}
                    d="M2 12 C 62 3, 148 16, 256 6"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <h1
                data-lux-reveal
                className="mt-4 text-[clamp(2.8rem,7.8vw,6.8rem)] leading-[0.92] font-medium tracking-[-0.02em] text-[#0D0D0D] uppercase"
                style={{ fontFamily: 'var(--font-serif)' }}
              >
                Maison <br />
                <span className="italic text-[#8E0B13]">d&rsquo;Archive</span>
              </h1>

              <p
                data-lux-reveal
                className="mt-6 max-w-md text-sm leading-relaxed text-[#5C5C5C] sm:text-base"
              >
                {channel.tagline} {channel.descriptor}
              </p>
            </div>

            <div
              data-lux-reveal
              className="flex items-center gap-4 border-t border-[#0D0D0D]/15 pt-4 font-mono text-[10px] tracking-[0.2em] text-[#0D0D0D]/70 uppercase"
            >
              <span>RUE SAINT-HONORÉ // LOT 05</span>
              <span>·</span>
              <span className="text-[#8E0B13]">0{products.length} PIECES ON VIEW</span>
            </div>
          </div>

          <div className="relative flex items-center justify-center bg-[#8E0B13] p-8 sm:p-12 lg:col-span-5">
            <div className="relative flex w-full max-w-md flex-col items-center">
              <svg
                viewBox="0 0 400 480"
                className="w-full max-w-[380px] drop-shadow-[0_28px_48px_rgba(0,0,0,0.45)]"
                role="img"
                aria-label="Maison Letter Portal Cutout"
              >
                <defs>
                  <clipPath id="maisonLetterPortal">
                    <text
                      x="200"
                      y="395"
                      textAnchor="middle"
                      fontFamily="Cormorant Garamond, Georgia, serif"
                      fontWeight="600"
                      fontSize="430"
                    >
                      M
                    </text>
                  </clipPath>
                </defs>
                <rect x="0" y="0" width="400" height="480" fill="#70070D" opacity="0.55" />
                <image
                  href={heroImage}
                  x="0"
                  y="0"
                  width="400"
                  height="480"
                  preserveAspectRatio="xMidYMid slice"
                  clipPath="url(#maisonLetterPortal)"
                />
                <text
                  x="200"
                  y="395"
                  textAnchor="middle"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeOpacity="0.45"
                  strokeWidth="1.5"
                  fontFamily="Cormorant Garamond, Georgia, serif"
                  fontWeight="600"
                  fontSize="430"
                >
                  M
                </text>
              </svg>

              <p className="mt-4 font-mono text-[10px] tracking-[0.26em] text-white/80 uppercase">
                PORTAL // BOX-CALF &amp; SILK
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive (01)–(04) Flat-Lay Lookbook Section */}
      <section className="mx-auto max-w-7xl px-5 pt-16 pb-32 sm:px-10 sm:pt-24">
        <div className="mb-10 flex flex-wrap items-baseline justify-between gap-4 border-b border-[#0D0D0D]/15 pb-4">
          <h2
            className="text-3xl font-medium italic sm:text-5xl"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            Flat-Lay Lookbook
          </h2>
          <span className="font-mono text-[10px] tracking-[0.22em] text-[#8E0B13] uppercase">
            HOVER AN ARTIFACT INDEX TO ISOLATE
          </span>
        </div>

        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="divide-y divide-[#0D0D0D]/15 lg:col-span-5">
            {products.slice(0, 4).map((item, idx) => {
              const isActive = activeLookIdx === idx;
              const isDimmed = activeLookIdx !== null && !isActive;

              return (
                <div
                  key={item.sku}
                  onMouseEnter={() => setActiveLookIdx(idx)}
                  onMouseLeave={() => setActiveLookIdx(null)}
                  onClick={() => {
                    playTick();
                    if (activeLookIdx === idx) {
                      transitionTo(`/product/${item.slug}`);
                    } else {
                      setActiveLookIdx(idx);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  data-cursor="inspect"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      playTick();
                      transitionTo(`/product/${item.slug}`);
                    }
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between gap-4 py-6 text-left transition-opacity duration-300 ${
                    isDimmed ? 'opacity-35' : 'opacity-100'
                  }`}
                >
                  <div>
                    <span
                      className="block text-2xl font-medium transition-colors sm:text-3xl"
                      style={{
                        fontFamily: 'var(--font-serif)',
                        color: isActive ? '#8E0B13' : '#0D0D0D',
                      }}
                    >
                      {LOOKBOOK_LABELS[idx] ?? item.title}
                    </span>
                    <span className="mt-1 block font-mono text-[10px] tracking-[0.16em] text-[#5C5C5C]">
                      {item.title} · {item.subtitle}
                    </span>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <span className="font-mono text-xs font-bold text-[#8E0B13]">
                      {formatINR(item.pricePaise)}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        playTick();
                        transitionTo(`/product/${item.slug}`);
                      }}
                      className={`border border-[#8E0B13]/40 px-2 py-0.5 font-mono text-[9px] tracking-[0.16em] text-[#8E0B13] uppercase transition-opacity hover:bg-[#8E0B13] hover:text-white ${
                        isActive ? 'opacity-100' : 'opacity-75 md:opacity-0 md:group-hover:opacity-100'
                      }`}
                    >
                      [ INSPECT → ]
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-6 lg:col-span-7">
            {products.slice(0, 4).map((item, idx) => {
              const isActive = activeLookIdx === idx;
              const isDimmed = activeLookIdx !== null && !isActive;

              return (
                <article
                  key={item.sku}
                  data-cursor="inspect"
                  onMouseEnter={() => setActiveLookIdx(idx)}
                  onMouseLeave={() => setActiveLookIdx(null)}
                  onClick={() => {
                    playTick();
                    transitionTo(`/product/${item.slug}`);
                  }}
                  className={`group relative cursor-pointer border p-3 transition-all duration-300 ${
                    isDimmed
                      ? 'scale-[0.97] border-[#0D0D0D]/10 opacity-30'
                      : isActive
                        ? '-translate-y-1.5 border-[#8E0B13] bg-white shadow-[0_24px_50px_rgba(142,11,19,0.16)]'
                        : 'border-[#0D0D0D]/15 bg-white hover:border-[#8E0B13]'
                  }`}
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden">
                    <ArchivalImage
                      src={item.images[0] ?? ''}
                      alt={item.title}
                      code={item.sku}
                      className="transition-transform duration-500 group-hover:scale-105"
                    />
                    <button
                      type="button"
                      data-cursor="bag"
                      onClick={(e) => {
                        e.stopPropagation();
                        playTick();
                        addItem(item);
                      }}
                      className={`absolute top-2.5 right-2.5 bg-[#8E0B13] px-2 py-1 font-mono text-[9px] tracking-[0.18em] text-white uppercase transition-opacity duration-200 hover:bg-[#0D0D0D] ${
                        isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                      }`}
                    >
                      + BAG
                    </button>
                  </div>
                  <div className="mt-3 flex items-center justify-between font-mono text-[10px]">
                    <span className="text-[#8E0B13]">(0{idx + 1})</span>
                    <span className="font-bold text-[#0D0D0D]">{formatINR(item.pricePaise)}</span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Maison Complete Archive Grid (12 Objects) */}
      <section className="mx-auto max-w-7xl border-t border-[#0D0D0D]/15 px-5 pt-16 pb-28 sm:px-10">
        <div className="mb-10 flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] tracking-[0.22em] text-[#8E0B13] uppercase">
              ATELIER CATALOGUE
            </p>
            <h2
              className="mt-2 text-3xl font-medium sm:text-4xl"
              style={{ fontFamily: 'var(--font-serif)' }}
            >
              MAISON COMPLETE ARCHIVE ({products.length})
            </h2>
          </div>
          <span className="font-mono text-[10px] tracking-[0.2em] text-[#5C5C5C] uppercase">
            {products.length} CURATED OBJECTS
          </span>
        </div>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((item) => (
            <article
              key={`maison-${item.sku}`}
              data-cursor="inspect"
              onClick={() => {
                playTick();
                transitionTo(`/product/${item.slug}`);
              }}
              className="group cursor-pointer border border-[#0D0D0D]/15 bg-white p-4 transition-all duration-300 hover:-translate-y-1 hover:border-[#8E0B13]"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden">
                <ArchivalImage
                  src={item.images[0] ?? ''}
                  alt={item.title}
                  code={item.sku}
                  className="transition-transform duration-500 group-hover:scale-105"
                />
                <button
                  type="button"
                  data-cursor="bag"
                  onClick={(e) => {
                    e.stopPropagation();
                    playTick();
                    addItem(item);
                  }}
                  className="absolute top-2.5 right-2.5 bg-[#8E0B13] px-2.5 py-1 font-mono text-[9px] tracking-[0.18em] text-white uppercase opacity-95 transition-opacity hover:bg-[#0D0D0D] md:opacity-0 md:group-hover:opacity-100"
                >
                  + BAG
                </button>
              </div>
              <div className="mt-4 flex items-baseline justify-between gap-3">
                <h3
                  className="text-xl font-medium text-[#0D0D0D] group-hover:text-[#8E0B13]"
                  style={{ fontFamily: 'var(--font-serif)' }}
                >
                  {item.title}
                </h3>
                <span className="shrink-0 font-mono text-xs font-bold text-[#8E0B13]">
                  {formatINR(item.pricePaise)}
                </span>
              </div>
              <p className="mt-1 font-mono text-[10px] tracking-[0.14em] text-[#5C5C5C]">
                {item.sku} · {item.subtitle}
              </p>
            </article>
          ))}
        </div>
      </section>

      <ChannelFooter
        channel={channel}
        surfaceColor="#8E0B13"
        textColor="#FFFFFF"
        borderColor="rgba(255,255,255,0.22)"
      />
    </div>
  );
}
