import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import { getChannelBySlug } from '../data/channels';
import { useProducts } from '../hooks/useProducts';
import { useBroadcast } from '../context/BroadcastContext';
import { NotFoundPage } from './NotFoundPage';
import { ChannelElectronics } from './channels/ChannelElectronics';
import { ChannelClothes } from './channels/ChannelClothes';
import { ChannelHome } from './channels/ChannelHome';
import { ChannelStationery } from './channels/ChannelStationery';
import { ChannelLuxury } from './channels/ChannelLuxury';
import { ChannelFitness } from './channels/ChannelFitness';
import { ChannelPantry } from './channels/ChannelPantry';

export function ChannelPage() {
  const { slug } = useParams<{ slug: string }>();
  const { transitionTo } = useBroadcast();
  const channel = getChannelBySlug(slug);

  const { products, loading, error, refetch } = useProducts(
    { channel: channel?.slug, limit: 24, sort: 'featured' },
    Boolean(channel),
  );
  const [slowUplink, setSlowUplink] = useState(false);

  useEffect(() => {
    if (!loading) {
      setSlowUplink(false);
      return;
    }
    const timer = window.setTimeout(() => setSlowUplink(true), 2500);
    return () => window.clearTimeout(timer);
  }, [loading]);

  if (!channel) {
    return <NotFoundPage />;
  }

  if (loading && products.length === 0) {
    return (
      <main
        data-theme={channel.themeKey}
        className="flex min-h-[100dvh] w-full flex-col items-center justify-center px-6 text-center"
        style={{
          backgroundColor: 'var(--bg-surface)',
          color: 'var(--text-primary)',
          fontFamily: 'var(--font-body)',
        }}
      >
        <div
          className="border px-5 py-3 font-mono text-[11px] tracking-[0.24em] uppercase"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          {slowUplink
            ? 'ESTABLISHING ARCHIVE UPLINK // WAKING SERVER...'
            : `TUNING CH ${channel.id} // SYNCING ${channel.name}...`}
        </div>
        {slowUplink && (
          <div className="mt-3 h-[2px] w-48 overflow-hidden bg-white/15">
            <div className="h-full w-1/2 animate-pulse bg-current" />
          </div>
        )}
      </main>
    );
  }

  if (error || products.length === 0) {
    return (
      <main
        data-theme={channel.themeKey}
        className="flex min-h-[100dvh] w-full flex-col items-center justify-center px-6 pb-28 text-center"
        style={{
          backgroundColor: 'var(--bg-surface)',
          color: 'var(--text-primary)',
          fontFamily: 'var(--font-body)',
        }}
      >
        <p className="font-mono text-xs tracking-[0.2em] uppercase opacity-80">
          {error || `NO ARTIFACTS SEEDED FOR CH ${channel.id}`}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            data-cursor="tune"
            onClick={() => refetch()}
            className="inline-flex items-center gap-2 border px-5 py-2.5 font-mono text-[11px] font-bold tracking-[0.18em] uppercase"
            style={{ borderColor: 'var(--accent)', backgroundColor: 'var(--accent)', color: 'var(--accent-contrast)' }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            [ RETRY SIGNAL ]
          </button>
          <button
            type="button"
            data-cursor="tune"
            onClick={() => transitionTo('/hub')}
            className="border px-5 py-2.5 font-mono text-[11px] tracking-[0.18em] uppercase"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            [ RETURN TO DOME ]
          </button>
        </div>
      </main>
    );
  }

  switch (channel.themeKey) {
    case 'ch01':
      return <ChannelElectronics channel={channel} products={products} />;
    case 'ch02':
      return <ChannelClothes channel={channel} products={products} />;
    case 'ch03':
      return <ChannelHome channel={channel} products={products} />;
    case 'ch04':
      return <ChannelStationery channel={channel} products={products} />;
    case 'ch05':
      return <ChannelLuxury channel={channel} products={products} />;
    case 'ch06':
      return <ChannelFitness channel={channel} products={products} />;
    case 'ch07':
      return <ChannelPantry channel={channel} products={products} />;
    default:
      return <NotFoundPage />;
  }
}
