import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { formatINR, type ChannelConfig } from '../../data/channels';
import type { Product } from '../../types/product';
import { useCartPreview } from '../../context/CartPreviewContext';
import { useBroadcast } from '../../context/BroadcastContext';
import { useBroadcastAudio } from '../../hooks/useBroadcastAudio';
import { ArchivalImage } from '../../components/ArchivalImage';
import { ChannelFooter } from '../../components/ChannelFooter';

gsap.registerPlugin(ScrollTrigger);

export function ChannelClothes({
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
  const bgTextRef = useRef<HTMLDivElement>(null);
  const fgCardRef = useRef<HTMLDivElement>(null);
  const marqueeRef = useRef<HTMLDivElement>(null);
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (bgTextRef.current && fgCardRef.current) {
        gsap.to(bgTextRef.current, {
          yPercent: 22,
          ease: 'none',
          scrollTrigger: {
            trigger: rootRef.current,
            start: 'top top',
            end: '+=600',
            scrub: true,
          },
        });
        gsap.to(fgCardRef.current, {
          yPercent: -12,
          ease: 'none',
          scrollTrigger: {
            trigger: rootRef.current,
            start: 'top top',
            end: '+=600',
            scrub: true,
          },
        });
      }

      if (marqueeRef.current) {
        const marqueeAnim = gsap.to(marqueeRef.current, {
          xPercent: -50,
          repeat: -1,
          duration: 14,
          ease: 'none',
        });

        ScrollTrigger.create({
          trigger: rootRef.current,
          start: 'top top',
          end: 'bottom bottom',
          onUpdate: (self) => {
            const velBoost = Math.min(4.5, 1 + Math.abs(self.getVelocity()) / 450);
            gsap.to(marqueeAnim, {
              timeScale: velBoost,
              duration: 0.25,
              overwrite: true,
            });
          },
        });
      }
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const handleSizePick = (item: Product, size: string) => {
    playTick();
    setSelectedSizes((prev) => ({ ...prev, [item.sku]: size }));
    addItem(item, size);
  };

  const heroItem = products[0]!;

  return (
    <div
      ref={rootRef}
      data-theme="ch02"
      className="min-h-screen w-full text-[#111111]"
      style={{ fontFamily: 'var(--font-grotesk)' }}
    >
      {/* Electric Sky Cyan Gradient Hero with Halftone Sheen & Multi-Plane Parallax */}
      <section
        className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden px-5 pt-16 pb-32 sm:px-10"
        style={{
          background:
            'radial-gradient(circle at 22% 18%, rgba(255,255,255,0.34) 0%, transparent 45%), linear-gradient(165deg, #00A8E8 0%, #39C0F2 52%, #67D2F5 100%)',
        }}
      >
        <div className="pointer-events-none absolute top-6 left-6 z-20 font-mono text-[10px] tracking-[0.22em] text-[#111111]/80 uppercase">
          CH 02 // HIGH-VOLTAGE DROP
        </div>
        <div className="pointer-events-none absolute top-6 right-6 z-20 bg-[#E5FF29] px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.18em] text-[#111111] uppercase">
          520GSM + 3L SHELL
        </div>

        <div
          ref={bgTextRef}
          aria-hidden="true"
          className="pointer-events-none relative z-0 w-full text-center text-[#E5FF29] uppercase select-none"
          style={{
            fontFamily: 'var(--font-condensed)',
            fontSize: 'clamp(4.6rem, 20vw, 17rem)',
            lineHeight: 0.84,
            letterSpacing: '0.01em',
          }}
        >
          STREET DROP
        </div>

        <div
          ref={fgCardRef}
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
          className="relative z-10 -mt-10 w-full max-w-sm cursor-pointer border-2 border-[#111111] bg-white p-3 shadow-[12px_12px_0px_#111111] sm:-mt-24"
        >
          <div className="relative aspect-[4/5] w-full overflow-hidden border border-[#111111]/20">
            <ArchivalImage
              src={heroItem.images[0] ?? ''}
              alt={heroItem.title}
              code={heroItem.sku}
              loading="eager"
            />
            <span className="absolute bottom-3 left-3 bg-[#E5FF29] px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.16em] text-[#111111] uppercase">
              {heroItem.tag} // {formatINR(heroItem.pricePaise)}
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <h1
              className="text-2xl tracking-wide text-[#111111] uppercase"
              style={{ fontFamily: 'var(--font-condensed)' }}
            >
              {heroItem.title}
            </h1>
            <span className="font-mono text-[10px] font-bold tracking-[0.14em] text-[#111111]/70">
              {heroItem.sku}
            </span>
          </div>
        </div>
      </section>

      {/* Scroll-Velocity Kinetic Marquee Banner */}
      <div className="overflow-hidden border-y-2 border-[#111111] bg-[#E5FF29] py-3 text-[#111111]">
        <div ref={marqueeRef} className="flex w-max whitespace-nowrap">
          {Array.from({ length: 8 }).map((_, i) => (
            <span
              key={i}
              className="mx-6 text-2xl tracking-wider uppercase sm:text-3xl"
              style={{ fontFamily: 'var(--font-condensed)' }}
            >
              ARCHIVE DROP // STREETWEAR EDITION · CH 02 ·
            </span>
          ))}
        </div>
      </div>

      {/* Frosted Sky-Glass Drop Preview Strip */}
      <section
        className="px-5 py-14 sm:px-10"
        style={{ background: 'linear-gradient(180deg, #67D2F5 0%, #B8EBFA 60%, #FFFFFF 100%)' }}
      >
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2
              className="text-4xl tracking-wide text-[#111111] uppercase sm:text-6xl"
              style={{ fontFamily: 'var(--font-condensed)' }}
            >
              CONCRETE TRANSIT CAPSULE
            </h2>
            <p className="max-w-md text-sm font-medium text-[#111111]/85">{channel.tagline}</p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((item) => {
              const activeSize = selectedSizes[item.sku];
              const sizeOptions = item.variants.length > 0 ? item.variants : ['S', 'M', 'L', 'XL'];
              return (
                <article
                  key={item.sku}
                  data-cursor="inspect"
                  onClick={() => {
                    playTick();
                    transitionTo(`/product/${item.slug}`);
                  }}
                  className="group relative flex cursor-pointer flex-col justify-between overflow-hidden border border-white/40 bg-white/25 p-3 backdrop-blur-md transition-all duration-300 hover:border-[#111111] hover:bg-white"
                >
                  <div>
                    <div className="relative aspect-[4/5] w-full overflow-hidden">
                      <ArchivalImage
                        src={item.images[0] ?? ''}
                        alt={item.title}
                        code={item.sku}
                        className="transition-transform duration-500 group-hover:scale-105"
                      />

                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute inset-x-0 bottom-0 translate-y-full bg-[#111111] px-2.5 py-2.5 text-white transition-transform duration-200 group-hover:translate-y-0 [@media(hover:none)]:translate-y-0"
                      >
                        <div className="flex items-center justify-between gap-1 font-mono text-[10px]">
                          <span className="tracking-[0.14em] text-[#E5FF29]">SIZE</span>
                          <div className="flex gap-1">
                            {sizeOptions.map((sz) => (
                              <button
                                key={sz}
                                type="button"
                                data-cursor="bag"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleSizePick(item, sz);
                                }}
                                className={`px-2 py-0.5 font-bold transition-colors ${
                                  activeSize === sz
                                    ? 'bg-[#E5FF29] text-[#111111]'
                                    : 'bg-white/10 text-white hover:bg-white hover:text-[#111111]'
                                }`}
                              >
                                {sz}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3">
                      <p className="font-mono text-[10px] tracking-[0.14em] text-[#111111]/65">
                        {item.sku}
                      </p>
                      <h3
                        className="mt-1 text-xl tracking-wide text-[#111111] uppercase"
                        style={{ fontFamily: 'var(--font-condensed)' }}
                      >
                        {item.title}
                      </h3>
                      <p className="mt-1 font-mono text-[10px] tracking-[0.12em] text-[#111111]/70">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#111111]/15 pt-2.5 font-mono text-xs font-bold text-[#111111]">
                    <span>{formatINR(item.pricePaise)}</span>
                    <span className="bg-[#E5FF29] px-2 py-0.5 text-[10px]">
                      {activeSize ? `SIZE ${activeSize}` : 'HOVER FOR SIZE'}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-white px-5 pt-10 pb-20 text-[#111111] sm:px-10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 border-t-2 border-[#111111] pt-8">
          <div className="font-mono text-xs tracking-[0.18em] uppercase">
            DROP 02 // ALL GARMENTS PRE-SHRUNK &amp; NUMBERED
          </div>
          <div className="font-mono text-xs font-bold tracking-[0.18em] uppercase">
            {Object.keys(selectedSizes).length} SIZE(S) TAGGED
          </div>
        </div>
      </section>

      <ChannelFooter
        channel={channel}
        surfaceColor="#111111"
        textColor="#FFFFFF"
        borderColor="#111111"
      />
    </div>
  );
}
