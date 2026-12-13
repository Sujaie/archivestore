import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { getNextChannel, type ChannelConfig } from '../data/channels';
import { useBroadcast } from '../context/BroadcastContext';
import { ArchiveFooter } from './ArchiveFooter';

interface ChannelFooterProps {
  channel: ChannelConfig;
  surfaceColor?: string;
  textColor?: string;
  borderColor?: string;
}

export function ChannelFooter({
  channel,
  surfaceColor,
  textColor,
  borderColor,
}: ChannelFooterProps) {
  const { transitionTo } = useBroadcast();
  const [hoverNext, setHoverNext] = useState(false);
  const next = getNextChannel(channel.slug);

  return (
    <>
      <footer
        className="relative overflow-hidden border-t px-5 pt-14 pb-14 transition-colors duration-300 sm:px-10"
      style={{
        borderColor: borderColor ?? 'var(--border-subtle)',
        backgroundColor: hoverNext ? next.accentHex : (surfaceColor ?? 'var(--bg-elevated)'),
        color: hoverNext ? '#0B0B0B' : (textColor ?? 'var(--text-primary)'),
      }}
    >
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-[10px] tracking-[0.24em] uppercase opacity-75">
            TUNE NEXT FREQUENCY // CH {next.id}
          </p>
          <button
            type="button"
            data-cursor="tune"
            onMouseEnter={() => setHoverNext(true)}
            onMouseLeave={() => setHoverNext(false)}
            onClick={() => transitionTo(`/channel/${next.slug}`)}
            className="group mt-3 inline-flex items-center gap-4 text-left"
          >
            <span
              className="text-3xl leading-none uppercase transition-transform duration-300 group-hover:translate-x-1 sm:text-5xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              CH {next.id} — {next.name}
            </span>
            <ArrowRight className="h-7 w-7 shrink-0 transition-transform duration-300 group-hover:translate-x-2" />
          </button>
          <p className="mt-2 font-mono text-[11px] tracking-[0.14em] uppercase opacity-75">
            {next.shortLabel}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] tracking-[0.18em] uppercase">
          <button
            type="button"
            data-cursor="tune"
            onClick={() => transitionTo('/hub')}
            className="border px-4 py-2.5 transition-opacity hover:opacity-80"
            style={{ borderColor: 'currentColor' }}
          >
            [ ⊞ DOME HUB ]
          </button>
          <button
            type="button"
            data-cursor="tune"
            onClick={() => transitionTo('/')}
            className="border px-4 py-2.5 transition-opacity hover:opacity-80"
            style={{ borderColor: 'currentColor' }}
          >
            [ CH 00 // HERO ]
          </button>
        </div>
      </div>
    </footer>
    <ArchiveFooter
      surfaceColor={surfaceColor}
      textColor={textColor}
      borderColor={borderColor}
    />
    </>
  );
}
