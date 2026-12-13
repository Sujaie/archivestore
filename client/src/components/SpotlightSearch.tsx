import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ArrowUpRight, RotateCcw, Search } from 'lucide-react';
import { CHANNELS, formatINR } from '../data/channels';
import { useProducts } from '../hooks/useProducts';
import { useRecentSignals } from '../hooks/useRecentSignals';
import type { ProductSort } from '../types/product';
import { useBroadcast } from '../context/BroadcastContext';
import { useCartPreview } from '../context/CartPreviewContext';
import { useBroadcastAudio } from '../hooks/useBroadcastAudio';
import { ArchiveImage } from './ArchiveImage';

type PricePreset = 'ANY' | 'UNDER_5K' | '5K_20K' | '20K_PLUS';

const CHANNEL_MAP = new Map(CHANNELS.map((c) => [c.id, c]));

export function SpotlightSearch() {
  const { pathname, search } = useLocation();
  const { activeOverlay, setActiveOverlay, transitionTo } = useBroadcast();
  const { addItem } = useCartPreview();
  const { playTick } = useBroadcastAudio();

  const isOpen = activeOverlay === 'search';
  const { recentSignals } = useRecentSignals(isOpen);
  const inputRef = useRef<HTMLInputElement>(null);
  const rowRefs = useRef<Array<HTMLDivElement | null>>([]);

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [selectedChannel, setSelectedChannel] = useState<string>('ALL');
  const [pricePreset, setPricePreset] = useState<PricePreset>('ANY');
  const [minPriceInput, setMinPriceInput] = useState('');
  const [maxPriceInput, setMaxPriceInput] = useState('');
  const [sort, setSort] = useState<ProductSort>('featured');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  // Debounce live search by 250ms
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [query]);

  // Close Spotlight automatically on route/search changes (including browser Back/Forward)
  useEffect(() => {
    setActiveOverlay('none');
  }, [pathname, search, setActiveOverlay]);

  const isDefaultSearchState =
    !debouncedQuery.trim() &&
    selectedChannel === 'ALL' &&
    pricePreset === 'ANY' &&
    !minPriceInput.trim() &&
    !maxPriceInput.trim() &&
    sort === 'featured' &&
    !inStockOnly;

  // Reset cursor & focus input when opened
  useEffect(() => {
    if (isOpen) {
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isOpen]);

  const handlePresetSelect = (preset: PricePreset) => {
    playTick();
    setPricePreset(preset);
    if (preset === 'ANY') {
      setMinPriceInput('');
      setMaxPriceInput('');
    } else if (preset === 'UNDER_5K') {
      setMinPriceInput('');
      setMaxPriceInput('5000');
    } else if (preset === '5K_20K') {
      setMinPriceInput('5000');
      setMaxPriceInput('20000');
    } else if (preset === '20K_PLUS') {
      setMinPriceInput('20000');
      setMaxPriceInput('');
    }
  };

  const resetAllFilters = () => {
    playTick();
    setQuery('');
    setDebouncedQuery('');
    setSelectedChannel('ALL');
    setPricePreset('ANY');
    setMinPriceInput('');
    setMaxPriceInput('');
    setSort('featured');
    setInStockOnly(false);
    setActiveIndex(0);
  };

  const queryParams = useMemo(
    () => ({
      search: debouncedQuery || undefined,
      channel: selectedChannel === 'ALL' ? undefined : selectedChannel,
      minPrice: minPriceInput.trim() || undefined,
      maxPrice: maxPriceInput.trim() || undefined,
      sort,
      inStock: inStockOnly ? ('true' as const) : undefined,
      limit: 24,
    }),
    [debouncedQuery, inStockOnly, maxPriceInput, minPriceInput, selectedChannel, sort],
  );

  const { products, pagination, loading, error, refetch } = useProducts(queryParams, isOpen);

  // Clamp activeIndex whenever results update
  useEffect(() => {
    setActiveIndex((prev) => {
      if (products.length === 0) return 0;
      return Math.min(prev, products.length - 1);
    });
  }, [products.length]);

  // Keyboard navigation (ArrowUp / ArrowDown / Enter)
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (products.length === 0) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => {
          const next = (prev + 1) % products.length;
          rowRefs.current[next]?.scrollIntoView({ block: 'nearest' });
          return next;
        });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => {
          const next = (prev - 1 + products.length) % products.length;
          rowRefs.current[next]?.scrollIntoView({ block: 'nearest' });
          return next;
        });
      } else if (e.key === 'Enter') {
        // Only trigger navigation if user isn't focused on a button inside the modal
        const activeTag = document.activeElement?.tagName.toLowerCase();
        if (activeTag === 'button' || activeTag === 'select') return;
        const selected = products[activeIndex];
        if (selected) {
          e.preventDefault();
          playTick();
          setActiveOverlay('none');
          transitionTo(`/product/${selected.slug}`);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, isOpen, playTick, products, transitionTo]);

  if (!isOpen) return null;

  return (
    <div
      data-theme="noir"
      role="dialog"
      aria-modal="true"
      aria-label="Cross-Archive Spotlight Search"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/82 px-3 pt-10 backdrop-blur-md sm:px-4 sm:pt-16"
      onClick={() => setActiveOverlay('none')}
    >
      <div
        className="flex max-h-[84dvh] w-full max-w-3xl flex-col overflow-hidden border border-white/25 bg-[#070707] text-[#F2F2F2] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Search Input Row */}
        <div className="flex items-center gap-3 border-b border-white/15 px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-white/60" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="SEARCH ARTIFACTS, SKUS (ARC-01-01), OR CHANNELS..."
            className="w-full bg-transparent font-mono text-xs tracking-[0.12em] text-white placeholder:text-white/35 focus:outline-none sm:text-sm"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="font-mono text-[10px] tracking-[0.16em] text-white/50 hover:text-white"
            >
              CLEAR
            </button>
          )}
          <button
            type="button"
            onClick={() => setActiveOverlay('none')}
            className="border border-white/20 px-2 py-1 font-mono text-[10px] tracking-[0.18em] text-white/70 hover:border-white hover:text-white"
          >
            ESC
          </button>
        </div>

        {/* Multi-Facet Filter Bar */}
        <div className="space-y-3 border-b border-white/15 bg-[#0C0C0C] px-4 py-3 font-mono text-[10px]">
          {/* Channel Chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                playTick();
                setSelectedChannel('ALL');
              }}
              className={`border px-2 py-1 tracking-[0.14em] uppercase transition-colors ${
                selectedChannel === 'ALL'
                  ? 'border-white bg-white font-bold text-[#070707]'
                  : 'border-white/20 text-white/70 hover:border-white hover:text-white'
              }`}
            >
              ALL
            </button>
            {CHANNELS.map((ch) => {
              const active = selectedChannel === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    playTick();
                    setSelectedChannel(ch.id);
                  }}
                  className={`inline-flex items-center gap-1.5 border px-2 py-1 tracking-[0.14em] uppercase transition-colors ${
                    active
                      ? 'border-white bg-white font-bold text-[#070707]'
                      : 'border-white/20 text-white/70 hover:border-white hover:text-white'
                  }`}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: ch.accentHex }}
                  />
                  <span>
                    {ch.id} {ch.shortDept}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Price Presets + Numeric Inputs + Sort + Stock Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-0.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { key: 'ANY', label: 'ANY' },
                  { key: 'UNDER_5K', label: 'UNDER ₹5K' },
                  { key: '5K_20K', label: '₹5K–₹20K' },
                  { key: '20K_PLUS', label: '₹20K+' },
                ] as const
              ).map((preset) => (
                <button
                  key={preset.key}
                  type="button"
                  onClick={() => handlePresetSelect(preset.key)}
                  className={`border px-2 py-1 tracking-[0.12em] transition-colors ${
                    pricePreset === preset.key
                      ? 'border-white bg-white/15 text-white'
                      : 'border-white/15 text-white/55 hover:text-white'
                  }`}
                >
                  {preset.label}
                </button>
              ))}

              <div className="ml-1 flex items-center gap-1">
                <input
                  type="number"
                  min={0}
                  value={minPriceInput}
                  onChange={(e) => {
                    setPricePreset('ANY');
                    setMinPriceInput(e.target.value);
                  }}
                  placeholder="MIN ₹"
                  aria-label="Minimum price in rupees"
                  className="w-16 border border-white/20 bg-[#070707] px-1.5 py-1 text-[10px] text-white placeholder:text-white/35 focus:border-white focus:outline-none"
                />
                <span className="text-white/35">–</span>
                <input
                  type="number"
                  min={0}
                  value={maxPriceInput}
                  onChange={(e) => {
                    setPricePreset('ANY');
                    setMaxPriceInput(e.target.value);
                  }}
                  placeholder="MAX ₹"
                  aria-label="Maximum price in rupees"
                  className="w-16 border border-white/20 bg-[#070707] px-1.5 py-1 text-[10px] text-white placeholder:text-white/35 focus:border-white focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  playTick();
                  setInStockOnly((v) => !v);
                }}
                className={`border px-2 py-1 tracking-[0.14em] uppercase transition-colors ${
                  inStockOnly
                    ? 'border-white bg-white font-bold text-[#070707]'
                    : 'border-white/20 text-white/65 hover:text-white'
                }`}
              >
                IN STOCK ONLY
              </button>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as ProductSort)}
                aria-label="Sort spotlight results"
                className="border border-white/20 bg-[#070707] px-2 py-1 tracking-[0.12em] text-white uppercase focus:border-white focus:outline-none"
              >
                <option value="featured">FEATURED</option>
                <option value="price_asc">PRICE ↑</option>
                <option value="price_desc">PRICE ↓</option>
                <option value="newest">NEWEST</option>
              </select>
            </div>
          </div>
        </div>

        {/* Live Result List */}
        <div className="min-h-0 flex-1 divide-y divide-white/10 overflow-y-auto">
          {isDefaultSearchState && recentSignals.length > 0 && (
            <div className="bg-[#0B0B0B] px-4 py-3">
              <p className="mb-2 font-mono text-[9px] tracking-[0.22em] text-white/50 uppercase">
                RECENT SIGNALS
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {recentSignals.map((sig) => (
                  <button
                    key={sig.slug}
                    type="button"
                    data-cursor="inspect"
                    onClick={() => {
                      playTick();
                      setActiveOverlay('none');
                      transitionTo(`/product/${sig.slug}`);
                    }}
                    className="flex items-center gap-2 border border-white/15 bg-[#121212] p-1.5 text-left transition-colors hover:border-white/50"
                  >
                    <div className="h-9 w-8 shrink-0 overflow-hidden border border-white/10">
                      <ArchiveImage
                        src={sig.imageUrl}
                        alt={sig.title}
                        code={sig.sku}
                        channelId={`CH ${sig.channelId}`}
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-mono text-[9px] text-white/55">{sig.sku}</p>
                      <p className="truncate font-sans text-[11px] font-medium text-white">
                        {sig.title}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
          {error ? (
            <div className="px-6 py-12 text-center font-mono">
              <p className="text-xs tracking-[0.18em] text-white/65 uppercase">{error}</p>
              <button
                type="button"
                onClick={() => refetch()}
                className="mt-4 inline-flex items-center gap-2 border border-white/30 px-4 py-2 text-[10px] tracking-[0.18em] text-white uppercase hover:bg-white hover:text-[#070707]"
              >
                <RotateCcw className="h-3 w-3" />
                RETRY SIGNAL
              </button>
            </div>
          ) : loading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex animate-pulse items-center gap-4 p-2">
                  <div className="h-14 w-12 bg-white/10" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-28 bg-white/10" />
                    <div className="h-4 w-56 bg-white/10" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="px-6 py-12 text-center font-mono">
              <p className="text-xs tracking-[0.18em] text-white/55 uppercase">
                NO ARCHIVAL ARTIFACTS MATCHED CURRENT FILTERS
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="mt-4 border border-white/30 px-4 py-2 text-[10px] tracking-[0.18em] text-white uppercase hover:bg-white hover:text-[#070707]"
              >
                [ RESET FILTERS ]
              </button>
            </div>
          ) : (
            products.map((item, idx) => {
              const ch = CHANNEL_MAP.get(item.channelId);
              const isSelected = idx === activeIndex;
              return (
                <div
                  key={item.sku}
                  ref={(el) => {
                    rowRefs.current[idx] = el;
                  }}
                  role="button"
                  tabIndex={0}
                  data-cursor="tune"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    playTick();
                    setActiveOverlay('none');
                    transitionTo(`/product/${item.slug}`);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      playTick();
                      setActiveOverlay('none');
                      transitionTo(`/product/${item.slug}`);
                    }
                  }}
                  className={`flex cursor-pointer items-center justify-between gap-3 px-4 py-3 transition-colors sm:gap-4 ${
                    isSelected ? 'bg-white/10' : 'hover:bg-white/5'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div className="h-14 w-11 shrink-0 overflow-hidden border border-white/15 bg-[#121212]">
                      <ArchiveImage
                        src={item.images[0] ?? ''}
                        alt={item.title}
                        code={item.sku}
                        channelId={`CH ${item.channelId}`}
                        className="h-full w-full"
                      />
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-[0.16em]">
                        <span
                          className="inline-block h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: ch?.accentHex ?? '#FFFFFF' }}
                        />
                        <span className="text-white/60">{item.sku}</span>
                        <span className="text-white/35">·</span>
                        <span className={item.stock > 0 ? 'text-white/55' : 'text-red-400'}>
                          {item.stock > 0 ? `IN STOCK (${item.stock})` : 'SOLD OUT'}
                        </span>
                      </div>

                      <p className="mt-1 truncate font-sans text-sm font-medium text-white">
                        {item.title}
                      </p>
                      <p className="truncate font-mono text-[10px] tracking-[0.1em] text-white/45">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2.5">
                    <span className="font-mono text-xs font-bold text-white tabular-nums sm:text-sm">
                      {formatINR(item.pricePaise)}
                    </span>

                    <button
                      type="button"
                      data-cursor="bag"
                      onClick={(e) => {
                        e.stopPropagation();
                        playTick();
                        addItem(item);
                      }}
                      className="border border-white/30 px-2.5 py-1.5 font-mono text-[10px] font-bold tracking-[0.14em] text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-[#070707]"
                    >
                      [ + BAG ]
                    </button>

                    <ArrowUpRight className="hidden h-4 w-4 text-white/45 sm:block" />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Telemetry */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/15 bg-[#121212] px-4 py-2.5 font-mono text-[10px] tracking-[0.16em] text-white/55">
          <div className="flex flex-wrap items-center gap-3">
            <span>
              {loading
                ? 'QUERYING ARCHIVE...'
                : pagination.total > products.length
                  ? `SHOWING ${products.length} OF ${pagination.total} ARTIFACTS — REFINE SEARCH OR CHANNEL TO NARROW`
                  : `${pagination.total} ${pagination.total === 1 ? 'ARTIFACT' : 'ARTIFACTS'} FOUND`}
            </span>
            {!loading && pagination.total > products.length && (
              <button
                type="button"
                onClick={() => {
                  playTick();
                  setActiveOverlay('none');
                  transitionTo('/hub?view=catalog');
                }}
                className="border border-white/25 px-2 py-0.5 text-[9px] font-bold text-white uppercase hover:bg-white hover:text-[#070707]"
              >
                [ VIEW ALL IN CATALOG → ]
              </button>
            )}
          </div>
          <span className="hidden sm:inline">
            REMOTE: 0 HERO · D DOME · 1–7 CHANNELS · ⌘K SEARCH · ESC CLOSE
          </span>
        </div>
      </div>
    </div>
  );
}
