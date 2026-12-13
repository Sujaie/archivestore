import { useEffect, useMemo, useRef, useState } from 'react';
import { CHANNELS, type ChannelConfig } from '../data/channels';
import type { Product } from '../types/product';
import { useBroadcastAudio } from '../hooks/useBroadcastAudio';
import { ArchiveImage } from './ArchiveImage';

interface DomeTile {
  key: string;
  row: number;
  col: number;
  channel: ChannelConfig;
  product: Product;
  latDeg: number;
  thetaDeg: number;
  width: number;
  height: number;
}

interface DomeGalleryProps {
  products: Product[];
  onSelectChannel: (slug: string) => void;
  onHoverTile: (payload: { product: Product; channel: ChannelConfig } | null) => void;
  onCenterTileChange: (payload: { product: Product; channel: ChannelConfig }) => void;
  onBearingChange?: (bearing: { azimuth: number; elevation: number }) => void;
}

const DESKTOP_ROWS = 5;
const DESKTOP_COLS = 21;
const DESKTOP_LATITUDES = [-26, -13, 0, 13, 26] as const;
const DESKTOP_ROW_STEP_DEG = 13;

const MOBILE_ROWS = 3;
const MOBILE_COLS = 14;
const MOBILE_LATITUDES = [-22, 0, 22] as const;
const MOBILE_ROW_STEP_DEG = 22;

export function DomeGallery({
  products,
  onSelectChannel,
  onHoverTile,
  onCenterTileChange,
  onBearingChange,
}: DomeGalleryProps) {
  const { playTick } = useBroadcastAudio();

  const containerRef = useRef<HTMLDivElement>(null);
  const sphereRef = useRef<HTMLDivElement>(null);
  const tileRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const innerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const lastCenterKeyRef = useRef<string>('');
  const lastBearingRef = useRef<{ az: number; el: number }>({ az: -1, el: 999 });

  const onCenterRef = useRef(onCenterTileChange);
  onCenterRef.current = onCenterTileChange;

  const onBearingRef = useRef(onBearingChange);
  onBearingRef.current = onBearingChange;

  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [showMobileHint, setShowMobileHint] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 640;
  });
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1440,
  );

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const isMobileDome = viewportWidth < 640;
  const rowsCount = isMobileDome ? MOBILE_ROWS : DESKTOP_ROWS;
  const colsCount = isMobileDome ? MOBILE_COLS : DESKTOP_COLS;
  const latitudes = isMobileDome ? MOBILE_LATITUDES : DESKTOP_LATITUDES;
  const rowStepDeg = isMobileDome ? MOBILE_ROW_STEP_DEG : DESKTOP_ROW_STEP_DEG;
  const colStepDeg = 360 / colsCount;

  const radius = useMemo(
    () =>
      isMobileDome
        ? Math.round(Math.max(680, Math.min(920, viewportWidth * 1.9)))
        : Math.round(Math.max(1050, Math.min(1380, viewportWidth * 0.88))),
    [isMobileDome, viewportWidth],
  );

  // Group live DB products by channelId
  const productsByChannel = useMemo(() => {
    const grouped = new Map<string, Product[]>();
    for (const p of products) {
      const list = grouped.get(p.channelId) ?? [];
      list.push(p);
      grouped.set(p.channelId, list);
    }
    return grouped;
  }, [products]);

  // 105-slot (desktop) / 42-slot (mobile) spherical dome grid with coprime channel & product interleaving
  const tiles = useMemo<DomeTile[]>(() => {
    if (products.length === 0) return [];

    const result: DomeTile[] = [];
    const rowChord = 2 * radius * Math.sin(((rowStepDeg * Math.PI) / 180) / 2);
    const tileHeight = Math.floor(rowChord * 0.88);

    for (let row = 0; row < rowsCount; row += 1) {
      const latDeg = latitudes[row]!;
      const latRad = (latDeg * Math.PI) / 180;
      const colChordAtLat =
        2 * (radius * Math.cos(latRad)) * Math.sin(((colStepDeg * Math.PI) / 180) / 2);
      const tileWidth = Math.floor(colChordAtLat * 0.88);
      const rowOffset = row % 2 === 1 ? colStepDeg / 2 : 0;

      for (let col = 0; col < colsCount; col += 1) {
        const channelIdx = (col + row * 3) % 7;
        const channel = CHANNELS[channelIdx]!;
        const channelList = productsByChannel.get(channel.id);
        const productIdx =
          channelList && channelList.length > 0
            ? (Math.floor(col / 7) * 5 + row * 3) % channelList.length
            : 0;
        const product =
          channelList && channelList.length > 0
            ? channelList[productIdx]!
            : products[(col + row * 3) % products.length]!;
        const thetaDeg = col * colStepDeg + rowOffset;

        result.push({
          key: `rotunda-${row}-${col}-${product.sku}`,
          row,
          col,
          channel,
          product,
          latDeg,
          thetaDeg,
          width: tileWidth,
          height: tileHeight,
        });
      }
    }

    return result;
  }, [colStepDeg, colsCount, latitudes, products, productsByChannel, radius, rowStepDeg, rowsCount]);

  useEffect(() => {
    const container = containerRef.current;
    const sphere = sphereRef.current;
    if (!container || !sphere || tiles.length === 0) return;

    let rafId = 0;
    let isDragging = false;
    let isHoveringTile = false;
    let pointerDownX = 0;
    let pointerDownY = 0;
    let lastPointerX = 0;
    let lastPointerY = 0;

    let yaw = 0;
    let pitch = 0;
    let velYaw = 0;
    let velPitch = 0;

    const onPointerDown = (e: PointerEvent) => {
      setShowMobileHint(false);
      isDragging = true;
      pointerDownX = e.clientX;
      pointerDownY = e.clientY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      velYaw = 0;
      velPitch = 0;
      container.dataset.dragging = 'false';
    };

    const onPointerMove = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      isHoveringTile = Boolean(target?.closest('[data-dome-tile]'));

      if (!isDragging) return;
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;

      const dragDistance = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
      if (dragDistance > 6) {
        container.dataset.dragging = 'true';
      }

      const stepYaw = dx * 0.16;
      const stepPitch = -dy * 0.11;
      yaw += stepYaw;
      pitch = Math.max(-16, Math.min(16, pitch + stepPitch));
      velYaw = stepYaw;
      velPitch = stepPitch;
    };

    const onPointerUp = () => {
      isDragging = false;
      window.setTimeout(() => {
        if (container) container.dataset.dragging = 'false';
      }, 45);
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      velYaw -= e.deltaY * 0.04 + e.deltaX * 0.06;
    };

    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    container.addEventListener('wheel', onWheel, { passive: false });

    const animate = () => {
      if (!isDragging) {
        yaw += velYaw;
        pitch = Math.max(-16, Math.min(16, pitch + velPitch));
        velYaw *= 0.93;
        velPitch *= 0.93;

        if (!isHoveringTile && Math.abs(velYaw) < 0.015) {
          yaw += 0.035;
        }
      }

      sphere.style.transform = `translateZ(${(radius * 0.45).toFixed(2)}px) rotateX(${pitch.toFixed(
        3,
      )}deg) rotateY(${yaw.toFixed(3)}deg)`;

      const az = ((Math.round(-yaw) % 360) + 360) % 360;
      const el = Math.round(pitch);
      if (lastBearingRef.current.az !== az || lastBearingRef.current.el !== el) {
        lastBearingRef.current = { az, el };
        onBearingRef.current?.({ azimuth: az, elevation: el });
      }

      let bestTile: DomeTile | null = null;
      let bestScore = Infinity;

      for (let i = 0; i < tiles.length; i += 1) {
        const tileEl = tileRefs.current[i];
        const innerEl = innerRefs.current[i];
        const tile = tiles[i];
        if (!tileEl || !innerEl || !tile) continue;

        const deltaYaw = ((((tile.thetaDeg + yaw) % 360) + 540) % 360) - 180;
        const absYaw = Math.abs(deltaYaw);

        if (absYaw > 74) {
          tileEl.style.visibility = 'hidden';
          tileEl.style.pointerEvents = 'none';
          tileEl.style.opacity = '0';
          continue;
        }

        tileEl.style.visibility = 'visible';
        tileEl.style.pointerEvents = 'auto';

        let edgeOpacity = 1;
        if (absYaw > 58) {
          const u = (74 - absYaw) / 16;
          edgeOpacity = u * u * (3 - 2 * u);
        }
        tileEl.style.opacity = edgeOpacity.toFixed(3);

        const score = deltaYaw * deltaYaw + Math.pow(tile.latDeg + pitch, 2);
        if (score < bestScore) {
          bestScore = score;
          bestTile = tile;
        }
      }

      if (bestTile && lastCenterKeyRef.current !== bestTile.key) {
        lastCenterKeyRef.current = bestTile.key;
        onCenterRef.current({ product: bestTile.product, channel: bestTile.channel });
      }

      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      container.removeEventListener('wheel', onWheel);
    };
  }, [radius, tiles]);

  const handleTileClick = (slug: string) => {
    if (containerRef.current?.dataset.dragging === 'true') return;
    playTick();
    onSelectChannel(slug);
  };

  return (
    <div
      ref={containerRef}
      data-cursor="crosshair"
      className="fixed inset-0 touch-none overflow-hidden select-none"
      style={{ perspective: '950px', perspectiveOrigin: '50% 50%' }}
    >
      <div
        ref={sphereRef}
        className="relative top-1/2 left-1/2 h-0 w-0 will-change-transform"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {tiles.map((tile, index) => {
          const isHovered = hoveredKey === tile.key;
          return (
            <button
              key={tile.key}
              ref={(el) => {
                tileRefs.current[index] = el;
              }}
              type="button"
              data-dome-tile="true"
              data-cursor="tune"
              onClick={() => handleTileClick(tile.channel.slug)}
              onMouseEnter={() => {
                setHoveredKey(tile.key);
                playTick();
                onHoverTile({ product: tile.product, channel: tile.channel });
              }}
              onMouseLeave={() => {
                setHoveredKey(null);
                onHoverTile(null);
              }}
              onFocus={() => {
                setHoveredKey(tile.key);
                onHoverTile({ product: tile.product, channel: tile.channel });
              }}
              onBlur={() => {
                setHoveredKey(null);
                onHoverTile(null);
              }}
              aria-label={`CH ${tile.channel.id} ${tile.channel.name}: ${tile.product.title}`}
              className="group absolute top-0 left-0 text-left focus-visible:outline-none"
              style={{
                width: `${tile.width}px`,
                height: `${tile.height}px`,
                marginLeft: `-${tile.width / 2}px`,
                marginTop: `-${tile.height / 2}px`,
                backfaceVisibility: 'hidden',
                transform: `rotateY(${tile.thetaDeg.toFixed(4)}deg) rotateX(${tile.latDeg}deg) translateZ(${-radius}px)`,
              }}
            >
              <div
                ref={(el) => {
                  innerRefs.current[index] = el;
                }}
                className="relative h-full w-full overflow-hidden rounded-xl bg-[#0D0D0D] ring-1 ring-white/12 brightness-[0.86] transition-all duration-300 ease-out group-hover:scale-[1.035] group-hover:brightness-105"
                style={{
                  boxShadow: isHovered
                    ? `0 0 0 1.5px ${tile.channel.accentHex}, 0 16px 40px rgba(0,0,0,0.8)`
                    : undefined,
                }}
              >
                <ArchiveImage
                  src={tile.product.images[0] ?? ''}
                  alt={tile.product.title}
                  code={tile.product.sku}
                  channelId={`CH ${tile.channel.id}`}
                  className="h-full w-full"
                />

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/65 to-transparent"
                />
                <div className="pointer-events-none absolute bottom-2.5 left-3 flex items-center gap-1.5">
                  <span
                    className="inline-block h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: tile.channel.accentHex }}
                  />
                  <span className="font-mono text-[10px] tracking-widest text-white/90">
                    {tile.channel.id}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {showMobileHint && (
        <div className="pointer-events-none fixed bottom-36 left-1/2 z-30 -translate-x-1/2 sm:hidden">
          <button
            type="button"
            onClick={() => setShowMobileHint(false)}
            className="pointer-events-auto rounded-full border border-white/25 bg-[#0B0B0B]/88 px-4 py-1.5 font-mono text-[9px] tracking-[0.2em] text-white/85 uppercase backdrop-blur-md"
          >
            SWIPE TO ORBIT · TAP TO INSPECT
          </button>
        </div>
      )}
    </div>
  );
}
