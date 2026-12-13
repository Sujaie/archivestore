import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { RotateCw } from 'lucide-react';
import { formatINR, type ChannelConfig } from '../../data/channels';
import type { Product } from '../../types/product';
import { useCartPreview } from '../../context/CartPreviewContext';
import { useBroadcast } from '../../context/BroadcastContext';
import { useBroadcastAudio } from '../../hooks/useBroadcastAudio';
import { ArchivalImage } from '../../components/ArchivalImage';
import { ChannelFooter } from '../../components/ChannelFooter';

gsap.registerPlugin(ScrollTrigger);

const PANTRY_FILTERS = ['ALL', 'VEGAN', 'ORGANIC', 'SINGLE-ORIGIN', 'GLUTEN-FREE'] as const;
type PantryFilter = (typeof PANTRY_FILTERS)[number];

export function ChannelPantry({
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
  const sealRef = useRef<SVGSVGElement>(null);
  const [flippedSkus, setFlippedSkus] = useState<Record<string, boolean>>({});
  const [activeDietary, setActiveDietary] = useState<PantryFilter>('ALL');

  const filteredProducts =
    activeDietary === 'ALL'
      ? products
      : products.filter((item) => {
          const tags = Array.isArray(item.channelMeta?.dietary)
            ? item.channelMeta.dietary.map((t) => String(t).toUpperCase().replace(/\s+/g, '-'))
            : [];
          return tags.includes(activeDietary);
        });

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (sealRef.current) {
        gsap.to(sealRef.current, {
          rotation: 360,
          ease: 'none',
          scrollTrigger: {
            trigger: rootRef.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.6,
          },
        });
      }
    }, rootRef);
    return () => ctx.revert();
  }, []);

  const toggleFlip = (sku: string) => {
    setFlippedSkus((prev) => ({ ...prev, [sku]: !prev[sku] }));
  };

  return (
    <div
      ref={rootRef}
      data-theme="ch07"
      className="relative min-h-screen w-full bg-[#FAF6EE] p-3 text-[#1E1916] sm:p-6"
      style={{ fontFamily: 'var(--font-mono)' }}
    >
      <div
        aria-hidden="true"
        className="film-grain pointer-events-none fixed inset-0 z-0"
        style={{ opacity: 0.03 }}
      />

      <div className="relative z-10 border-2 border-[#2D4739] p-1.5">
        <div className="border border-[#D9381E]">
          <section className="relative overflow-hidden border-b border-[#2D4739]/30 px-5 py-12 sm:px-10 sm:py-16">
            <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-3xl">
                <div className="inline-flex items-center gap-2 border border-[#D9381E] bg-[#D9381E] px-3 py-1 text-[10px] font-bold tracking-[0.22em] text-[#FAF6EE] uppercase">
                  CH 07 // RETRO BOTANICAL PRINTSHOP
                </div>

                <h1
                  className="mt-5 text-[clamp(2.8rem,8.5vw,6.8rem)] leading-[0.92] font-semibold tracking-tight text-[#2D4739]"
                  style={{ fontFamily: 'var(--font-serif)' }}
                >
                  Apothecary &amp; <span className="italic text-[#D9381E]">Pantry</span>
                </h1>

                <p className="mt-5 max-w-xl text-xs leading-relaxed tracking-wide text-[#1E1916]/85 sm:text-sm">
                  {channel.tagline} {channel.descriptor}
                </p>
              </div>

              <div className="shrink-0 self-end lg:self-center">
                <svg
                  ref={sealRef}
                  viewBox="0 0 180 180"
                  className="h-36 w-36 text-[#2D4739] sm:h-44 sm:w-44"
                  aria-label="Small Batch Archive Pantry Est 2026 Seal"
                >
                  <defs>
                    <path
                      id="batchSealPath"
                      d="M 90, 90 m -64, 0 a 64,64 0 1,1 128,0 a 64,64 0 1,1 -128,0"
                    />
                  </defs>
                  <circle
                    cx="90"
                    cy="90"
                    r="82"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                  />
                  <circle cx="90" cy="90" r="46" fill="none" stroke="#D9381E" strokeWidth="1.5" />
                  <text fill="currentColor" fontSize="10.5" fontWeight="700" letterSpacing="3.4">
                    <textPath href="#batchSealPath">
                      SMALL BATCH · ARCHIVE PANTRY · EST 2026 ·
                    </textPath>
                  </text>
                  <text
                    x="90"
                    y="87"
                    textAnchor="middle"
                    fill="#D9381E"
                    fontSize="11"
                    fontWeight="700"
                    letterSpacing="2"
                  >
                    CH 07
                  </text>
                  <text
                    x="90"
                    y="103"
                    textAnchor="middle"
                    fill="currentColor"
                    fontSize="9"
                    letterSpacing="1.5"
                  >
                    LOT 2026
                  </text>
                </svg>
              </div>
            </div>
          </section>

          <section className="mx-auto max-w-7xl px-5 pt-14 pb-32 sm:px-10">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#2D4739]/25 pb-3 text-[11px] tracking-[0.18em] text-[#2D4739] uppercase">
              <span>HARVEST INDEX // FLIP CARDS FOR TASTING METERS</span>
              <span className="text-[#D9381E]">
                {filteredProducts.length} SMALL-BATCH PROVISIONS
              </span>
            </div>

            <div className="mb-8 flex flex-wrap gap-2">
              {PANTRY_FILTERS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    playTick();
                    setActiveDietary(tag);
                  }}
                  className={`border px-3 py-1.5 text-[10px] font-bold tracking-[0.16em] uppercase transition-colors ${
                    activeDietary === tag
                      ? 'border-[#2D4739] bg-[#2D4739] text-[#FAF6EE]'
                      : 'border-[#2D4739]/30 text-[#2D4739] hover:border-[#D9381E] hover:text-[#D9381E]'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
              {filteredProducts.map((item) => {
                const isFlipped = Boolean(flippedSkus[item.sku]);
                const tn = item.channelMeta?.tastingNotes ?? {
                  roast: 50,
                  acidity: 50,
                  spice: 50,
                  sweetness: 50,
                };
                const origin = String(
                  item.channelMeta?.origin ?? item.specs.origin ?? 'ESTATE HARVEST',
                );
                const batchCode = String(item.channelMeta?.batchCode ?? item.tag);
                const dietary = Array.isArray(item.channelMeta?.dietary)
                  ? item.channelMeta.dietary.join(' · ')
                  : 'SMALL BATCH';
                const notes = String(item.channelMeta?.notes ?? item.description);

                const meters = [
                  { label: 'ROAST', val: tn.roast },
                  { label: 'ACIDITY', val: tn.acidity },
                  { label: 'SPICE', val: tn.spice },
                  { label: 'SWEETNESS', val: tn.sweetness },
                ];

                return (
                  <div
                    key={item.sku}
                    className="h-[470px] transition-transform duration-300 hover:-translate-y-1.5"
                    style={{ perspective: '1100px' }}
                  >
                    <div
                      className="relative h-full w-full transition-transform duration-500"
                      style={{
                        transformStyle: 'preserve-3d',
                        transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                      }}
                    >
                      {/* Front Face */}
                      <article
                        className="absolute inset-0 flex flex-col justify-between border border-[#2D4739] bg-[#F1EAD9] p-4"
                        style={{ backfaceVisibility: 'hidden' }}
                      >
                        <div>
                          <div className="flex items-center justify-between text-[10px] tracking-[0.16em] text-[#2D4739]">
                            <span>{item.sku}</span>
                            <span className="text-[#D9381E]">{batchCode}</span>
                          </div>

                          <div
                            role="button"
                            tabIndex={0}
                            data-cursor="inspect"
                            onClick={() => {
                              playTick();
                              transitionTo(`/product/${item.slug}`);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                playTick();
                                transitionTo(`/product/${item.slug}`);
                              }
                            }}
                            className="mt-3 aspect-[4/3] w-full cursor-pointer overflow-hidden border border-[#2D4739]/35"
                          >
                            <ArchivalImage
                              src={item.images[0] ?? ''}
                              alt={item.title}
                              code={item.sku}
                            />
                          </div>

                          <h2
                            data-cursor="inspect"
                            onClick={() => {
                              playTick();
                              transitionTo(`/product/${item.slug}`);
                            }}
                            className="mt-4 cursor-pointer text-2xl leading-tight font-semibold text-[#1E1916] transition-colors hover:text-[#D9381E]"
                            style={{ fontFamily: 'var(--font-serif)' }}
                          >
                            {item.title}
                          </h2>
                          <p className="mt-1.5 text-[10px] tracking-[0.14em] text-[#2D4739]">
                            {item.subtitle}
                          </p>
                        </div>

                        <div className="space-y-3 border-t border-[#2D4739]/25 pt-3">
                          <div className="flex items-center justify-between text-xs font-bold">
                            <span>{formatINR(item.pricePaise)}</span>
                            <button
                              type="button"
                              data-cursor="bag"
                              onClick={(e) => {
                                e.stopPropagation();
                                playTick();
                                addItem(item);
                              }}
                              className="bg-[#2D4739] px-2.5 py-1 text-[10px] tracking-[0.14em] text-[#FAF6EE] uppercase hover:bg-[#D9381E]"
                            >
                              + BAG
                            </button>
                          </div>

                          <button
                            type="button"
                            data-cursor="inspect"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFlip(item.sku);
                            }}
                            className="flex w-full items-center justify-center gap-1.5 border border-[#2D4739] bg-[#FAF6EE] py-2 text-[10px] font-bold tracking-[0.16em] text-[#2D4739] uppercase transition-colors hover:border-[#D9381E] hover:bg-[#D9381E] hover:text-[#FAF6EE]"
                          >
                            <RotateCw className="h-3 w-3" />
                            [ TASTING NOTES ↻ ]
                          </button>
                        </div>
                      </article>

                      {/* Back Face: Apothecary Origin & DB Flavor Meters */}
                      <article
                        className="absolute inset-0 flex flex-col justify-between border-2 border-[#D9381E] bg-[#FAF6EE] p-5"
                        style={{
                          backfaceVisibility: 'hidden',
                          transform: 'rotateY(180deg)',
                        }}
                      >
                        <div>
                          <div className="border-b border-[#2D4739]/30 pb-2.5">
                            <span className="block text-[9px] tracking-[0.2em] text-[#D9381E] uppercase">
                              APOTHECARY TASTING LABEL
                            </span>
                            <h3
                              data-cursor="inspect"
                              onClick={() => {
                                playTick();
                                transitionTo(`/product/${item.slug}`);
                              }}
                              className="mt-1 cursor-pointer text-xl font-semibold text-[#1E1916] transition-colors hover:text-[#D9381E]"
                              style={{ fontFamily: 'var(--font-serif)' }}
                            >
                              {item.title}
                            </h3>
                          </div>

                          <div className="mt-3 space-y-1 text-[10px] tracking-[0.12em] text-[#2D4739]">
                            <div>ORIGIN: {origin}</div>
                            <div className="inline-block border border-[#2D4739] px-1.5 py-0.5 text-[9px]">
                              {dietary}
                            </div>
                          </div>

                          <p className="mt-4 line-clamp-3 text-[11px] leading-relaxed text-[#1E1916]/85">
                            {notes}
                          </p>

                          <div className="mt-5 space-y-2.5">
                            {meters.map((m) => (
                              <div key={m.label} className="text-[9px] tracking-[0.16em]">
                                <div className="mb-1 flex justify-between">
                                  <span>{m.label}</span>
                                  <span>{m.val}%</span>
                                </div>
                                <div className="h-1.5 w-full bg-[#2D4739]/15">
                                  <div
                                    className="h-full bg-[#D9381E]"
                                    style={{ width: `${m.val}%` }}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <button
                          type="button"
                          data-cursor="inspect"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFlip(item.sku);
                          }}
                          className="flex w-full items-center justify-center gap-1.5 border border-[#2D4739] bg-[#2D4739] py-2 text-[10px] font-bold tracking-[0.16em] text-[#FAF6EE] uppercase hover:border-[#D9381E] hover:bg-[#D9381E]"
                        >
                          <RotateCw className="h-3 w-3" />
                          [ RETURN TO PLATE ↻ ]
                        </button>
                      </article>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <ChannelFooter
            channel={channel}
            surfaceColor="#F1EAD9"
            textColor="#1E1916"
            borderColor="rgba(45, 71, 57, 0.3)"
          />
        </div>
      </div>
    </div>
  );
}
