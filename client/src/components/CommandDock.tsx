import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import gsap from 'gsap';
import {
  LayoutGrid,
  Search,
  ShoppingBag,
  IdCard,
  X,
  Volume2,
  VolumeX,
  Trash2,
} from 'lucide-react';
import { formatINR } from '../data/channels';
import { useAuth } from '../context/AuthContext';
import { useBroadcast } from '../context/BroadcastContext';
import { useCartPreview } from '../context/CartPreviewContext';
import { useBroadcastAudio } from '../hooks/useBroadcastAudio';
import { PressPassPanel } from './PressPassPanel';
import { SpotlightSearch } from './SpotlightSearch';
import { ArchiveImage } from './ArchiveImage';

export function CommandDock() {
  const { pathname, search } = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { activeOverlay, setActiveOverlay, toggleOverlay, transitionTo, hubViewMode, setHubViewMode } =
    useBroadcast();
  const { items, totalCount, subtotalFormatted, isSyncing, updateQuantity, removeItem, clearCart } =
    useCartPreview();
  const { isAudioEnabled, toggleAudio, playTick } = useBroadcastAudio();

  const dockRef = useRef<HTMLDivElement>(null);

  const isHero = pathname === '/';
  const hasStockIssue = items.some(
    (line) => line.maxStock === 0 || line.quantity > line.maxStock,
  );

  useEffect(() => {
    setActiveOverlay('none');
  }, [pathname, search, setActiveOverlay]);

  useEffect(() => {
    if (isHero || !dockRef.current) return;
    gsap.fromTo(
      dockRef.current,
      { y: 36, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.42, ease: 'power3.out', clearProps: 'transform' },
    );
  }, [isHero]);

  if (isHero) return null;

  const isDome = pathname === '/hub';

  return (
    <>
      {/* High-Contrast Stealth Bottom Command Dock */}
      <nav
        ref={dockRef}
        aria-label="ArchiveStore Command Dock"
        className="fixed bottom-4 left-1/2 z-40 w-max max-w-[calc(100vw-1rem)] -translate-x-1/2"
      >
        <div className="flex items-center gap-0.5 rounded-full border border-white/15 bg-[#0B0B0B]/88 px-1.5 py-1 text-[#F5F5F5] shadow-2xl backdrop-blur-xl sm:gap-1 sm:px-2.5 sm:py-1.5">
          <button
            type="button"
            data-cursor="tune"
            onClick={() => {
              playTick();
              transitionTo('/');
            }}
            title="Return to Channel 00 Hero"
            className="flex min-h-[40px] items-center gap-1 rounded-full px-2 py-1.5 font-mono text-[10px] font-medium tracking-[0.14em] text-[#F5F5F5] uppercase transition-colors hover:bg-white/12 sm:px-2.5 sm:text-[11px]"
          >
            <span>00</span>
          </button>

          <span className="h-3.5 w-px bg-white/15" aria-hidden="true" />

          <button
            type="button"
            data-cursor="tune"
            aria-label="Frequency Dome"
            onClick={() => {
              playTick();
              if (pathname === '/hub' && hubViewMode === 'catalog') {
                setHubViewMode('dome');
                window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
              } else {
                transitionTo('/hub');
              }
            }}
            className="flex min-h-[40px] items-center gap-1.5 rounded-full px-2 py-1.5 font-mono text-[10px] tracking-[0.14em] text-[#F5F5F5] uppercase transition-colors hover:bg-white/12 sm:px-3 sm:text-[11px]"
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{
                backgroundColor: isDome ? 'var(--accent)' : 'rgba(245,245,245,0.4)',
              }}
            />
            <LayoutGrid className="h-3.5 w-3.5 opacity-85" />
            <span className="hidden sm:inline">DOME</span>
          </button>

          <span className="h-3.5 w-px bg-white/15" aria-hidden="true" />

          <button
            type="button"
            data-cursor="inspect"
            aria-label="Search Archive"
            onClick={() => {
              playTick();
              toggleOverlay('search');
            }}
            className="flex min-h-[40px] items-center gap-1.5 rounded-full px-2 py-1.5 font-mono text-[10px] tracking-[0.14em] text-[#F5F5F5] uppercase transition-colors hover:bg-white/12 sm:px-3 sm:text-[11px]"
          >
            <Search className="h-3.5 w-3.5 opacity-85" />
            <span className="hidden sm:inline">⌘K</span>
            <span className="hidden sm:inline">SEARCH</span>
          </button>

          <span className="h-3.5 w-px bg-white/15" aria-hidden="true" />

          <button
            type="button"
            data-cursor="bag"
            onClick={() => {
              playTick();
              toggleOverlay('bag');
            }}
            className="flex min-h-[40px] items-center gap-1.5 rounded-full px-2 py-1.5 font-mono text-[10px] tracking-[0.14em] text-[#F5F5F5] uppercase transition-colors hover:bg-white/12 sm:px-3 sm:text-[11px]"
          >
            <ShoppingBag className="h-3.5 w-3.5 opacity-85" />
            <span>BAG · {totalCount}</span>
          </button>

          <span className="h-3.5 w-px bg-white/15" aria-hidden="true" />

          <button
            type="button"
            data-cursor="inspect"
            onClick={() => {
              playTick();
              toggleOverlay('pass');
            }}
            className="flex min-h-[40px] items-center gap-1.5 rounded-full px-2 py-1.5 font-mono text-[10px] tracking-[0.14em] text-[#F5F5F5] uppercase transition-colors hover:bg-white/12 sm:px-3 sm:text-[11px]"
          >
            {isAuthenticated && user ? (
              <>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                <span className="max-w-[78px] truncate">
                  {user.name.trim().split(/\s+/)[0]?.toUpperCase() || 'MEMBER'}
                </span>
              </>
            ) : (
              <>
                <IdCard className="h-3.5 w-3.5 opacity-85" />
                <span>SIGN IN</span>
              </>
            )}
          </button>

          <span className="h-3.5 w-px bg-white/15" aria-hidden="true" />

          <button
            type="button"
            data-cursor="inspect"
            onClick={toggleAudio}
            aria-label={isAudioEnabled ? 'Mute broadcast audio' : 'Enable broadcast audio'}
            title={`Broadcast Audio: ${isAudioEnabled ? 'ON' : 'OFF'}`}
            className="flex min-h-[40px] items-center justify-center rounded-full px-2 py-1.5 text-[#F5F5F5]/80 transition-colors hover:bg-white/12 hover:text-white"
          >
            {isAudioEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5 opacity-60" />}
          </button>
        </div>
      </nav>

      {/* Live PostgreSQL Cross-Archive Spotlight Search Modal */}
      <SpotlightSearch />

      {/* Monochrome Thermal-Receipt Cart Drawer (Live Preview) */}
      {activeOverlay === 'bag' && (
        <div
          data-theme="noir"
          role="dialog"
          aria-modal="true"
          aria-label="Archive Bag Receipt"
          className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-xs"
          onClick={() => setActiveOverlay('none')}
        >
          <aside
            className="flex h-full w-full max-w-md flex-col justify-between border-l border-white/20 bg-[#070707] p-6 text-[#F2F2F2]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="flex items-center justify-between border-b border-dashed border-white/25 pb-4">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.25em] text-white/50">
                    {isAuthenticated
                      ? 'ARCHIVE RECEIPT // SYNCED TO PASS'
                      : 'ARCHIVE RECEIPT // GUEST SESSION'}
                  </p>
                  <h2 className="mt-1 font-mono text-base font-bold tracking-[0.15em] uppercase">
                    THERMAL RECEIPT #{String(totalCount).padStart(4, '0')}
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Close bag drawer"
                  onClick={() => setActiveOverlay('none')}
                  className="border border-white/25 p-1.5 text-white/80 hover:border-white hover:bg-white hover:text-[#070707]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 flex-1 overflow-y-auto pr-1 font-mono">
                {items.length === 0 ? (
                  <div className="border border-dashed border-white/20 bg-[#121212] p-5">
                    <div className="flex justify-between text-[11px] tracking-[0.18em] text-white/60">
                      <span>LINE ITEMS</span>
                      <span>00</span>
                    </div>
                    <div className="my-4 border-t border-dashed border-white/15" />
                    <p className="text-xs leading-relaxed tracking-wider text-white/80">
                      YOUR ARCHIVE BAG IS CURRENTLY EMPTY.
                    </p>
                    <p className="mt-3 text-[11px] leading-relaxed tracking-wider text-white/45">
                      Use [ + BAG ] on any Dome tile, Catalog item, or Channel showcase to stage
                      pieces in your receipt preview.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-[10px] tracking-[0.18em] text-white/55">
                      <span>STAGED ITEMS ({totalCount})</span>
                      <button
                        type="button"
                        onClick={clearCart}
                        className="inline-flex items-center gap-1 text-white/60 hover:text-white"
                      >
                        <Trash2 className="h-3 w-3" />
                        CLEAR
                      </button>
                    </div>

                    <div className="divide-y divide-dashed divide-white/20 border border-dashed border-white/25 bg-[#121212] px-4">
                      {items.map((line) => {
                        const isDepleted = line.maxStock === 0;
                        const exceedsStock = line.maxStock > 0 && line.quantity > line.maxStock;
                        const flagged = isDepleted || exceedsStock;

                        return (
                          <div key={line.key} className="py-3.5">
                            <div className="flex gap-3">
                              <div
                                onClick={() => {
                                  playTick();
                                  setActiveOverlay('none');
                                  transitionTo(`/product/${line.slug}`);
                                }}
                                className="h-14 w-12 shrink-0 cursor-pointer overflow-hidden border border-white/15"
                              >
                                <ArchiveImage
                                  src={line.imageUrl}
                                  alt={line.title}
                                  code={line.sku}
                                  channelId={`CH ${line.channelId}`}
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-start justify-between gap-2">
                                  <span className="text-[10px] tracking-[0.14em] text-white/55">
                                    {line.sku}
                                  </span>
                                  <button
                                    type="button"
                                    aria-label={`Remove ${line.title}`}
                                    onClick={() => removeItem(line.key)}
                                    className="text-white/45 hover:text-white"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                                <button
                                  type="button"
                                  data-cursor="inspect"
                                  onClick={() => {
                                    playTick();
                                    setActiveOverlay('none');
                                    transitionTo(`/product/${line.slug}`);
                                  }}
                                  className="mt-0.5 block w-full truncate text-left font-sans text-xs font-medium text-white hover:underline"
                                >
                                  {line.title}
                                </button>
                                <p className="mt-0.5 font-mono text-[10px] tracking-[0.12em] text-white/50 uppercase">
                                  VARIANT: {line.variant}
                                </p>
                                <div className="mt-2 flex items-center justify-between text-[11px]">
                                  <div className="inline-flex items-center border border-white/25">
                                    <button
                                      type="button"
                                      onClick={() => updateQuantity(line.key, -1)}
                                      className="px-2 py-0.5 hover:bg-white hover:text-[#070707]"
                                    >
                                      -
                                    </button>
                                    <span className="px-2 tabular-nums">{line.quantity}</span>
                                    <button
                                      type="button"
                                      disabled={line.quantity >= line.maxStock}
                                      onClick={() => updateQuantity(line.key, 1)}
                                      className="px-2 py-0.5 hover:bg-white hover:text-[#070707] disabled:opacity-30"
                                    >
                                      +
                                    </button>
                                  </div>
                                  <span className="font-bold text-white">
                                    {formatINR(line.pricePaise * line.quantity)}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {flagged && (
                              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border border-red-400/50 bg-red-950/35 px-2.5 py-1.5 text-[10px] tracking-[0.14em] text-red-200 uppercase">
                                <span>
                                  {isDepleted
                                    ? 'ARCHIVE DEPLETED'
                                    : `ONLY ${line.maxStock} LEFT`}
                                </span>
                                <div className="flex gap-2">
                                  {exceedsStock && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateQuantity(line.key, line.maxStock - line.quantity)
                                      }
                                      className="border border-red-300/60 px-2 py-0.5 font-bold hover:bg-white hover:text-[#070707]"
                                    >
                                      [ ADJUST TO {line.maxStock} ]
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => removeItem(line.key)}
                                    className="border border-red-300/60 px-2 py-0.5 font-bold hover:bg-white hover:text-[#070707]"
                                  >
                                    [ REMOVE ]
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-4 border-t border-dashed border-white/25 pt-4 font-mono">
              <div className="flex justify-between text-xs tracking-[0.2em]">
                <span className="text-white/55">
                  {isSyncing ? 'SYNCING SUBTOTAL...' : 'ESTIMATED SUBTOTAL'}
                </span>
                <span className="font-bold">{subtotalFormatted}</span>
              </div>
              {!isAuthenticated && (
                <p className="mt-2 text-[10px] tracking-[0.12em] text-white/45">
                  GUEST SESSION // SIGN IN TO SYNC ACROSS DEVICES
                </p>
              )}
              {hasStockIssue && (
                <p className="mt-2 text-[10px] tracking-[0.12em] text-red-300 uppercase">
                  RESOLVE STOCK ALLOCATION BEFORE DISPATCH
                </p>
              )}
              {items.length > 0 ? (
                <button
                  type="button"
                  disabled={isSyncing || hasStockIssue}
                  onClick={() => {
                    playTick();
                    setActiveOverlay('none');
                    transitionTo('/checkout');
                  }}
                  className="mt-4 w-full border border-white bg-white px-4 py-3 text-xs font-bold tracking-[0.22em] text-[#070707] uppercase transition-colors hover:bg-transparent hover:text-white disabled:cursor-not-allowed disabled:opacity-45"
                >
                  [ PROCEED TO CHECKOUT ]
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    playTick();
                    setActiveOverlay('none');
                    transitionTo('/hub');
                  }}
                  className="mt-4 w-full border border-white bg-white px-4 py-3 text-xs font-bold tracking-[0.22em] text-[#070707] uppercase transition-colors hover:bg-transparent hover:text-white"
                >
                  RETURN TO FREQUENCY DOME
                </button>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Monochrome Broadcast Press Pass Auth Drawer Shell */}
      {activeOverlay === 'pass' && (
        <div
          data-theme="noir"
          role="dialog"
          aria-modal="true"
          aria-label="Broadcast Press Pass"
          className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-xs"
          onClick={() => setActiveOverlay('none')}
        >
          <aside
            className="flex h-full w-full max-w-md flex-col justify-between border-l border-white/20 bg-[#070707] p-6 text-[#F2F2F2]"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between border-b border-white/20 pb-4">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.25em] text-white/50">
                    CLEARANCE // TERMINAL
                  </p>
                  <h2 className="mt-1 font-mono text-base font-bold tracking-[0.15em] uppercase">
                    BROADCAST PRESS PASS
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Close press pass drawer"
                  onClick={() => setActiveOverlay('none')}
                  className="border border-white/25 p-1.5 text-white/80 hover:border-white hover:bg-white hover:text-[#070707]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-6">
                <PressPassPanel
                  onSuccess={() => setActiveOverlay('none')}
                  onCloseDrawer={() => setActiveOverlay('none')}
                />
              </div>

              <div className="mt-5 flex items-center justify-between border border-white/15 bg-[#121212] px-4 py-3 font-mono text-[10px] tracking-[0.18em]">
                <span className="text-white/70">BROADCAST AUDIO ENGINE</span>
                <button
                  type="button"
                  onClick={toggleAudio}
                  className="border border-white/30 px-2.5 py-1 text-white hover:bg-white hover:text-[#070707]"
                >
                  {isAudioEnabled ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>

            {!isAuthenticated && (
              <div className="border-t border-white/20 pt-4 font-mono">
                <button
                  type="button"
                  onClick={() => setActiveOverlay('none')}
                  className="w-full border border-white/40 px-4 py-3 text-xs font-medium tracking-[0.22em] text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-[#070707]"
                >
                  CONTINUE AS GUEST OBSERVER
                </button>
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  );
}
