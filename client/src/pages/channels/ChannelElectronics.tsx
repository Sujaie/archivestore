import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Pin, Plus, X, Zap } from 'lucide-react';
import { formatINR, type ChannelConfig } from '../../data/channels';
import type { Product } from '../../types/product';
import { useCartPreview } from '../../context/CartPreviewContext';
import { useBroadcast } from '../../context/BroadcastContext';
import { useBroadcastAudio } from '../../hooks/useBroadcastAudio';
import { ArchivalImage } from '../../components/ArchivalImage';
import { CircuitAsciiCanvas } from '../../components/CircuitAsciiCanvas';
import { ChannelFooter } from '../../components/ChannelFooter';

type SpecTab = 'SPECS' | 'ACOUSTICS' | 'MATERIALS';

export function ChannelElectronics({
  channel,
  products,
}: {
  channel: ChannelConfig;
  products: Product[];
}) {
  const { transitionTo } = useBroadcast();
  const { addItem } = useCartPreview();
  const { playTick } = useBroadcastAudio();
  const heroRef = useRef<HTMLElement>(null);

  const [selectedHeroIdx, setSelectedHeroIdx] = useState(0);
  const [activeSpecTab, setActiveSpecTab] = useState<SpecTab>('SPECS');
  const [pinnedSkus, setPinnedSkus] = useState<string[]>(() =>
    products.slice(0, 2).map((p) => p.sku),
  );
  const [cardTilts, setCardTilts] = useState<Record<string, { rx: number; ry: number }>>({});

  const flagshipItem = products[selectedHeroIdx] ?? products[0]!;

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-hw-reveal]',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform',
        },
      );
    }, heroRef);
    return () => ctx.revert();
  }, []);

  const togglePin = (sku: string) => {
    setPinnedSkus((prev) =>
      prev.includes(sku)
        ? prev.filter((c) => c !== sku)
        : prev.length >= 4
          ? prev
          : [...prev, sku],
    );
  };

  const handleCardMove = (sku: string, e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setCardTilts((prev) => ({
      ...prev,
      [sku]: { rx: -ny * 9, ry: nx * 11 },
    }));
  };

  const resetCardTilt = (sku: string) => {
    setCardTilts((prev) => ({
      ...prev,
      [sku]: { rx: 0, ry: 0 },
    }));
  };

  const handleQuickAdd = (item: Product) => {
    playTick();
    addItem(item);
  };

  const pinnedItems = products.filter((p) => pinnedSkus.includes(p.sku));
  const wideBlueprintItem = products[1] ?? products[0]!;
  const verticalCards = products.filter((p) => p.sku !== wideBlueprintItem.sku);

  return (
    <div
      data-theme="ch01"
      className="relative min-h-screen w-full bg-[#0D1015] text-[#FFFFFF]"
      style={{ fontFamily: 'var(--font-body)' }}
    >
      {/* Live Electric ASCII Circuit-Flow Background */}
      <div className="pointer-events-none fixed inset-0 z-0 opacity-90">
        <CircuitAsciiCanvas />
      </div>

      {/* Flagship Asymmetric Hardware Showcase */}
      <section
        ref={heroRef}
        className="relative z-10 flex min-h-[100dvh] w-full flex-col justify-center overflow-hidden px-5 pt-12 pb-32 sm:px-10"
      >
        <div className="mx-auto w-full max-w-7xl">
          <div
            data-hw-reveal
            className="mb-8 flex items-center justify-between font-mono text-[10px] tracking-[0.24em] text-[#7A8291] uppercase"
          >
            <span className="flex items-center gap-2 text-white">
              <Zap className="h-3.5 w-3.5 text-[#1A5CFF]" />
              CH 01 // PRECISION HARDWARE LAB
            </span>
            <span className="text-[#38BDF8]">VOLTAGE BUS ACTIVE</span>
          </div>

          <div
            data-hw-reveal
            className="relative overflow-hidden border border-[#1A5CFF]/35 bg-[#11151D]/82 p-6 shadow-[0_32px_90px_rgba(0,0,0,0.75)] backdrop-blur-xl sm:p-10"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-6 right-4 font-bold tracking-[-0.04em] text-white/[0.04] uppercase select-none"
              style={{
                fontFamily: 'var(--font-grotesk)',
                fontSize: 'clamp(4rem, 13vw, 11rem)',
                lineHeight: 0.9,
              }}
            >
              ARC-01 // MK.IV
            </div>

            <div className="relative z-10 grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <div
                  className="relative mx-auto max-w-md border border-[#38BDF8]/40 bg-[#0D1015] p-3 shadow-[0_0_55px_rgba(26,92,255,0.28)] transition-transform duration-500 hover:rotate-0"
                  style={{ transform: 'perspective(1000px) rotateY(4deg) rotateX(2deg)' }}
                >
                  <div
                    role="button"
                    tabIndex={0}
                    data-cursor="inspect"
                    onClick={() => {
                      playTick();
                      transitionTo(`/product/${flagshipItem.slug}`);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        playTick();
                        transitionTo(`/product/${flagshipItem.slug}`);
                      }
                    }}
                    className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden border border-white/10"
                  >
                    <ArchivalImage
                      src={flagshipItem.images[0] ?? ''}
                      alt={flagshipItem.title}
                      code={flagshipItem.sku}
                      loading="eager"
                    />
                    <span className="absolute top-3 left-3 bg-[#1A5CFF] px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.2em] text-white uppercase">
                      {flagshipItem.sku}
                    </span>
                  </div>

                  <div className="mt-3 flex gap-1.5">
                    {products.slice(0, 4).map((item, idx) => (
                      <button
                        key={item.sku}
                        type="button"
                        data-cursor="inspect"
                        onClick={() => setSelectedHeroIdx(idx)}
                        className={`flex-1 py-1.5 font-mono text-[10px] tracking-[0.16em] transition-colors ${
                          idx === selectedHeroIdx
                            ? 'bg-[#1A5CFF] text-white'
                            : 'bg-white/5 text-[#7A8291] hover:text-white'
                        }`}
                      >
                        MK.0{idx + 1}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6">
                <p className="font-mono text-[10px] tracking-[0.24em] text-[#38BDF8] uppercase">
                  FLAGSHIP INSTRUMENT // {String(flagshipItem.channelMeta?.edition ?? flagshipItem.tag)}
                </p>
                <h1
                  data-cursor="inspect"
                  onClick={() => {
                    playTick();
                    transitionTo(`/product/${flagshipItem.slug}`);
                  }}
                  className="mt-3 cursor-pointer text-[clamp(2rem,4.4vw,3.6rem)] leading-[1.02] font-bold tracking-tight text-white uppercase transition-colors hover:text-[#38BDF8]"
                  style={{ fontFamily: 'var(--font-grotesk)' }}
                >
                  {flagshipItem.title}
                </h1>
                <p className="mt-4 text-sm leading-relaxed text-[#9CA3AF]">
                  {flagshipItem.description}
                </p>

                <div className="mt-7 border border-white/15 bg-[#0D1015]/90 p-4">
                  <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
                    {(['SPECS', 'ACOUSTICS', 'MATERIALS'] as const).map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        data-cursor="inspect"
                        onClick={() => setActiveSpecTab(tab)}
                        className={`px-3 py-1 font-mono text-[10px] tracking-[0.18em] uppercase transition-colors ${
                          activeSpecTab === tab
                            ? 'bg-[#1A5CFF] text-white'
                            : 'bg-white/5 text-[#7A8291] hover:text-white'
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>

                  <div className="mt-4 min-h-[3.25rem] font-mono text-xs leading-relaxed">
                    {activeSpecTab === 'SPECS' && (
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[#7A8291]">CHASSIS DIMENSIONS</span>
                        <span className="text-white">
                          {flagshipItem.specs.dimensions ?? 'STANDARD'} ·{' '}
                          {flagshipItem.specs.weight ?? ''}
                        </span>
                      </div>
                    )}
                    {activeSpecTab === 'ACOUSTICS' && (
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[#7A8291]">SIGNAL ARCHITECTURE</span>
                        <span className="text-[#38BDF8]">
                          {flagshipItem.specs.acoustics ?? flagshipItem.subtitle}
                        </span>
                      </div>
                    )}
                    {activeSpecTab === 'MATERIALS' && (
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[#7A8291]">ALLOY &amp; FINISH</span>
                        <span className="text-white">
                          {flagshipItem.specs.material ?? 'PRECISION ALLOY'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="block font-mono text-[10px] tracking-[0.18em] text-[#7A8291]">
                      ALLOCATION PRICE · {String(flagshipItem.stock).padStart(2, '0')} UNITS
                    </span>
                    <span className="font-mono text-2xl font-bold text-white">
                      {formatINR(flagshipItem.pricePaise)}
                    </span>
                  </div>

                  <button
                    type="button"
                    data-cursor="bag"
                    onClick={() => handleQuickAdd(flagshipItem)}
                    className="inline-flex items-center gap-2 bg-[#1A5CFF] px-6 py-3.5 font-mono text-xs font-bold tracking-[0.2em] text-white uppercase transition-colors hover:bg-white hover:text-[#0D1015]"
                  >
                    <Plus className="h-4 w-4" />
                    ADD TO BAG
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Staggered Bento-Precision Catalog Layout */}
      <section className="relative z-10 mx-auto max-w-7xl px-5 pb-32 sm:px-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] tracking-[0.2em] text-[#7A8291] uppercase">
          <span>BENTO HARDWARE MATRIX // STAGGERED LOTS</span>
          <span>PIN LOTS BELOW TO COMPARE</span>
        </div>

        {/* Wide Featured Blueprint Card */}
        <article
          data-cursor="inspect"
          onClick={() => {
            playTick();
            transitionTo(`/product/${wideBlueprintItem.slug}`);
          }}
          onPointerMove={(e) => handleCardMove(wideBlueprintItem.sku, e)}
          onPointerLeave={() => resetCardTilt(wideBlueprintItem.sku)}
          className="mb-6 grid cursor-pointer gap-6 border border-[#1A5CFF]/35 bg-[#141820]/88 p-5 backdrop-blur-lg transition-colors hover:border-[#38BDF8] lg:grid-cols-12"
          style={{
            transform: `perspective(1000px) rotateX(${(cardTilts[wideBlueprintItem.sku]?.rx ?? 0).toFixed(2)}deg) rotateY(${(
              cardTilts[wideBlueprintItem.sku]?.ry ?? 0
            ).toFixed(2)}deg)`,
            transition: 'transform 140ms ease-out, border-color 200ms ease',
          }}
        >
          <div className="aspect-[16/10] overflow-hidden border border-white/10 lg:col-span-6">
            <ArchivalImage
              src={wideBlueprintItem.images[0] ?? ''}
              alt={wideBlueprintItem.title}
              code={wideBlueprintItem.sku}
            />
          </div>
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-[#38BDF8]">
                <span>BLUEPRINT LOT // {wideBlueprintItem.sku}</span>
                <span>{String(wideBlueprintItem.stock).padStart(2, '0')} UNITS</span>
              </div>
              <h2
                className="mt-3 text-2xl font-bold text-white uppercase sm:text-3xl"
                style={{ fontFamily: 'var(--font-grotesk)' }}
              >
                {wideBlueprintItem.title}
              </h2>
              <p className="mt-2 font-mono text-xs text-[#7A8291]">{wideBlueprintItem.subtitle}</p>
              <p className="mt-4 font-mono text-[11px] text-white/80">
                {wideBlueprintItem.specs.material ?? ''} · {wideBlueprintItem.specs.acoustics ?? ''}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <span className="font-mono text-lg font-bold text-white">
                {formatINR(wideBlueprintItem.pricePaise)}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  data-cursor="inspect"
                  onClick={(e) => {
                    e.stopPropagation();
                    togglePin(wideBlueprintItem.sku);
                  }}
                  className={`inline-flex items-center gap-1 border px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] uppercase ${
                    pinnedSkus.includes(wideBlueprintItem.sku)
                      ? 'border-[#1A5CFF] bg-[#1A5CFF] text-white'
                      : 'border-white/20 text-[#7A8291] hover:text-white'
                  }`}
                >
                  <Pin className="h-3 w-3" />
                  {pinnedSkus.includes(wideBlueprintItem.sku) ? 'PINNED' : 'PIN'}
                </button>
                <button
                  type="button"
                  data-cursor="bag"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleQuickAdd(wideBlueprintItem);
                  }}
                  className="bg-white px-4 py-1.5 font-mono text-[10px] font-bold tracking-[0.16em] text-[#0D1015] uppercase hover:bg-[#1A5CFF] hover:text-white"
                >
                  + BAG
                </button>
              </div>
            </div>
          </div>
        </article>

        {/* Crisp Vertical Spec Cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {verticalCards.map((item, idx) => {
            const tilt = cardTilts[item.sku] ?? { rx: 0, ry: 0 };
            const isPinned = pinnedSkus.includes(item.sku);

            return (
              <article
                key={item.sku}
                data-cursor="inspect"
                onClick={() => {
                  playTick();
                  transitionTo(`/product/${item.slug}`);
                }}
                onPointerMove={(e) => handleCardMove(item.sku, e)}
                onPointerLeave={() => resetCardTilt(item.sku)}
                className="group flex cursor-pointer flex-col justify-between border border-white/15 bg-[#141820]/88 p-4 backdrop-blur-lg transition-colors duration-200 hover:border-[#1A5CFF]"
                style={{
                  transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                  transition: 'transform 140ms ease-out, border-color 200ms ease',
                }}
              >
                <div>
                  <div className="mb-3 flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-[#7A8291]">
                    <span>LOT // 0{idx === 0 ? 1 : idx + 2}</span>
                    <span className="text-[#38BDF8]">{String(item.stock).padStart(2, '0')} UNITS</span>
                  </div>

                  <div className="aspect-[4/5] w-full overflow-hidden border border-white/10">
                    <ArchivalImage
                      src={item.images[0] ?? ''}
                      alt={item.title}
                      code={item.sku}
                      className="transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>

                  <p className="mt-4 font-mono text-[10px] tracking-[0.18em] text-[#1A5CFF]">
                    {item.sku}
                  </p>
                  <h3
                    className="mt-1 text-lg font-bold tracking-tight text-white"
                    style={{ fontFamily: 'var(--font-grotesk)' }}
                  >
                    {item.title}
                  </h3>
                  <p className="mt-1.5 font-mono text-[10px] tracking-[0.14em] text-[#7A8291]">
                    {item.subtitle}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3">
                  <span className="font-mono text-sm font-bold text-white">
                    {formatINR(item.pricePaise)}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      data-cursor="inspect"
                      onClick={(e) => {
                        e.stopPropagation();
                        togglePin(item.sku);
                      }}
                      className={`inline-flex items-center gap-1 border px-2 py-1 font-mono text-[10px] tracking-[0.14em] uppercase ${
                        isPinned
                          ? 'border-[#1A5CFF] bg-[#1A5CFF] text-white'
                          : 'border-white/20 text-[#7A8291] hover:border-white hover:text-white'
                      }`}
                    >
                      <Pin className="h-3 w-3" />
                      {isPinned ? 'PINNED' : 'PIN'}
                    </button>
                    <button
                      type="button"
                      data-cursor="bag"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleQuickAdd(item);
                      }}
                      className="border border-white/20 px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-white uppercase hover:border-[#1A5CFF] hover:bg-[#1A5CFF]"
                    >
                      + BAG
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Pin to Spec Compare Matrix */}
        <div className="mt-10 border border-[#1A5CFF]/40 bg-[#141820]/90 p-5 backdrop-blur-lg">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3 font-mono text-[11px] tracking-[0.18em] uppercase">
            <span className="text-white">
              SPEC COMPARE MATRIX // {pinnedItems.length} PINNED
            </span>
            {pinnedItems.length > 0 && (
              <button
                type="button"
                onClick={() => setPinnedSkus([])}
                className="text-[10px] text-[#7A8291] hover:text-white"
              >
                CLEAR ALL
              </button>
            )}
          </div>

          {pinnedItems.length === 0 ? (
            <p className="pt-4 font-mono text-xs text-[#7A8291]">
              Select [ PIN ] on any hardware unit above to compare dimensions and material specs.
            </p>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {pinnedItems.map((item) => (
                <div
                  key={item.sku}
                  className="flex flex-col justify-between border border-white/10 bg-[#0D1015] p-3 font-mono text-[10px]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-bold text-white">{item.title}</span>
                    <button
                      type="button"
                      aria-label={`Unpin ${item.title}`}
                      onClick={() => togglePin(item.sku)}
                      className="text-[#7A8291] hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="mt-3 space-y-1 text-[#7A8291]">
                    <div>DIM: {item.specs.dimensions ?? 'STANDARD'}</div>
                    <div>MAT: {item.specs.material ?? 'ALLOY'}</div>
                    <div className="text-[#38BDF8]">PRICE: {formatINR(item.pricePaise)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="relative z-10">
        <ChannelFooter
          channel={channel}
          surfaceColor="#141820"
          textColor="#FFFFFF"
          borderColor="rgba(255,255,255,0.12)"
        />
      </div>
    </div>
  );
}
