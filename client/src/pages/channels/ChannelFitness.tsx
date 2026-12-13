import { useState } from 'react';
import { Activity, ShieldCheck } from 'lucide-react';
import { formatINR, type ChannelConfig } from '../../data/channels';
import type { Product } from '../../types/product';
import { useCartPreview } from '../../context/CartPreviewContext';
import { useBroadcast } from '../../context/BroadcastContext';
import { useBroadcastAudio } from '../../hooks/useBroadcastAudio';
import { ArchivalImage } from '../../components/ArchivalImage';
import { KineticPulseCanvas } from '../../components/KineticPulseCanvas';
import { ChannelFooter } from '../../components/ChannelFooter';

type EquipmentCategory = 'ALL' | 'MOBILITY' | 'STRENGTH' | 'RECOVERY';

const TABS: EquipmentCategory[] = ['ALL', 'MOBILITY', 'STRENGTH', 'RECOVERY'];

export function ChannelFitness({
  channel,
  products,
}: {
  channel: ChannelConfig;
  products: Product[];
}) {
  const { transitionTo } = useBroadcast();
  const { addItem } = useCartPreview();
  const { playTick } = useBroadcastAudio();
  const [activeTab, setActiveTab] = useState<EquipmentCategory>('ALL');
  const [chromePos, setChromePos] = useState({ x: 50, y: 50, rx: 0, ry: 0 });

  const handleChromeMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    const nx = px / 100 - 0.5;
    const ny = py / 100 - 0.5;
    setChromePos({ x: px, y: py, rx: -ny * 12, ry: nx * 14 });
  };

  const resetChrome = () => setChromePos({ x: 50, y: 50, rx: 0, ry: 0 });

  const filteredItems =
    activeTab === 'ALL'
      ? products
      : products.filter(
          (item) => (item.channelMeta?.focus ?? 'recovery').toUpperCase() === activeTab,
        );

  const focalItem = products[0]!;
  const activeTabIdx = TABS.indexOf(activeTab);

  return (
    <div
      data-theme="ch06"
      className="relative min-h-screen w-full bg-[#EEF0F7] text-[#4A0E4E]"
      style={{ fontFamily: 'var(--font-grotesk)' }}
    >
      <div className="pointer-events-none fixed inset-0 z-0">
        <KineticPulseCanvas />
      </div>

      <section className="relative z-10 flex min-h-[100dvh] items-center overflow-hidden border-b border-[#4A0E4E]/12 px-5 pt-14 pb-32 sm:px-10">
        <div className="mx-auto w-full max-w-7xl">
          <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.22em] text-[#7B88A8] uppercase">
            <span>CH 06 // KINETIC SCULPTURAL BENTO</span>
            <span>CADENCE: 72 BPM</span>
          </div>

          <div className="relative mt-8 grid items-center gap-8 py-6 lg:grid-cols-12">
            <div className="lg:col-span-4 lg:self-start">
              <h1 className="text-[clamp(3rem,8vw,6.2rem)] leading-[0.88] font-bold tracking-[-0.04em] text-[#4A0E4E] uppercase">
                KINETIC
              </h1>
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#4A0E4E]/75">
                {channel.tagline}
              </p>
            </div>

            <div className="flex justify-center lg:col-span-4">
              <div
                role="button"
                tabIndex={0}
                data-cursor="inspect"
                onPointerMove={handleChromeMove}
                onPointerLeave={resetChrome}
                onClick={() => {
                  playTick();
                  transitionTo(`/product/${focalItem.slug}`);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    playTick();
                    transitionTo(`/product/${focalItem.slug}`);
                  }
                }}
                className="relative w-full max-w-sm cursor-pointer rounded-3xl p-[2px] shadow-[0_28px_70px_rgba(74,14,78,0.22)]"
                style={{
                  transform: `perspective(900px) rotateX(${chromePos.rx}deg) rotateY(${chromePos.ry}deg)`,
                  transition: 'transform 140ms ease-out',
                  background: `radial-gradient(circle at ${chromePos.x}% ${chromePos.y}%, #FFFFFF 0%, #D8E2FF 28%, #F3D9FA 56%, #B8F2E6 84%, #4A0E4E 100%)`,
                }}
              >
                <div
                  className="rounded-[1.4rem] p-4"
                  style={{
                    background: `radial-gradient(240px circle at ${chromePos.x}% ${chromePos.y}%, rgba(255,255,255,0.92), rgba(238,240,247,0.88) 55%, rgba(216,226,255,0.95) 100%)`,
                  }}
                >
                  <div className="aspect-[4/5] w-full overflow-hidden rounded-2xl">
                    <ArchivalImage
                      src={focalItem.images[0] ?? ''}
                      alt={focalItem.title}
                      code={focalItem.sku}
                      loading="eager"
                    />
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <div>
                      <span className="font-mono text-[10px] tracking-[0.16em] text-[#7B88A8]">
                        {focalItem.sku}
                      </span>
                      <p className="font-bold text-[#4A0E4E]">{focalItem.title}</p>
                    </div>
                    <span className="rounded-full bg-[#4A0E4E] px-3 py-1 font-mono text-xs font-bold text-white">
                      {formatINR(focalItem.pricePaise)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="text-right lg:col-span-4 lg:self-end">
              <div className="text-[clamp(2.8rem,7.2vw,5.6rem)] leading-[0.88] font-bold tracking-[-0.04em] text-[#4A0E4E] uppercase">
                RECOVERY
              </div>
              <p className="mt-4 ml-auto max-w-xs font-mono text-[11px] tracking-[0.14em] text-[#4A0E4E]/75 uppercase">
                {channel.descriptor}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="relative z-10 mx-auto max-w-7xl px-5 pt-16 pb-32 sm:px-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-2xl font-bold tracking-tight text-[#4A0E4E] uppercase sm:text-3xl">
            BENTO EQUIPMENT MATRIX
          </h2>

          <div className="relative inline-grid grid-cols-4 rounded-full border border-[#4A0E4E]/15 bg-white/95 p-1 backdrop-blur-md">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(25%-2px)] rounded-full bg-[#4A0E4E] transition-transform duration-300 ease-out"
              style={{ transform: `translateX(${activeTabIdx * 100}%)` }}
            />
            {TABS.map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  data-cursor="inspect"
                  onClick={() => setActiveTab(tab)}
                  className={`relative z-10 rounded-full px-3 py-1.5 font-mono text-[10px] tracking-[0.12em] uppercase transition-colors sm:px-4 ${
                    active ? 'text-white' : 'text-[#4A0E4E]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex flex-col justify-between rounded-3xl bg-[#4A0E4E] p-6 text-white shadow-lg">
            <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.2em] text-white/70 uppercase">
              <span>STUDIO TELEMETRY</span>
              <Activity className="h-4 w-4" />
            </div>
            <div className="my-6">
              <span className="block text-5xl font-bold tracking-tight">+178</span>
              <span className="mt-1 block font-mono text-xs tracking-[0.18em] text-white/80 uppercase">
                ACTIVE MEMBERS
              </span>
            </div>
            <p className="font-mono text-[10px] tracking-[0.14em] text-white/65">
              COHORT 06 // WEIGHTED MINIMALISM
            </p>
          </div>

          {filteredItems.map((item) => {
            const focusCat = String(item.channelMeta?.focus ?? 'recovery').toUpperCase();
            return (
              <article
                key={item.sku}
                data-cursor="inspect"
                onClick={() => {
                  playTick();
                  transitionTo(`/product/${item.slug}`);
                }}
                className="group flex cursor-pointer flex-col justify-between rounded-3xl border border-[#4A0E4E]/15 bg-white/92 p-4 backdrop-blur-md transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl"
              >
                <div>
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl">
                    <ArchivalImage
                      src={item.images[0] ?? ''}
                      alt={item.title}
                      code={item.sku}
                      className="transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute top-3 left-3 rounded-full bg-white/90 px-2.5 py-1 font-mono text-[9px] font-bold tracking-[0.16em] text-[#4A0E4E] uppercase">
                      {focusCat}
                    </span>
                  </div>
                  <p className="mt-4 font-mono text-[10px] tracking-[0.16em] text-[#7B88A8]">
                    {item.sku}
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-[#4A0E4E]">{item.title}</h3>
                  <p className="mt-1 font-mono text-[10px] tracking-[0.12em] text-[#7B88A8]">
                    {item.subtitle}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#4A0E4E]/10 pt-3 font-mono text-xs font-bold">
                  <span>{formatINR(item.pricePaise)}</span>
                  <button
                    type="button"
                    data-cursor="bag"
                    onClick={(e) => {
                      e.stopPropagation();
                      playTick();
                      addItem(item);
                    }}
                    className="rounded-full bg-[#EEF0F7] px-3 py-1 text-[10px] text-[#4A0E4E] transition-colors hover:bg-[#4A0E4E] hover:text-white"
                  >
                    + BAG
                  </button>
                </div>
              </article>
            );
          })}

          <div
            className="flex flex-col justify-between rounded-3xl border border-[#4A0E4E]/15 p-6 text-[#4A0E4E]"
            style={{ background: 'var(--iridescent-gradient)' }}
          >
            <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.2em] uppercase">
              <span>BIOMETRIC INDEX</span>
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div className="my-6">
              <span className="block text-4xl font-bold tracking-tight">GRADE // A+</span>
              <span className="mt-2 block font-mono text-xs tracking-[0.16em] uppercase">
                RECOVERY PROTOCOL CERTIFIED
              </span>
            </div>
            <p className="font-mono text-[10px] tracking-[0.14em] opacity-80">
              CORK · CAST IRON · CRYO CORE
            </p>
          </div>
        </div>
      </section>

      <div className="relative z-10">
        <ChannelFooter
          channel={channel}
          surfaceColor="#FFFFFF"
          textColor="#4A0E4E"
          borderColor="rgba(74, 14, 78, 0.16)"
        />
      </div>
    </div>
  );
}
