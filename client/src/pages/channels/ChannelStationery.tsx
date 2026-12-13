import { useState } from 'react';
import { LayoutList, Columns2 } from 'lucide-react';
import { formatINR, type ChannelConfig } from '../../data/channels';
import type { Product } from '../../types/product';
import { useCartPreview } from '../../context/CartPreviewContext';
import { useBroadcast } from '../../context/BroadcastContext';
import { useBroadcastAudio } from '../../hooks/useBroadcastAudio';
import { ArchivalImage } from '../../components/ArchivalImage';
import { PaperInkCanvas } from '../../components/PaperInkCanvas';
import { SkuBarcode } from '../../components/SkuBarcode';
import { ChannelFooter } from '../../components/ChannelFooter';

export function ChannelStationery({
  channel,
  products,
}: {
  channel: ChannelConfig;
  products: Product[];
}) {
  const { transitionTo } = useBroadcast();
  const { addItem } = useCartPreview();
  const { playTick } = useBroadcastAudio();
  const [viewMode, setViewMode] = useState<'zine' | 'dense'>('zine');
  const heroItem = products[1] ?? products[0]!;

  return (
    <div
      data-theme="ch04"
      className="relative min-h-screen w-full bg-[#F4F1EA] text-[#141414]"
      style={{ fontFamily: 'var(--font-mono)' }}
    >
      {/* Live Interactive Paper & Ink Drafting Background */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <PaperInkCanvas />
      </div>

      {/* Swiss Magazine Spread Hero */}
      <section className="relative z-10 overflow-hidden border-b border-[#141414]/15 px-5 pt-10 pb-24 sm:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 text-[10px] tracking-[0.22em] text-[#8A8985] uppercase">
            <span>SURAKARTA / ARCHIVE INDEX · CH 04</span>
            <span>EDITION 2026 // 120GSM COTTON</span>
          </div>

          <div className="relative mt-10 grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <span className="inline-block bg-[#1D4ED8] px-2.5 py-1 text-[10px] font-bold tracking-[0.2em] text-white uppercase">
                ARCHIVAL ZINE &amp; CATALOG
              </span>
              <h1
                className="mt-4 text-[clamp(2.8rem,9.5vw,8rem)] leading-[0.88] font-bold tracking-[-0.04em] text-[#141414] uppercase"
                style={{ fontFamily: 'var(--font-grotesk)' }}
              >
                PAPER &amp; INK INDEX
              </h1>
              <p className="mt-6 max-w-lg text-xs leading-relaxed tracking-wider text-[#141414]/85 sm:text-sm">
                {channel.tagline} {channel.descriptor}
              </p>
            </div>

            <div className="lg:col-span-4 lg:-ml-10">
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
                className="cursor-pointer border border-[#141414]/20 bg-[#EBE6DB]/95 p-3 shadow-[8px_8px_0px_rgba(29,78,216,0.22)] backdrop-blur-xs transition-transform duration-300 hover:-translate-y-0.5"
              >
                <div className="aspect-[4/5] w-full overflow-hidden border border-[#141414]/15">
                  <ArchivalImage
                    src={heroItem.images[0] ?? ''}
                    alt={heroItem.title}
                    code={heroItem.sku}
                    loading="eager"
                  />
                </div>
                <div className="mt-3">
                  <SkuBarcode sku={heroItem.sku} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Catalog Toolbar with Zine Spread / Dense Index Grid Toggle */}
      <section className="relative z-10 mx-auto max-w-7xl px-5 pt-14 pb-32 sm:px-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#141414]/15 pb-4">
          <div className="text-[11px] tracking-[0.2em] uppercase">
            FOLIO REGISTRY ({products.length} ARCHIVAL LOTS)
          </div>

          <div className="inline-flex border border-[#141414]/25 bg-[#EBE6DB] p-0.5">
            <button
              type="button"
              data-cursor="inspect"
              onClick={() => setViewMode('zine')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] tracking-[0.16em] uppercase transition-colors ${
                viewMode === 'zine' ? 'bg-[#1D4ED8] text-white' : 'text-[#141414]'
              }`}
            >
              <Columns2 className="h-3.5 w-3.5" />
              ZINE SPREAD
            </button>
            <button
              type="button"
              data-cursor="inspect"
              onClick={() => setViewMode('dense')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] tracking-[0.16em] uppercase transition-colors ${
                viewMode === 'dense' ? 'bg-[#1D4ED8] text-white' : 'text-[#141414]'
              }`}
            >
              <LayoutList className="h-3.5 w-3.5" />
              DENSE INDEX
            </button>
          </div>
        </div>

        {viewMode === 'zine' ? (
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {products.map((item) => (
              <article
                key={item.sku}
                data-cursor="inspect"
                onClick={() => {
                  playTick();
                  transitionTo(`/product/${item.slug}`);
                }}
                className="group grid cursor-pointer gap-5 border border-[#141414]/15 bg-[#FAF8F4]/90 p-5 backdrop-blur-xs transition-all duration-300 hover:border-[#1D4ED8] sm:grid-cols-12"
              >
                <div className="aspect-[4/5] overflow-hidden border border-[#141414]/15 sm:col-span-5">
                  <ArchivalImage
                    src={item.images[0] ?? ''}
                    alt={item.title}
                    code={item.sku}
                    className="transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-col justify-between sm:col-span-7">
                  <div>
                    <SkuBarcode sku={item.sku} className="text-[#141414]" />
                    <h2
                      className="mt-4 text-2xl font-bold tracking-tight text-[#141414]"
                      style={{ fontFamily: 'var(--font-grotesk)' }}
                    >
                      {item.title}
                    </h2>
                    <p className="mt-2 text-[11px] tracking-[0.14em] text-[#8A8985]">
                      {item.subtitle}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#141414]/15 pt-3 text-xs">
                    <span className="font-bold text-[#1D4ED8]">{formatINR(item.pricePaise)}</span>
                    <button
                      type="button"
                      data-cursor="bag"
                      onClick={(e) => {
                        e.stopPropagation();
                        playTick();
                        addItem(item);
                      }}
                      className="tracking-[0.18em] uppercase transition-colors hover:text-[#1D4ED8]"
                    >
                      [ + BAG ]
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="divide-y divide-[#141414]/15 border border-[#141414]/15 bg-[#FAF8F4]/92 backdrop-blur-xs">
            {products.map((item) => (
              <article
                key={item.sku}
                data-cursor="inspect"
                onClick={() => {
                  playTick();
                  transitionTo(`/product/${item.slug}`);
                }}
                className="grid cursor-pointer items-center gap-4 px-5 py-4 transition-colors hover:bg-[#1D4ED8]/5 sm:grid-cols-12"
              >
                <div className="sm:col-span-2">
                  <SkuBarcode sku={item.sku} />
                </div>
                <div className="sm:col-span-5">
                  <h2
                    className="text-lg font-bold text-[#141414]"
                    style={{ fontFamily: 'var(--font-grotesk)' }}
                  >
                    {item.title}
                  </h2>
                </div>
                <div className="text-[11px] text-[#8A8985] sm:col-span-3">{item.subtitle}</div>
                <div className="flex items-center justify-between gap-3 font-bold text-[#1D4ED8] sm:col-span-2 sm:justify-end">
                  <span>{formatINR(item.pricePaise)}</span>
                  <button
                    type="button"
                    data-cursor="bag"
                    onClick={(e) => {
                      e.stopPropagation();
                      playTick();
                      addItem(item);
                    }}
                    className="border border-[#141414]/20 px-2 py-0.5 text-[10px] tracking-[0.14em] text-[#141414] uppercase hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
                  >
                    + BAG
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <div className="relative z-10">
        <ChannelFooter
          channel={channel}
          surfaceColor="#EBE6DB"
          textColor="#141414"
          borderColor="rgba(20,20,20,0.16)"
        />
      </div>
    </div>
  );
}
