import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Copy,
  Expand,
  Heart,
  Minus,
  Moon,
  Plus,
  Sun,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { formatINR, getChannelBySlug } from '../data/channels';
import { fetchProductBySlug } from '../lib/api';
import type { Product } from '../types/product';
import { useBroadcast } from '../context/BroadcastContext';
import { useCartPreview } from '../context/CartPreviewContext';
import { useSavedVault } from '../context/SavedContext';
import { useBroadcastAudio } from '../hooks/useBroadcastAudio';
import { recordRecentSignal } from '../hooks/useRecentSignals';
import { ArchiveImage } from '../components/ArchiveImage';
import { ArchiveFooter } from '../components/ArchiveFooter';
import { SkuBarcode } from '../components/SkuBarcode';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { transitionTo, setOverrideTheme, setActiveOverlay } = useBroadcast();
  const { addItem } = useCartPreview();
  const { isSaved, toggleSave } = useSavedVault();
  const { playTick } = useBroadcastAudio();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [selectedImgIdx, setSelectedImgIdx] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState('Standard');
  const [quantity, setQuantity] = useState(1);

  // Optical hover zoom state
  const [isZooming, setIsZooming] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });

  // Lightbox state
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // CH 03 2-state Room Warmth Preview toggle
  const [roomPreviewMode, setRoomPreviewMode] = useState<'espresso' | 'alabaster'>('espresso');

  useEffect(() => {
    if (!slug) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setNotFound(false);
    setLightboxOpen(false);
    setSelectedImgIdx(0);
    setQuantity(1);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });

    fetchProductBySlug(slug, controller.signal)
      .then((res) => {
        if (controller.signal.aborted) return;
        setProduct(res.product);
        setRelated(res.related);
        setSelectedVariant(res.product.variants[0] ?? 'Standard');
        recordRecentSignal(res.product);
        document.title = `${res.product.title} — ARCHIVESTORE`;
        const ch = getChannelBySlug(res.product.channelSlug);
        setOverrideTheme(ch ? ch.themeKey : 'noir');
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted || axios.isCancel(err)) return;
        setProduct(null);
        setRelated([]);
        setOverrideTheme('noir');
        setNotFound(true);
        setLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [setOverrideTheme, slug]);

  // Lightbox keyboard navigation
  useEffect(() => {
    if (!lightboxOpen || !product) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setLightboxOpen(false);
      } else if (e.key === 'ArrowRight') {
        setSelectedImgIdx((idx) => (idx + 1) % product.images.length);
      } else if (e.key === 'ArrowLeft') {
        setSelectedImgIdx((idx) => (idx - 1 + product.images.length) % product.images.length);
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [lightboxOpen, product]);

  // Loading Skeleton
  if (loading) {
    return (
      <main
        data-theme="noir"
        className="min-h-screen w-full bg-[var(--bg-surface)] text-[var(--text-primary)]"
      >
        <div className="mx-auto max-w-[1440px] px-6 pt-8 pb-40 md:px-12">
          <div className="mb-8 h-4 w-56 animate-pulse bg-current/15" />
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <div className="aspect-[4/5] w-full animate-pulse bg-current/10" />
            </div>
            <div className="space-y-5 lg:col-span-5">
              <div className="h-4 w-40 animate-pulse bg-current/15" />
              <div className="h-12 w-full animate-pulse bg-current/15" />
              <div className="h-6 w-32 animate-pulse bg-current/15" />
              <div className="h-28 w-full animate-pulse bg-current/10" />
              <div className="h-12 w-full animate-pulse bg-current/15" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  // 404 / Invalid Slug
  if (notFound || !product) {
    return (
      <main
        data-theme="noir"
        className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-[#070707] px-6 pb-28 text-center text-[#F2F2F2]"
      >
        <div className="crt-scanlines pointer-events-none absolute inset-0 opacity-60" />
        <div className="relative z-10 max-w-lg border border-white/20 bg-[#121212] p-8 sm:p-12">
          <p className="font-mono text-[10px] tracking-[0.28em] text-white/55 uppercase">
            ERR 404 // ARCHIVE DOSSIER MISSING
          </p>
          <h1
            className="mt-4 text-3xl font-bold tracking-[0.08em] text-white uppercase sm:text-5xl"
            style={{ fontFamily: 'var(--font-grotesk)' }}
          >
            NO SIGNAL // ARTIFACT NOT FOUND
          </h1>
          <p className="mt-4 font-mono text-xs leading-relaxed tracking-[0.14em] text-white/65">
            The requested artifact slug could not be located in the live PostgreSQL catalog.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              data-cursor="tune"
              onClick={() => {
                playTick();
                transitionTo('/hub');
              }}
              className="border border-white bg-white px-5 py-3 font-mono text-xs font-bold tracking-[0.2em] text-[#070707] uppercase transition-colors hover:bg-transparent hover:text-white"
            >
              [ RETURN TO DOME ]
            </button>
            <button
              type="button"
              data-cursor="tune"
              onClick={() => {
                playTick();
                transitionTo('/hub?view=catalog');
              }}
              className="border border-white/35 px-5 py-3 font-mono text-xs tracking-[0.2em] text-white uppercase transition-colors hover:border-white"
            >
              [ BROWSE CATALOG ]
            </button>
          </div>
        </div>
      </main>
    );
  }

  const channel = getChannelBySlug(product.channelSlug);
  const themeKey = channel?.themeKey ?? 'noir';
  const images = product.images.length > 0 ? product.images : [''];
  const currentImg = images[selectedImgIdx] ?? images[0] ?? '';

  // CH 03 optional Room Warmth Preview override
  const isHomePreviewAlabaster = product.channelId === '03' && roomPreviewMode === 'alabaster';
  const pageStyle: React.CSSProperties = isHomePreviewAlabaster
    ? {
        backgroundColor: '#FAF7F2',
        color: '#1C120C',
        fontFamily: 'var(--font-body)',
      }
    : {
        backgroundColor: 'var(--bg-surface)',
        color: 'var(--text-primary)',
        fontFamily: 'var(--font-body)',
      };

  const borderColor = isHomePreviewAlabaster ? 'rgba(28, 18, 12, 0.16)' : 'var(--border-subtle)';
  const mutedColor = isHomePreviewAlabaster ? '#6E5A4C' : 'var(--text-muted)';
  const elevatedBg = isHomePreviewAlabaster ? '#FFFFFF' : 'var(--bg-elevated)';

  const maxOrderQty = Math.max(1, product.stock);
  const totalPaise = product.pricePaise * quantity;

  const handlePrimaryMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
    setIsZooming(true);
  };

  const handleAddToBag = () => {
    if (product.stock <= 0) return;
    playTick();
    addItem(product, {
      variant: selectedVariant,
      quantity,
      onOpenBag: () => setActiveOverlay('bag'),
    });
  };

  return (
    <div
      data-theme={themeKey}
      className="min-h-screen w-full transition-colors duration-300"
      style={pageStyle}
    >
      {/* Minimal In-Page Editorial Navigation Header (Zero Top Navbar) */}
      <nav
        aria-label="Artifact Breadcrumb"
        className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-6 pt-8 pb-6 md:px-12"
      >
        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] tracking-[0.18em] uppercase">
          <button
            type="button"
            data-cursor="tune"
            onClick={() => {
              playTick();
              transitionTo(`/channel/${product.channelSlug}`);
            }}
            className="inline-flex items-center gap-1.5 transition-opacity hover:opacity-75"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>
              CH {product.channelId} // {product.channelName}
            </span>
          </button>
          <span style={{ color: mutedColor }}>/</span>
          <span style={{ color: mutedColor }}>{product.sku}</span>
        </div>

        <button
          type="button"
          data-cursor="tune"
          onClick={() => {
            playTick();
            transitionTo('/hub?view=catalog');
          }}
          className="font-mono text-[11px] tracking-[0.18em] uppercase transition-opacity hover:opacity-75"
        >
          [ ALL OBJECTS ]
        </button>
      </nav>

      {/* Main Split Architectural Layout */}
      <main className="mx-auto max-w-[1440px] px-6 pb-40 md:px-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
          {/* Left Column: Sticky Media Stage & Optical Hover Zoom */}
          <div className="lg:col-span-7">
            <div className="lg:sticky lg:top-10">
              <div
                data-cursor="inspect"
                onMouseMove={handlePrimaryMouseMove}
                onMouseLeave={() => setIsZooming(false)}
                onClick={() => {
                  playTick();
                  setLightboxOpen(true);
                }}
                className="relative aspect-[4/5] w-full cursor-zoom-in overflow-hidden border"
                style={{ borderColor, backgroundColor: elevatedBg }}
              >
                <img
                  src={currentImg}
                  alt={product.title}
                  className="h-full w-full object-cover transition-transform duration-200 ease-out"
                  style={{
                    transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                    transform: isZooming ? 'scale(1.85)' : 'scale(1)',
                  }}
                />

                {/* Corner Hint & Frame Counter */}
                <div className="pointer-events-none absolute top-4 left-4 hidden items-center gap-1.5 bg-black/70 px-2.5 py-1 font-mono text-[9px] tracking-[0.18em] text-white uppercase backdrop-blur-md md:inline-flex">
                  <Expand className="h-3 w-3" />
                  <span>HOVER TO INSPECT · CLICK TO EXPAND</span>
                </div>

                <div className="pointer-events-none absolute right-4 bottom-4 bg-black/75 px-2.5 py-1 font-mono text-[10px] tracking-[0.18em] text-white tabular-nums backdrop-blur-md">
                  {String(selectedImgIdx + 1).padStart(2, '0')} /{' '}
                  {String(images.length).padStart(2, '0')}
                </div>
              </div>

              {/* Thumbnail Filmstrip */}
              {images.length > 1 && (
                <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
                  {images.map((imgUrl, idx) => {
                    const isActive = idx === selectedImgIdx;
                    return (
                      <button
                        key={`${imgUrl}-${idx}`}
                        type="button"
                        data-cursor="inspect"
                        onClick={() => {
                          playTick();
                          setSelectedImgIdx(idx);
                        }}
                        className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden border-2 transition-opacity"
                        style={{
                          borderColor: isActive ? 'var(--accent)' : borderColor,
                          opacity: isActive ? 1 : 0.6,
                        }}
                        aria-label={`View plate ${idx + 1}`}
                      >
                        <ArchiveImage src={imgUrl} alt={`${product.title} view ${idx + 1}`} code={product.sku} />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Archival Purchase Dossier */}
          <div className="lg:col-span-5">
            {/* Header Block */}
            <div className="border-b pb-6" style={{ borderColor }}>
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.2em] uppercase">
                <span className="flex items-center gap-2">
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{ backgroundColor: channel?.accentHex ?? 'var(--accent)' }}
                  />
                  <span>
                    CH {product.channelId} · {product.channelName}
                  </span>
                </span>
                <span style={{ color: mutedColor }}>SKU: {product.sku}</span>
              </div>

              <span
                className="mt-4 inline-block px-2.5 py-1 font-mono text-[9px] font-bold tracking-[0.2em] uppercase"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-contrast)',
                }}
              >
                {product.tag}
              </span>

              <h1
                className="mt-4 text-[clamp(2.1rem,4.5vw,3.8rem)] leading-[0.98] font-bold uppercase"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {product.title}
              </h1>

              <p className="mt-3 font-mono text-xs tracking-[0.14em]" style={{ color: mutedColor }}>
                {product.subtitle}
              </p>

              <div className="mt-6 flex flex-wrap items-baseline justify-between gap-3">
                <span className="font-mono text-2xl font-bold tabular-nums sm:text-3xl">
                  {formatINR(product.pricePaise)}
                </span>
                <span className="font-mono text-[10px] tracking-[0.12em] uppercase" style={{ color: mutedColor }}>
                  Inclusive of all taxes · Complimentary express dispatch
                </span>
              </div>
            </div>

            {/* Live PostgreSQL Stock Telemetry */}
            <div className="border-b py-4 font-mono text-[11px] tracking-[0.16em] uppercase" style={{ borderColor }}>
              {product.stock > 5 ? (
                <div className="flex items-center gap-2.5">
                  <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
                  <span>IN STOCK — {product.stock} UNITS IN ARCHIVE</span>
                </div>
              ) : product.stock >= 1 ? (
                <div className="flex items-center gap-2.5 text-amber-500">
                  <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-amber-500" />
                  <span>LOW ALLOCATION — ONLY {product.stock} REMAINING</span>
                </div>
              ) : (
                <div className="flex items-center gap-2.5 opacity-60">
                  <span className="inline-block h-2 w-2 rounded-full bg-current" />
                  <span>ARCHIVE DEPLETED</span>
                </div>
              )}
            </div>

            {/* Interactive Variant Selector */}
            {product.variants.length > 0 && (
              <div className="border-b py-5" style={{ borderColor }}>
                <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em] uppercase">
                  <span style={{ color: mutedColor }}>EDITION / VARIANT</span>
                  <span>{selectedVariant}</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {product.variants.map((variant) => {
                    const active = selectedVariant === variant;
                    return (
                      <button
                        key={variant}
                        type="button"
                        data-cursor="inspect"
                        onClick={() => {
                          playTick();
                          setSelectedVariant(variant);
                        }}
                        className="border px-3.5 py-2 font-mono text-[11px] tracking-[0.14em] uppercase transition-colors"
                        style={{
                          borderColor: active ? 'var(--accent)' : borderColor,
                          backgroundColor: active ? 'var(--accent)' : 'transparent',
                          color: active ? 'var(--accent-contrast)' : 'inherit',
                          fontWeight: active ? 700 : 500,
                        }}
                      >
                        {variant}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity Stepper + Primary CTA Row */}
            <div className="border-b py-6" style={{ borderColor }}>
              <div className="flex flex-col gap-3 sm:flex-row">
                <div
                  className="inline-flex items-center justify-between border font-mono text-xs sm:w-36"
                  style={{ borderColor }}
                >
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    disabled={quantity <= 1 || product.stock === 0}
                    onClick={() => {
                      playTick();
                      setQuantity((q) => Math.max(1, q - 1));
                    }}
                    className="px-3.5 py-3.5 transition-opacity hover:opacity-70 disabled:opacity-30"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="px-2 font-bold tabular-nums">{quantity}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={quantity >= maxOrderQty || product.stock === 0}
                    onClick={() => {
                      playTick();
                      setQuantity((q) => Math.min(maxOrderQty, q + 1));
                    }}
                    className="px-3.5 py-3.5 transition-opacity hover:opacity-70 disabled:opacity-30"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  data-cursor="bag"
                  disabled={product.stock === 0}
                  onClick={handleAddToBag}
                  className="flex-1 border px-5 py-3.5 font-mono text-xs font-bold tracking-[0.2em] uppercase transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
                  style={{
                    borderColor: 'var(--accent)',
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-contrast)',
                  }}
                >
                  {product.stock === 0
                    ? '[ ARCHIVE DEPLETED ]'
                    : `[ ADD TO BAG — ${formatINR(totalPaise)} ]`}
                </button>
              </div>

              {/* Save to Vault + Copy Link Utility Row */}
              <div className="mt-3 flex flex-wrap gap-2.5 font-mono text-[10px] tracking-[0.18em] uppercase">
                <button
                  type="button"
                  data-cursor="inspect"
                  onClick={() => {
                    playTick();
                    toggleSave(product);
                  }}
                  className="inline-flex items-center gap-1.5 border px-3.5 py-2 transition-opacity hover:opacity-80"
                  style={{ borderColor }}
                >
                  <Heart
                    className={`h-3.5 w-3.5 ${isSaved(product.id ?? product.sku) ? 'fill-current' : ''}`}
                  />
                  <span>
                    {isSaved(product.id ?? product.sku) ? '[ ♥ SAVED ]' : '[ ♡ SAVE ]'}
                  </span>
                </button>

                <button
                  type="button"
                  data-cursor="inspect"
                  onClick={() => {
                    playTick();
                    navigator.clipboard?.writeText(window.location.href).catch(() => {});
                    toast('ARTIFACT LINK COPIED', { description: product.title });
                  }}
                  className="inline-flex items-center gap-1.5 border px-3.5 py-2 transition-opacity hover:opacity-80"
                  style={{ borderColor }}
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>[ COPY LINK ]</span>
                </button>
              </div>
            </div>

            {/* Editorial Description & Structured Specs */}
            <div className="py-6">
              <p className="text-sm leading-relaxed sm:text-base">{product.description}</p>

              {Object.keys(product.specs).length > 0 && (
                <div className="mt-7 border-t" style={{ borderColor }}>
                  <p
                    className="py-3 font-mono text-[10px] tracking-[0.22em] uppercase"
                    style={{ color: mutedColor }}
                  >
                    TECHNICAL &amp; CRAFT SPECIFICATIONS
                  </p>
                  <dl className="divide-y border-y" style={{ borderColor }}>
                    {Object.entries(product.specs).map(([key, val]) => (
                      <div
                        key={key}
                        className="flex items-baseline justify-between gap-4 py-2.5 font-mono text-[11px]"
                        style={{ borderColor }}
                      >
                        <dt className="uppercase" style={{ color: mutedColor }}>
                          {key}
                        </dt>
                        <dd className="text-right font-medium">{val}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </div>

            {/* Channel-Specific Signature Module (DB-Driven via channelMeta) */}
            <ChannelSignatureModule
              product={product}
              borderColor={borderColor}
              elevatedBg={elevatedBg}
              mutedColor={mutedColor}
              roomPreviewMode={roomPreviewMode}
              onToggleRoomPreview={() =>
                setRoomPreviewMode((m) => (m === 'espresso' ? 'alabaster' : 'espresso'))
              }
            />
          </div>
        </div>

        {/* More From This Frequency Related Section */}
        {related.length > 0 && (
          <section className="mt-20 border-t pt-12" style={{ borderColor }}>
            <div className="mb-8 flex flex-wrap items-baseline justify-between gap-3">
              <h2
                className="text-2xl font-bold uppercase sm:text-3xl"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                More From This Frequency
              </h2>
              <button
                type="button"
                data-cursor="tune"
                onClick={() => {
                  playTick();
                  transitionTo(`/channel/${product.channelSlug}`);
                }}
                className="font-mono text-[11px] tracking-[0.18em] uppercase hover:underline"
              >
                VIEW ALL IN CH {product.channelId} →
              </button>
            </div>

            <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
              {related.map((rel) => (
                <article
                  key={rel.sku}
                  data-cursor="inspect"
                  onClick={() => {
                    playTick();
                    transitionTo(`/product/${rel.slug}`);
                  }}
                  className="group cursor-pointer"
                >
                  <div
                    className="aspect-[4/5] w-full overflow-hidden border"
                    style={{ borderColor, backgroundColor: elevatedBg }}
                  >
                    <ArchiveImage
                      src={rel.images[0] ?? ''}
                      alt={rel.title}
                      code={rel.sku}
                      channelId={`CH ${rel.channelId}`}
                      className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="mt-3.5 flex items-baseline justify-between gap-3">
                    <h3
                      className="text-base font-medium group-hover:underline"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {rel.title}
                    </h3>
                    <span className="shrink-0 font-mono text-xs font-bold tabular-nums">
                      {formatINR(rel.pricePaise)}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-[10px] tracking-[0.14em]" style={{ color: mutedColor }}>
                    {rel.sku} · {rel.subtitle}
                  </p>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>

      <ArchiveFooter
        surfaceColor={elevatedBg}
        textColor="var(--text-primary)"
        borderColor={borderColor}
      />

      {/* Full-Screen Lightbox Overlay */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${product.title} Fullscreen Image Viewer`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 backdrop-blur-md sm:p-10"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            aria-label="Close fullscreen preview"
            onClick={() => setLightboxOpen(false)}
            className="fixed top-6 right-6 z-50 border border-white/30 bg-black/80 p-2 text-white hover:border-white hover:bg-white hover:text-black"
          >
            <X className="h-5 w-5" />
          </button>

          {images.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous image"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedImgIdx((idx) => (idx - 1 + images.length) % images.length);
                }}
                className="fixed left-4 z-50 border border-white/30 bg-black/80 p-2.5 text-white hover:bg-white hover:text-black sm:left-8"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Next image"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedImgIdx((idx) => (idx + 1) % images.length);
                }}
                className="fixed right-4 z-50 border border-white/30 bg-black/80 p-2.5 text-white hover:bg-white hover:text-black sm:right-8"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <div
            className="relative max-h-[86vh] max-w-4xl overflow-hidden border border-white/20 bg-[#070707]"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={currentImg}
              alt={product.title}
              className="max-h-[82vh] w-auto object-contain"
            />
            <div className="flex items-center justify-between border-t border-white/15 px-4 py-2.5 font-mono text-[10px] tracking-[0.18em] text-white/75 uppercase">
              <span>
                {product.sku} — {product.title}
              </span>
              <span>
                {String(selectedImgIdx + 1).padStart(2, '0')} /{' '}
                {String(images.length).padStart(2, '0')}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface ChannelSignatureModuleProps {
  product: Product;
  borderColor: string;
  elevatedBg: string;
  mutedColor: string;
  roomPreviewMode: 'espresso' | 'alabaster';
  onToggleRoomPreview: () => void;
}

function ChannelSignatureModule({
  product,
  borderColor,
  elevatedBg,
  mutedColor,
  roomPreviewMode,
  onToggleRoomPreview,
}: ChannelSignatureModuleProps) {
  switch (product.channelId) {
    case '01':
      return (
        <div
          className="relative overflow-hidden border p-5"
          style={{
            borderColor: 'rgba(26, 92, 255, 0.45)',
            background:
              'radial-gradient(circle at 85% 20%, rgba(26, 92, 255, 0.22) 0%, rgba(24, 28, 35, 0.95) 65%)',
          }}
        >
          <p className="font-mono text-[10px] tracking-[0.22em] text-[#38BDF8] uppercase">
            CH 01 // HARDWARE CALIBRATION READOUT
          </p>
          <div className="mt-3 flex flex-wrap gap-2 font-mono text-[10px]">
            <span className="border border-[#1A5CFF]/50 bg-[#1A5CFF]/15 px-2.5 py-1 text-white">
              BUS: CALIBRATED
            </span>
            <span className="border border-white/15 px-2.5 py-1 text-white/80">
              {String(product.channelMeta?.edition ?? 'LAB LOT')}
            </span>
            <span className="border border-white/15 px-2.5 py-1 text-white/80">
              QC PASSED
            </span>
          </div>
        </div>
      );

    case '02':
      return (
        <div
          className="border-2 border-[#111111] p-5"
          style={{ backgroundColor: '#FFFFFF', color: '#111111' }}
        >
          <p className="font-mono text-[10px] font-bold tracking-[0.22em] uppercase">
            CH 02 // GARMENT CARE &amp; FIT DISPATCH
          </p>
          <h3
            className="mt-2 text-2xl tracking-wide uppercase"
            style={{ fontFamily: 'var(--font-condensed)' }}
          >
            {product.specs.fit ?? 'ARCHITECTURAL TRANSIT CUT'}
          </h3>
          <p className="mt-2 font-mono text-[11px] leading-relaxed text-[#111111]/80">
            Cold machine wash gentle inside-out or dry clean. Hang dry away from direct heat to
            preserve membrane bonding and heavyweight seam geometry.
          </p>
        </div>
      );

    case '03':
      return (
        <div className="border p-5" style={{ borderColor, backgroundColor: elevatedBg }}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] tracking-[0.22em] text-[#F27B21] uppercase">
                CH 03 // LUMINANCE &amp; WARMTH SPEC
              </p>
              <p className="mt-1.5 font-mono text-xs">
                {String(product.channelMeta?.kelvin ?? '2200K')} ·{' '}
                {String(product.channelMeta?.lifespan ?? '25,000+ HRS')}
              </p>
            </div>
            <button
              type="button"
              data-cursor="inspect"
              onClick={onToggleRoomPreview}
              className="inline-flex items-center gap-2 border px-3 py-2 font-mono text-[10px] tracking-[0.14em] uppercase transition-colors"
              style={{ borderColor }}
            >
              {roomPreviewMode === 'espresso' ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-[#F27B21]" />
                  <span>DAYLIGHT ALABASTER</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-[#F27B21]" />
                  <span>EVENING ESPRESSO</span>
                </>
              )}
            </button>
          </div>
        </div>
      );

    case '04':
      return (
        <div className="border p-5" style={{ borderColor, backgroundColor: elevatedBg }}>
          <p
            className="mb-3 font-mono text-[10px] tracking-[0.22em] uppercase"
            style={{ color: mutedColor }}
          >
            CH 04 // SWISS EDITION ARCHIVAL STAMP
          </p>
          <SkuBarcode sku={product.sku} />
        </div>
      );

    case '05':
      return (
        <div
          className="border p-5"
          style={{ borderColor: '#8E0B13', backgroundColor: '#FFFFFF', color: '#0D0D0D' }}
        >
          <p className="font-mono text-[10px] tracking-[0.22em] text-[#8E0B13] uppercase">
            CH 05 // MAISON PROVENANCE SEAL
          </p>
          <p
            className="mt-2 text-4xl leading-none text-[#8E0B13]"
            style={{ fontFamily: 'var(--font-script)' }}
          >
            Édition Limitée · Archive Privée
          </p>
          <p className="mt-2 font-mono text-[10px] tracking-[0.14em] text-[#5C5C5C] uppercase">
            NUMBERED ATELIER ALLOCATION · {product.sku}
          </p>
        </div>
      );

    case '06':
      return (
        <div
          className="rounded-2xl p-[1.5px]"
          style={{ background: 'var(--iridescent-gradient)' }}
        >
          <div className="rounded-[15px] bg-white p-5 text-[#4A0E4E]">
            <p className="font-mono text-[10px] tracking-[0.22em] text-[#7B88A8] uppercase">
              CH 06 // ATHLETIC FOCUS TELEMETRY
            </p>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-xl font-bold uppercase">
                {String(product.channelMeta?.focus ?? 'RECOVERY').toUpperCase()} PROTOCOL
              </span>
              <span className="rounded-full bg-[#4A0E4E] px-3 py-1 font-mono text-[10px] font-bold text-white uppercase">
                GRADE A+
              </span>
            </div>
          </div>
        </div>
      );

    case '07': {
      const tn = product.channelMeta?.tastingNotes ?? {
        roast: 50,
        acidity: 50,
        spice: 50,
        sweetness: 50,
      };
      const meters = [
        { label: 'ROAST', val: tn.roast },
        { label: 'ACIDITY', val: tn.acidity },
        { label: 'SPICE', val: tn.spice },
        { label: 'SWEETNESS', val: tn.sweetness },
      ];
      const dietary = Array.isArray(product.channelMeta?.dietary)
        ? product.channelMeta.dietary
        : ['SMALL BATCH'];

      return (
        <div
          className="border-2 border-[#2D4739] p-5"
          style={{ backgroundColor: '#F1EAD9', color: '#1E1916' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2D4739]/25 pb-2.5 font-mono text-[10px]">
            <span className="font-bold tracking-[0.18em] text-[#D9381E] uppercase">
              CH 07 // ORIGIN &amp; TASTING PLATE
            </span>
            <span className="text-[#2D4739]">
              {String(product.channelMeta?.batchCode ?? 'SMALL BATCH')}
            </span>
          </div>

          <p className="mt-3 font-mono text-[10px] tracking-[0.14em] text-[#2D4739] uppercase">
            ORIGIN: {String(product.channelMeta?.origin ?? product.specs.origin ?? 'ESTATE')}
          </p>

          <div className="mt-2 flex flex-wrap gap-1.5">
            {dietary.map((stamp) => (
              <span
                key={String(stamp)}
                className="border border-[#2D4739] px-2 py-0.5 font-mono text-[9px] tracking-[0.14em] text-[#2D4739] uppercase"
              >
                {String(stamp)}
              </span>
            ))}
          </div>

          <div className="mt-4 space-y-2.5 font-mono text-[10px] tracking-[0.16em]">
            {meters.map((m) => (
              <div key={m.label}>
                <div className="mb-1 flex justify-between">
                  <span>{m.label}</span>
                  <span>{m.val}%</span>
                </div>
                <div className="h-1.5 w-full bg-[#2D4739]/15">
                  <div className="h-full bg-[#D9381E]" style={{ width: `${m.val}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    default:
      return null;
  }
}
