import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowRight, Heart, Plus, RotateCcw, Search } from 'lucide-react';
import { CHANNELS, formatINR, type ChannelConfig } from '../data/channels';
import { useChannelStats, useProducts } from '../hooks/useProducts';
import type { Product, ProductSort } from '../types/product';
import { DomeGallery } from '../components/DomeGallery';
import { TopographyCanvas } from '../components/TopographyCanvas';
import { ArchiveImage } from '../components/ArchiveImage';
import { ArchiveFooter } from '../components/ArchiveFooter';
import { useBroadcast } from '../context/BroadcastContext';
import { useCartPreview } from '../context/CartPreviewContext';
import { useSavedVault } from '../context/SavedContext';
import { useBroadcastAudio } from '../hooks/useBroadcastAudio';

const IDLE_RETURN_MS = 16000;
const STANDBY_WARN_START_MS = 12000;

const CATEGORY_TABS = [
  { id: 'ALL', label: 'All', color: '#111111' },
  { id: '01', label: 'Electronics', color: CHANNELS[0]!.accentHex },
  { id: '02', label: 'Clothes', color: CHANNELS[1]!.accentHex },
  { id: '03', label: 'Home', color: CHANNELS[2]!.accentHex },
  { id: '04', label: 'Stationery', color: CHANNELS[3]!.accentHex },
  { id: '05', label: 'Luxury', color: CHANNELS[4]!.accentHex },
  { id: '06', label: 'Fitness', color: CHANNELS[5]!.accentHex },
  { id: '07', label: 'Pantry', color: CHANNELS[6]!.accentHex },
] as const;

const CHANNEL_BY_ID = new Map(CHANNELS.map((ch) => [ch.id, ch]));

export function DomeHubPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { transitionTo, activeOverlay, transitionPhase, hubViewMode, setHubViewMode } =
    useBroadcast();
  const { addItem } = useCartPreview();
  const { isSaved, toggleSave } = useSavedVault();
  const { playTick } = useBroadcastAudio();

  const [hoveredTile, setHoveredTile] = useState<{
    product: Product;
    channel: ChannelConfig;
  } | null>(null);
  const [centerTile, setCenterTile] = useState<{
    product: Product;
    channel: ChannelConfig;
  } | null>(null);
  const [standbyRemainingMs, setStandbyRemainingMs] = useState<number | null>(null);
  const [slowUplink, setSlowUplink] = useState(false);
  const [bearing, setBearing] = useState<{ azimuth: number; elevation: number }>({
    azimuth: 0,
    elevation: 0,
  });

  // Catalog filters & pagination (live PostgreSQL queries)
  const [filterChannelId, setFilterChannelId] = useState<string>('ALL');
  const [catalogQuery, setCatalogQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [sortMode, setSortMode] = useState<ProductSort>('featured');
  const [catalogPage, setCatalogPage] = useState<number>(() => {
    const raw = Number(searchParams.get('page'));
    return Number.isInteger(raw) && raw > 0 ? raw : 1;
  });
  const catalogGridRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setDebouncedQuery(catalogQuery);
      setCatalogPage(1);
    }, 250);
    return () => window.clearTimeout(t);
  }, [catalogQuery]);

  // Live DB data for Dome & Channel Stats
  const {
    products: domeProducts,
    loading: domeLoading,
    error: domeError,
    refetch: refetchDome,
  } = useProducts({ limit: 100, sort: 'featured' }, hubViewMode === 'dome');

  const { stats: channelStats, refetch: refetchStats } = useChannelStats(true);

  // Live DB query for Editorial Catalog (24 per page)
  const {
    products: catalogProducts,
    pagination: catalogPagination,
    loading: catalogLoading,
    error: catalogError,
    refetch: refetchCatalog,
  } = useProducts(
    {
      channel: filterChannelId === 'ALL' ? undefined : filterChannelId,
      search: debouncedQuery || undefined,
      sort: sortMode,
      page: catalogPage,
      limit: 24,
    },
    hubViewMode === 'catalog',
  );

  // Initialize center tile when live products arrive
  useEffect(() => {
    if (!centerTile && domeProducts.length > 0) {
      const first = domeProducts[0]!;
      const ch = CHANNEL_BY_ID.get(first.channelId) ?? CHANNELS[0]!;
      setCenterTile({ product: first, channel: ch });
    }
  }, [centerTile, domeProducts]);

  const statsMap = useMemo(() => {
    const map = new Map<string, (typeof channelStats)[number]>();
    for (const st of channelStats) {
      map.set(st.channelId, st);
    }
    return map;
  }, [channelStats]);

  const lastActivityRef = useRef<number>(performance.now());
  const hasAutoReturnedRef = useRef<boolean>(false);
  const transitionToRef = useRef(transitionTo);
  const activeOverlayRef = useRef(activeOverlay);
  const transitionPhaseRef = useRef(transitionPhase);
  const viewModeRef = useRef(hubViewMode);
  const isHoveringTileRef = useRef(false);
  const isHoveringInspectorRef = useRef(false);

  transitionToRef.current = transitionTo;
  activeOverlayRef.current = activeOverlay;
  transitionPhaseRef.current = transitionPhase;
  viewModeRef.current = hubViewMode;
  isHoveringTileRef.current = Boolean(hoveredTile);

  useEffect(() => {
    const isFetching = domeLoading || catalogLoading;
    if (!isFetching) {
      setSlowUplink(false);
      return;
    }
    const timer = window.setTimeout(() => setSlowUplink(true), 2500);
    return () => window.clearTimeout(timer);
  }, [catalogLoading, domeLoading]);

  useEffect(() => {
    const requestedView = searchParams.get('view');
    setHubViewMode(requestedView === 'catalog' ? 'catalog' : 'dome');
    const rawPage = Number(searchParams.get('page'));
    if (requestedView === 'catalog' && Number.isInteger(rawPage) && rawPage > 0) {
      setCatalogPage(rawPage);
    }
  }, [searchParams, setHubViewMode]);

  // 7-Second Idle Auto-Return ONLY in 3D DOME mode with no drawers open
  useEffect(() => {
    lastActivityRef.current = performance.now();
    hasAutoReturnedRef.current = false;

    const resetIdle = () => {
      lastActivityRef.current = performance.now();
      setStandbyRemainingMs(null);
    };

    const events: Array<keyof WindowEventMap> = [
      'pointermove',
      'pointerdown',
      'wheel',
      'keydown',
      'touchstart',
    ];

    events.forEach((evt) => window.addEventListener(evt, resetIdle, { passive: true }));

    const ticker = window.setInterval(() => {
      if (hasAutoReturnedRef.current) return;

      if (
        viewModeRef.current !== 'dome' ||
        activeOverlayRef.current !== 'none' ||
        transitionPhaseRef.current !== 'idle' ||
        isHoveringTileRef.current ||
        isHoveringInspectorRef.current
      ) {
        lastActivityRef.current = performance.now();
        setStandbyRemainingMs(null);
        return;
      }

      const elapsed = performance.now() - lastActivityRef.current;

      if (elapsed >= IDLE_RETURN_MS) {
        hasAutoReturnedRef.current = true;
        setStandbyRemainingMs(null);
        const started = transitionToRef.current('/');
        if (!started) {
          hasAutoReturnedRef.current = false;
          lastActivityRef.current = performance.now();
        }
        return;
      }

      if (elapsed >= STANDBY_WARN_START_MS) {
        setStandbyRemainingMs(IDLE_RETURN_MS - elapsed);
      } else {
        setStandbyRemainingMs(null);
      }
    }, 50);

    return () => {
      window.clearInterval(ticker);
      events.forEach((evt) => window.removeEventListener(evt, resetIdle));
    };
  }, []);

  const activeFocus = hoveredTile ?? centerTile;
  const activeChannel = activeFocus?.channel ?? CHANNELS[0]!;
  const focusedStats = statsMap.get(activeChannel.id);

  const standbyProgress =
    standbyRemainingMs !== null
      ? Math.max(0, Math.min(1, 1 - standbyRemainingMs / (IDLE_RETURN_MS - STANDBY_WARN_START_MS)))
      : 0;
  const standbySeconds =
    standbyRemainingMs !== null ? Math.max(1, Math.ceil(standbyRemainingMs / 1000)) : 0;

  const totalArchiveCount = useMemo(() => {
    const statsSum = channelStats.reduce((sum, s) => sum + s.count, 0);
    if (statsSum > 0) return statsSum;
    if (domeProducts.length > 0) return domeProducts.length;
    if (catalogPagination.total > 0) return catalogPagination.total;
    return 84;
  }, [catalogPagination.total, channelStats, domeProducts.length]);

  const changeCatalogPage = (nextPage: number) => {
    if (nextPage < 1 || nextPage > Math.max(1, catalogPagination.totalPages)) return;
    playTick();
    setCatalogPage(nextPage);
    setSearchParams(nextPage > 1 ? { view: 'catalog', page: String(nextPage) } : { view: 'catalog' });
    if (catalogGridRef.current) {
      catalogGridRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const resetCatalogFilters = () => {
    playTick();
    setFilterChannelId('ALL');
    setCatalogQuery('');
    setDebouncedQuery('');
    setSortMode('featured');
    setCatalogPage(1);
    setSearchParams({ view: 'catalog' });
  };

  // =========================================================================
  // VIEW 1: WARM GALLERY ALABASTER EDITORIAL CONCEPT STORE (CATALOG)
  // =========================================================================
  if (hubViewMode === 'catalog') {
    return (
      <main
        data-theme="noir"
        className="min-h-screen w-full bg-[#F5F4EF] text-[#111111] transition-colors duration-300"
      >
        {/* Unfixed Editorial Top Bar */}
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-6 pt-6 md:px-12">
          <button
            type="button"
            data-cursor="tune"
            onClick={() => {
              playTick();
              transitionTo('/');
            }}
            className="font-mono text-[11px] tracking-[0.2em] text-[#111111]/75 uppercase transition-colors hover:text-[#111111]"
          >
            ← CH 00 // ARCHIVE
          </button>

          <div className="inline-flex rounded-full border border-[#111111]/20 bg-[#EAE8E1] p-0.5">
            <button
              type="button"
              data-cursor="inspect"
              onClick={() => {
                playTick();
                setSearchParams({});
                setHubViewMode('dome');
                window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
              }}
              className="rounded-full px-3.5 py-1 font-mono text-[10px] tracking-[0.16em] text-[#6E6C66] uppercase transition-colors hover:text-[#111111]"
            >
              3D DOME
            </button>
            <button
              type="button"
              data-cursor="inspect"
              onClick={() => playTick()}
              className="rounded-full bg-[#111111] px-3.5 py-1 font-mono text-[10px] font-bold tracking-[0.16em] text-[#F5F4EF] uppercase"
            >
              CATALOG ({totalArchiveCount})
            </button>
          </div>
        </div>

        {/* Architectural Masthead */}
        <header className="mx-auto flex max-w-[1440px] flex-col justify-between gap-6 px-6 pt-16 pb-10 md:flex-row md:items-end md:px-12 md:pt-20">
          <div>
            <h1 className="flex flex-wrap items-baseline gap-3 leading-none text-[#111111]">
              <span
                className="text-[clamp(2.8rem,6.5vw,5.4rem)] font-bold tracking-[-0.04em] uppercase"
                style={{ fontFamily: 'var(--font-grotesk)' }}
              >
                ARCHIVE
              </span>
              <span
                className="text-[clamp(3rem,7vw,5.8rem)] font-medium italic"
                style={{ fontFamily: 'var(--font-serif)' }}
              >
                Index
              </span>
            </h1>
            <p className="mt-4 max-w-xl text-sm text-[#6E6C66] sm:text-base">
              {totalArchiveCount} permanent objects across seven distinct frequencies.
            </p>
          </div>

          <div className="font-mono text-xs tracking-[0.2em] text-[#111111] uppercase">
            {catalogLoading
              ? 'SYNCING...'
              : `${catalogPagination.total} ${catalogPagination.total === 1 ? 'OBJECT' : 'OBJECTS'}`}
          </div>
        </header>

        {/* Minimalist Sticky Filter & Sort Rule Bar */}
        <div className="sticky top-0 z-30 border-y border-[#111111]/12 bg-[#F5F4EF]/92 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-4 px-6 py-3.5 md:px-12 lg:flex-row lg:items-center">
            <div className="flex items-center gap-5 overflow-x-auto pb-1 lg:pb-0">
              {CATEGORY_TABS.map((tab) => {
                const isActive = filterChannelId === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    data-cursor="inspect"
                    onClick={() => {
                      playTick();
                      setFilterChannelId(tab.id);
                      setCatalogPage(1);
                    }}
                    className={`group relative flex shrink-0 items-center gap-1.5 py-1.5 text-xs tracking-[0.06em] transition-colors ${
                      isActive ? 'font-medium text-[#111111]' : 'text-[#6E6C66] hover:text-[#111111]'
                    }`}
                    style={{ fontFamily: 'var(--font-grotesk)' }}
                  >
                    {tab.id !== 'ALL' && (
                      <span
                        className={`h-1.5 w-1.5 rounded-full transition-opacity ${
                          isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                        }`}
                        style={{ backgroundColor: tab.color }}
                      />
                    )}
                    <span>{tab.label}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute right-0 bottom-0 left-0 h-[1.5px] bg-[#111111]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-6 border-t border-[#111111]/10 pt-2.5 lg:border-t-0 lg:pt-0">
              <div className="flex items-center gap-2 text-[#111111]">
                <Search className="h-3.5 w-3.5 text-[#6E6C66]" />
                <input
                  type="text"
                  value={catalogQuery}
                  onChange={(e) => setCatalogQuery(e.target.value)}
                  placeholder="Search objects..."
                  className="w-36 bg-transparent font-sans text-xs text-[#111111] placeholder:text-[#6E6C66] focus:outline-none sm:w-48"
                />
              </div>

              <select
                value={sortMode}
                onChange={(e) => {
                  setSortMode(e.target.value as ProductSort);
                  setCatalogPage(1);
                }}
                aria-label="Sort catalog objects"
                className="cursor-pointer bg-transparent font-mono text-[11px] tracking-[0.08em] text-[#111111] uppercase focus:outline-none"
              >
                <option value="featured">Featured</option>
                <option value="price_asc">Price: Low–High</option>
                <option value="price_desc">Price: High–Low</option>
                <option value="newest">Newest</option>
              </select>
            </div>
          </div>
        </div>

        {/* Airy Frameless 3-Column Editorial Product Grid */}
        <section
          ref={catalogGridRef}
          className="mx-auto max-w-[1440px] scroll-mt-16 px-6 pt-12 pb-20 md:px-12"
        >
          {catalogError ? (
            <div className="py-24 text-center">
              <p className="font-mono text-xs tracking-[0.18em] text-[#6E6C66] uppercase">
                {catalogError}
              </p>
              <button
                type="button"
                data-cursor="tune"
                onClick={() => refetchCatalog()}
                className="mt-5 inline-flex items-center gap-2 border border-[#111111] px-5 py-2.5 font-mono text-[11px] tracking-[0.18em] text-[#111111] uppercase transition-colors hover:bg-[#111111] hover:text-[#F5F4EF]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                [ RETRY SIGNAL ]
              </button>
            </div>
          ) : catalogLoading ? (
            <div className="grid grid-cols-1 gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="animate-pulse">
                  <div className="aspect-[4/5] w-full rounded-[2px] bg-[#EAE8E1]" />
                  <div className="mt-4 flex justify-between gap-4">
                    <div className="h-4 w-48 bg-[#EAE8E1]" />
                    <div className="h-4 w-16 bg-[#EAE8E1]" />
                  </div>
                  <div className="mt-2 flex justify-between gap-4">
                    <div className="h-3 w-32 bg-[#EAE8E1]" />
                    <div className="h-3 w-20 bg-[#EAE8E1]" />
                  </div>
                </div>
              ))}
            </div>
          ) : catalogProducts.length === 0 ? (
            <div className="py-24 text-center">
              <p className="font-sans text-base text-[#111111]">
                No artifacts match this frequency.
              </p>
              <button
                type="button"
                data-cursor="inspect"
                onClick={resetCatalogFilters}
                className="mt-5 border border-[#111111] px-5 py-2.5 font-mono text-[11px] tracking-[0.18em] text-[#111111] uppercase transition-colors hover:bg-[#111111] hover:text-[#F5F4EF]"
              >
                [ RESET FILTERS ]
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
              {catalogProducts.map((item) => {
                const ch = CHANNEL_BY_ID.get(item.channelId);
                const saved = isSaved(item.id ?? item.sku);
                return (
                  <article key={item.sku} className="group">
                    <div
                      data-cursor="inspect"
                      onClick={() => {
                        playTick();
                        transitionTo(`/product/${item.slug}`);
                      }}
                      className="relative aspect-[4/5] w-full cursor-pointer overflow-hidden rounded-[2px] bg-[#EAE8E1]"
                    >
                      <ArchiveImage
                        src={item.images[0] ?? ''}
                        alt={item.title}
                        code={item.sku}
                        channelId={`CH ${item.channelId}`}
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                      />

                      {/* Refined Vault Heart Toggle */}
                      <button
                        type="button"
                        aria-label={saved ? `Remove ${item.title} from vault` : `Save ${item.title} to vault`}
                        onClick={(e) => {
                          e.stopPropagation();
                          playTick();
                          toggleSave(item);
                        }}
                        className={`absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-sm transition-all ${
                          saved
                            ? 'border-[#111111] bg-[#111111] text-[#F5F4EF]'
                            : 'border-[#111111]/15 bg-[#F5F4EF]/85 text-[#111111] opacity-90 hover:border-[#111111] md:opacity-0 md:group-hover:opacity-100'
                        }`}
                      >
                        <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
                      </button>

                      {/* Desktop Hover-Only Architectural Action Strip */}
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden translate-y-full items-center justify-between bg-[#111111]/90 px-4 py-3 font-mono text-[10px] tracking-[0.16em] text-[#F5F4EF] uppercase backdrop-blur-md transition-transform duration-300 ease-out group-hover:pointer-events-auto group-hover:translate-y-0 md:flex">
                        <button
                          type="button"
                          data-cursor="bag"
                          onClick={(e) => {
                            e.stopPropagation();
                            playTick();
                            addItem(item);
                          }}
                          className="font-bold hover:underline"
                        >
                          + QUICK ADD
                        </button>
                        <button
                          type="button"
                          data-cursor="tune"
                          onClick={(e) => {
                            e.stopPropagation();
                            playTick();
                            transitionTo(`/channel/${item.channelSlug}`);
                          }}
                          className="opacity-85 hover:opacity-100"
                        >
                          VIEW CHANNEL ↗
                        </button>
                      </div>

                      {/* Touch/Mobile 40x40 + Icon */}
                      <button
                        type="button"
                        aria-label={`Quick add ${item.title}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          playTick();
                          addItem(item);
                        }}
                        className="absolute right-3 bottom-3 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#111111]/88 text-[#F5F4EF] backdrop-blur-sm md:hidden"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Two-Line Editorial Caption Below Image */}
                    <div className="mt-4 flex items-baseline justify-between gap-4">
                      <button
                        type="button"
                        data-cursor="inspect"
                        onClick={() => {
                          playTick();
                          transitionTo(`/product/${item.slug}`);
                        }}
                        className="text-left text-[15px] leading-snug font-medium text-[#111111] hover:underline"
                        style={{ fontFamily: 'var(--font-grotesk)' }}
                      >
                        {item.title}
                      </button>
                      <span className="shrink-0 font-mono text-[14px] text-[#111111] tabular-nums">
                        {formatINR(item.pricePaise)}
                      </span>
                    </div>

                    <div className="mt-1 flex items-center justify-between text-[11px] tracking-[0.14em] text-[#6E6C66] uppercase">
                      <span className="flex items-center gap-1.5">
                        <span
                          className="inline-block h-[5px] w-[5px] rounded-full"
                          style={{ backgroundColor: ch?.accentHex ?? '#111111' }}
                        />
                        CH {item.channelId} · {item.channelName}
                      </span>
                      <span className="font-mono">{item.sku}</span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Archival Pagination Bar */}
          {!catalogLoading && !catalogError && catalogPagination.totalPages > 1 && (
            <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-[#111111]/15 pt-8 font-mono text-[11px] tracking-[0.18em] text-[#111111] uppercase sm:flex-row">
              <span className="text-[#6E6C66]">
                SHOWING {(catalogPagination.page - 1) * catalogPagination.limit + 1}–
                {Math.min(
                  catalogPagination.page * catalogPagination.limit,
                  catalogPagination.total,
                )}{' '}
                OF {catalogPagination.total} OBJECTS
              </span>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={catalogPagination.page <= 1}
                  onClick={() => changeCatalogPage(catalogPagination.page - 1)}
                  className="border border-[#111111]/25 px-3 py-1.5 transition-colors hover:border-[#111111] disabled:cursor-not-allowed disabled:opacity-35"
                >
                  [ ← PREV ]
                </button>

                {Array.from({ length: catalogPagination.totalPages }).map((_, idx) => {
                  const pageNum = idx + 1;
                  const active = pageNum === catalogPagination.page;
                  return (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => changeCatalogPage(pageNum)}
                      className={`px-2.5 py-1.5 tabular-nums transition-colors ${
                        active
                          ? 'border-b-2 border-[#111111] font-bold text-[#111111]'
                          : 'text-[#6E6C66] hover:text-[#111111]'
                      }`}
                    >
                      {String(pageNum).padStart(2, '0')}
                    </button>
                  );
                })}

                <button
                  type="button"
                  disabled={catalogPagination.page >= catalogPagination.totalPages}
                  onClick={() => changeCatalogPage(catalogPagination.page + 1)}
                  className="border border-[#111111]/25 px-3 py-1.5 transition-colors hover:border-[#111111] disabled:cursor-not-allowed disabled:opacity-35"
                >
                  [ NEXT → ]
                </button>
              </div>
            </div>
          )}
        </section>

        <ArchiveFooter
          surfaceColor="#EBE9E2"
          textColor="#111111"
          borderColor="rgba(17, 17, 17, 0.14)"
        />
      </main>
    );
  }

  // =========================================================================
  // VIEW 2: 3D DOME CONCAVE ROTUNDA ATRIUM
  // =========================================================================
  return (
    <main
      data-theme="noir"
      className="relative h-[100dvh] w-full overflow-hidden bg-[#060606] text-[#F2F2F2]"
    >
      {/* Monochrome Standby Progress Bar during final 2.5s of idle */}
      {standbyRemainingMs !== null && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-40 h-[2px] bg-white/10"
        >
          <div
            className="h-full bg-white/85 transition-[width] duration-75 ease-linear"
            style={{ width: `${(standbyProgress * 100).toFixed(1)}%` }}
          />
        </div>
      )}

      {/* Live Chromatic Topography Backdrop */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <TopographyCanvas accentHex={activeChannel.accentHex} />
      </div>

      {/* Soft Dynamic Radial Ambient Chromatic Bleed */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-500"
        style={{
          opacity: hoveredTile ? 0.92 : 0.45,
          background: activeChannel.ambientGlow,
        }}
      />

      {/* Top HUD Row: Hero Backlink + Center Telemetry Strip + [ 3D DOME | CATALOG ] */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex flex-col gap-2 px-4 pt-4 sm:px-6 sm:pt-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              data-cursor="tune"
              onClick={() => {
                playTick();
                transitionTo('/');
              }}
              className="pointer-events-auto text-left font-mono text-[10px] tracking-[0.2em] text-white/75 uppercase transition-colors hover:text-white sm:text-xs"
            >
              ← CH 00 // ARCHIVE
            </button>

            <div className="pointer-events-auto hidden items-center gap-3 font-mono text-[10px] tracking-[0.2em] text-white/45 sm:flex">
              {CHANNELS.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  data-cursor="tune"
                  onClick={() => {
                    playTick();
                    transitionTo(`/channel/${ch.slug}`);
                  }}
                  title={`CH ${ch.id} // ${ch.name}`}
                  className="transition-colors hover:text-white"
                  style={{
                    color: activeChannel.id === ch.id ? '#FFFFFF' : undefined,
                  }}
                >
                  {ch.id}
                </button>
              ))}
            </div>
          </div>

          <div className="pointer-events-auto inline-flex rounded-full border border-white/20 bg-[#0B0B0B]/88 p-0.5 backdrop-blur-xl">
            <button
              type="button"
              data-cursor="inspect"
              onClick={() => playTick()}
              className="rounded-full bg-white px-3 py-1 font-mono text-[9px] font-bold tracking-[0.16em] text-[#070707] uppercase sm:text-[10px]"
            >
              3D DOME
            </button>
            <button
              type="button"
              data-cursor="inspect"
              onClick={() => {
                playTick();
                setSearchParams({ view: 'catalog' });
                setHubViewMode('catalog');
              }}
              className="rounded-full px-3 py-1 font-mono text-[9px] tracking-[0.16em] text-white/75 uppercase transition-colors hover:text-white sm:text-[10px]"
            >
              CATALOG ({totalArchiveCount})
            </button>
          </div>
        </div>

        {/* Top-Center Department Telemetry Strip + Live Azimuth Readout */}
        <div className="flex flex-col items-center gap-1.5 md:pointer-events-none md:fixed md:top-5 md:left-1/2 md:-translate-x-1/2">
          <div className="flex max-w-full items-center gap-2 rounded-full border border-white/15 bg-[#0A0A0A]/80 px-3.5 py-1 font-mono text-[9px] tracking-[0.16em] text-white/90 uppercase backdrop-blur-md sm:text-[10px]">
            {standbyRemainingMs !== null ? (
              <div className="flex flex-col gap-1">
                <span className="text-white">SIGNAL IDLE // STANDBY IN {standbySeconds}S</span>
                <div className="h-[2px] w-full overflow-hidden bg-white/15">
                  <div
                    className="h-full bg-white transition-[width] duration-75"
                    style={{ width: `${Math.round(standbyProgress * 100)}%` }}
                  />
                </div>
              </div>
            ) : (
              <>
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: activeChannel.accentHex }}
                />
                <span className="truncate">
                  CH {activeChannel.id} // {activeChannel.name}
                  {focusedStats
                    ? ` · ${focusedStats.count} OBJECTS · ${formatINR(focusedStats.minPricePaise)} – ${formatINR(focusedStats.maxPricePaise)}`
                    : ''}
                </span>
              </>
            )}
          </div>

          <div className="font-mono text-[9px] tracking-[0.24em] text-white/35 uppercase tabular-nums">
            AZIMUTH {String(bearing.azimuth).padStart(3, '0')}° // ELEV{' '}
            {bearing.elevation >= 0 ? '+' : '-'}
            {String(Math.abs(bearing.elevation)).padStart(2, '0')}°
          </div>
        </div>
      </header>

      {/* Main 105-Slot Concave Enveloping Rotunda Stage */}
      <section className="fixed inset-0 z-10 overflow-hidden">
        {domeLoading ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-center">
            <div className="border border-white/20 bg-[#0A0A0A]/85 px-5 py-3 font-mono text-[11px] tracking-[0.24em] text-white/80 uppercase">
              {slowUplink
                ? 'ESTABLISHING ARCHIVE UPLINK // WAKING SERVER...'
                : 'SYNCING ARCHIVE ROTUNDA...'}
            </div>
            {slowUplink && (
              <div className="h-[2px] w-48 overflow-hidden bg-white/15">
                <div className="h-full w-1/2 animate-pulse bg-white" />
              </div>
            )}
          </div>
        ) : domeError || domeProducts.length === 0 ? (
          <div className="flex h-full w-full flex-col items-center justify-center px-6 text-center">
            <p className="font-mono text-xs tracking-[0.2em] text-white/75 uppercase">
              {domeError || 'ARCHIVE FREQUENCY UNSEEDED'}
            </p>
            <button
              type="button"
              data-cursor="tune"
              onClick={() => {
                refetchDome();
                refetchStats();
              }}
              className="mt-5 inline-flex items-center gap-2 border border-white bg-white px-5 py-2.5 font-mono text-[11px] font-bold tracking-[0.2em] text-[#070707] uppercase transition-colors hover:bg-transparent hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              [ RETRY SIGNAL ]
            </button>
          </div>
        ) : (
          <DomeGallery
            products={domeProducts}
            onSelectChannel={(slug) => transitionTo(`/channel/${slug}`)}
            onHoverTile={setHoveredTile}
            onCenterTileChange={setCenterTile}
            onBearingChange={setBearing}
          />
        )}

        {/* Whisper-Thin Observatory Degree Reticle Marks */}
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-20 opacity-25">
          <div className="absolute top-1/2 left-4 h-px w-5 -translate-y-1/2 bg-white/60" />
          <div className="absolute top-1/2 right-4 h-px w-5 -translate-y-1/2 bg-white/60" />
          <div className="absolute top-20 left-1/2 h-3 w-px -translate-x-1/2 bg-white/45" />
          <div className="absolute bottom-36 left-1/2 h-3 w-px -translate-x-1/2 bg-white/45" />
        </div>

        {/* Seamless Noir Perimeter Vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-20"
          style={{
            background:
              'radial-gradient(ellipse 68% 66% at 50% 50%, transparent 42%, rgba(5,5,5,0.55) 74%, #050505 98%)',
          }}
        />
      </section>

      {/* Dedicated Floating "Active Object Inspector" Bar Above CommandDock */}
      {activeFocus && (
        <div
          onPointerEnter={() => {
            isHoveringInspectorRef.current = true;
          }}
          onPointerLeave={() => {
            isHoveringInspectorRef.current = false;
          }}
          className="fixed bottom-[4.55rem] left-1/2 z-30 w-max max-w-[calc(100vw-1.5rem)] -translate-x-1/2"
        >
          <div className="flex items-center gap-3 rounded-full border border-white/15 bg-[#0B0B0B]/88 px-3.5 py-2 text-[#F5F5F5] shadow-2xl backdrop-blur-xl sm:gap-5 sm:px-5">
            <div className="hidden items-center gap-2 sm:flex">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: activeFocus.channel.accentHex }}
              />
              <span className="font-mono text-[10px] tracking-[0.16em] text-white/65 uppercase">
                CH {activeFocus.channel.id} · {activeFocus.channel.shortDept}
              </span>
            </div>

            <span className="hidden h-3.5 w-px bg-white/15 sm:block" aria-hidden="true" />

            <div className="flex min-w-0 items-baseline gap-2.5">
              <button
                type="button"
                data-cursor="inspect"
                onClick={() => {
                  playTick();
                  transitionTo(`/product/${activeFocus.product.slug}`);
                }}
                className="max-w-[140px] truncate text-left font-sans text-xs font-medium text-white hover:underline sm:max-w-[230px] sm:text-sm"
              >
                {activeFocus.product.title}
              </button>
              <span className="shrink-0 font-mono text-[11px] font-bold text-white/90 tabular-nums sm:text-xs">
                {formatINR(activeFocus.product.pricePaise)}
              </span>
            </div>

            <span className="h-3.5 w-px bg-white/15" aria-hidden="true" />

            <div className="flex shrink-0 items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] uppercase">
              <button
                type="button"
                data-cursor="bag"
                onClick={() => {
                  playTick();
                  addItem(activeFocus.product);
                }}
                className="rounded-full border border-white/25 px-2.5 py-1 text-white transition-colors hover:border-white hover:bg-white hover:text-[#070707]"
              >
                + BAG
              </button>
              <button
                type="button"
                data-cursor="inspect"
                onClick={() => {
                  playTick();
                  transitionTo(`/product/${activeFocus.product.slug}`);
                }}
                className="rounded-full border border-white/25 px-2.5 py-1 text-white transition-colors hover:border-white hover:bg-white hover:text-[#070707]"
              >
                INSPECT
              </button>
              <button
                type="button"
                data-cursor="tune"
                onClick={() => {
                  playTick();
                  transitionTo(`/channel/${activeFocus.channel.slug}`);
                }}
                className="hidden items-center gap-1 rounded-full bg-white px-2.5 py-1 font-bold text-[#070707] transition-opacity hover:opacity-85 sm:inline-flex"
              >
                <span>CH {activeFocus.channel.id}</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
