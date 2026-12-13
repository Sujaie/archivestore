import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, PackageOpen } from 'lucide-react';
import { toast } from 'sonner';
import { formatINR } from '../data/channels';
import { fetchMyOrders, markOrderFailed } from '../lib/api';
import type { Order } from '../types/order';
import { useAuth } from '../context/AuthContext';
import { useBroadcast } from '../context/BroadcastContext';
import { useBroadcastAudio } from '../hooks/useBroadcastAudio';
import { ArchiveImage } from '../components/ArchiveImage';

type FilterTab = 'ALL' | 'PAID' | 'UNPAID';

function formatOrderDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function OrdersPage() {
  const { user } = useAuth();
  const { transitionTo } = useBroadcast();
  const { playTick } = useBroadcastAudio();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterTab>('ALL');
  const [discardingId, setDiscardingId] = useState<number | null>(null);

  const loadOrders = useCallback((signal?: AbortSignal) => {
    setLoading(true);
    setError(null);

    fetchMyOrders(signal)
      .then((list) => setOrders(list))
      .catch(() => {
        if (!signal?.aborted) {
          setError('Unable to retrieve order transmissions.');
        }
      })
      .finally(() => {
        if (!signal?.aborted) {
          setLoading(false);
        }
      });
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadOrders(controller.signal);
    return () => controller.abort();
  }, [loadOrders]);

  const handleDiscardPending = async (order: Order) => {
    setDiscardingId(order.id);
    try {
      await markOrderFailed(order.id, {
        status: 'cancelled',
        reason: 'Discarded from Order Archive',
      });
      playTick();
      toast(`DISPATCH DISCARDED // ${order.orderNumber}`);
      loadOrders();
    } catch {
      toast.error('UNABLE TO DISCARD ORDER');
    } finally {
      setDiscardingId(null);
    }
  };

  const counts = useMemo(() => {
    const paid = orders.filter((o) => o.status === 'paid').length;
    const unpaid = orders.length - paid;
    return { total: orders.length, paid, unpaid };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    if (filter === 'PAID') return orders.filter((o) => o.status === 'paid');
    if (filter === 'UNPAID') return orders.filter((o) => o.status !== 'paid');
    return orders;
  }, [filter, orders]);

  return (
    <main
      data-theme="noir"
      className="min-h-screen w-full bg-[#070707] px-5 pt-10 pb-40 text-[#F5F4EF] sm:px-10"
    >
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4 font-mono text-[10px] tracking-[0.22em] text-white/60 uppercase">
          <button
            type="button"
            data-cursor="tune"
            onClick={() => {
              playTick();
              transitionTo('/hub');
            }}
            className="inline-flex items-center gap-2 text-white/80 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            RETURN TO FREQUENCY DOME
          </button>
          <span>ARCHIVE // TRANSMISSIONS</span>
        </div>

        {/* Pass Credential & Summary Header */}
        <div className="mt-8 border border-white/25 bg-[#F5F4EF] p-5 font-mono text-[#0B0B0B]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-[10px] tracking-[0.2em] text-[#0B0B0B]/60 uppercase">
                PASS // ARC-{String(user?.id ?? 0).padStart(4, '0')}
              </p>
              <h1 className="mt-1 text-xl font-bold uppercase">{user?.name} — ORDER ARCHIVE</h1>
              <p className="mt-0.5 text-[11px] text-[#0B0B0B]/70">{user?.email}</p>
            </div>
            <div className="flex flex-wrap gap-3 text-[10px] tracking-[0.16em] uppercase">
              <div className="border border-[#0B0B0B]/20 px-3 py-1.5">
                <span className="block text-[#0B0B0B]/55">TOTAL</span>
                <span className="font-bold">{counts.total}</span>
              </div>
              <div className="border border-[#0B0B0B]/20 px-3 py-1.5">
                <span className="block text-[#0B0B0B]/55">VERIFIED PAID</span>
                <span className="font-bold">{counts.paid}</span>
              </div>
              <div className="border border-[#0B0B0B]/20 px-3 py-1.5">
                <span className="block text-[#0B0B0B]/55">UNPAID / CANCELLED</span>
                <span className="font-bold">{counts.unpaid}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 font-mono text-[10px] tracking-[0.18em]">
          {(
            [
              { id: 'ALL', label: `ALL (${counts.total})` },
              { id: 'PAID', label: `PAID (${counts.paid})` },
              { id: 'UNPAID', label: `CANCELLED / FAILED (${counts.unpaid})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                playTick();
                setFilter(tab.id);
              }}
              className={`border px-3.5 py-2 font-bold uppercase transition-colors ${
                filter === tab.id
                  ? 'border-white bg-white text-[#070707]'
                  : 'border-white/20 text-white/65 hover:border-white/50 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="mt-6 border border-white/20 bg-[#121212] px-6 py-14 text-center font-mono text-xs tracking-[0.2em] uppercase">
            LOADING ORDER TRANSMISSIONS...
          </div>
        ) : error ? (
          <div className="mt-6 border border-red-400/50 bg-red-950/30 px-6 py-10 text-center font-mono text-xs text-red-200">
            {error}
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="mt-6 border border-dashed border-white/25 bg-[#121212] px-6 py-14 text-center font-mono">
            <PackageOpen className="mx-auto h-7 w-7 text-white/45" />
            <p className="mt-4 text-xs tracking-[0.2em] text-white uppercase">
              {orders.length === 0
                ? 'NO VERIFIED TRANSMISSIONS YET'
                : 'NO ORDERS MATCH THIS FILTER'}
            </p>
            <button
              type="button"
              onClick={() => {
                playTick();
                transitionTo('/hub');
              }}
              className="mt-6 border border-white bg-white px-5 py-2.5 text-xs font-bold tracking-[0.2em] text-[#070707] uppercase transition-colors hover:bg-transparent hover:text-white"
            >
              [ EXPLORE 3D DOME ]
            </button>
          </div>
        ) : (
          <div className="mt-6 space-y-4 font-mono">
            {filteredOrders.map((order) => {
              const isPaid = order.status === 'paid';
              return (
                <article
                  key={order.id}
                  className="border border-white/20 bg-[#121212] p-5 transition-colors hover:border-white/45"
                >
                  {/* Top Row */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-white/15 pb-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-sm font-bold tracking-[0.12em] text-white">
                        {order.orderNumber}
                      </span>
                      <span
                        className={`border px-2 py-0.5 text-[9px] font-bold tracking-[0.18em] uppercase ${
                          isPaid
                            ? 'border-emerald-400/50 bg-emerald-950/50 text-emerald-300'
                            : 'border-red-400/40 bg-red-950/40 text-red-200'
                        }`}
                      >
                        {isPaid ? 'VERIFIED // PAID' : order.status.toUpperCase()}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs">
                      <span className="text-white/50">{formatOrderDate(order.createdAt)}</span>
                      <span className="text-sm font-bold tabular-nums text-white">
                        {formatINR(order.totalPaise)}
                      </span>
                    </div>
                  </div>

                  {/* Middle Row */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3 overflow-x-auto">
                      <div className="flex -space-x-2">
                        {order.items.slice(0, 4).map((item) => (
                          <div
                            key={item.id}
                            className="h-12 w-10 overflow-hidden border border-white/25 bg-[#070707]"
                          >
                            <ArchiveImage
                              src={item.imageUrl}
                              alt={item.title}
                              code={item.sku}
                              channelId={`CH ${item.channelId}`}
                            />
                          </div>
                        ))}
                      </div>
                      <div className="min-w-0 text-[11px]">
                        <p className="truncate font-bold text-white">
                          {order.items.map((i) => `${i.title} (${i.variant} × ${i.quantity})`).join(', ')}
                        </p>
                        {order.razorpayPaymentId && (
                          <p className="mt-0.5 text-[10px] text-white/50">
                            REF: {order.razorpayPaymentId}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Bottom Row */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3 text-[11px]">
                    <span className="text-white/55">
                      {order.shippingAddress.city}, {order.shippingAddress.state} —{' '}
                      {order.shippingAddress.postalCode}
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      {order.status === 'pending' && (
                        <button
                          type="button"
                          disabled={discardingId === order.id}
                          onClick={() => handleDiscardPending(order)}
                          className="border border-red-400/50 px-3 py-1.5 text-[10px] font-bold tracking-[0.18em] text-red-200 uppercase transition-colors hover:bg-red-950/60 disabled:opacity-50"
                        >
                          {discardingId === order.id ? 'DISCARDING...' : '[ DISCARD ]'}
                        </button>
                      )}
                      <button
                        type="button"
                        data-cursor="inspect"
                        onClick={() => {
                          playTick();
                          transitionTo(`/orders/${order.orderNumber}`);
                        }}
                        className="inline-flex items-center gap-1.5 border border-white/30 px-3 py-1.5 text-[10px] font-bold tracking-[0.18em] text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-[#070707]"
                      >
                        <span>[ INSPECT INVOICE</span>
                        <ArrowRight className="h-3 w-3" />
                        <span>]</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
