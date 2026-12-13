import { useState } from 'react';

export interface ArchiveImageProps {
  src: string;
  alt: string;
  code?: string;
  channelId?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  loading?: 'lazy' | 'eager';
}

export function ArchiveImage({
  src,
  alt,
  code = 'ARC // PLATE',
  channelId,
  className = '',
  imgClassName = '',
  priority = false,
  loading,
}: ArchiveImageProps) {
  const [hasError, setHasError] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const effectiveLoading = loading ?? (priority ? 'eager' : 'lazy');
  const resolvedChannelLabel =
    channelId ??
    (() => {
      const m = code.match(/^ARC-(\d{2})-/i);
      return m ? `CH ${m[1]}` : 'ARCHIVE';
    })();

  if (hasError || !src) {
    return (
      <div
        className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#121212] p-4 text-center text-[#F2F2F2] ${className}`}
      >
        <div className="crt-scanlines pointer-events-none absolute inset-0 opacity-40" />
        <span className="relative border border-white/25 px-2 py-0.5 font-mono text-[9px] tracking-[0.22em] text-white/75 uppercase">
          {resolvedChannelLabel}
        </span>
        <span className="relative mt-2 font-mono text-[11px] font-bold tracking-[0.22em] text-white uppercase">
          {code}
        </span>
        <span className="relative mt-1 font-mono text-[9px] tracking-[0.2em] text-white/45 uppercase">
          ARCHIVE PLATE
        </span>
      </div>
    );
  }

  return (
    <div className={`relative h-full w-full overflow-hidden bg-black/20 ${className}`}>
      {!loaded && (
        <div className="absolute inset-0 animate-pulse bg-neutral-900/40" aria-hidden="true" />
      )}
      <img
        src={src}
        alt={alt}
        loading={effectiveLoading}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setHasError(true)}
        className={`h-full w-full object-cover transition-opacity duration-500 ${
          loaded ? 'opacity-100' : 'opacity-0'
        } ${imgClassName}`}
      />
    </div>
  );
}
