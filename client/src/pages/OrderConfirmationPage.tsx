import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import gsap from 'gsap';
import { ArrowLeft, Copy, Printer } from 'lucide-react';
import { toast } from 'sonner';
import { formatINR } from '../data/channels';
import { fetchOrderByNumber } from '../lib/api';
import type { Order } from '../types/order';
import { useBroadcast } from '../context/BroadcastContext';
import { useBroadcastAudio } from '../hooks/useBroadcastAudio';
import { ArchiveImage } from '../components/ArchiveImage';
import { SkuBarcode } from '../components/SkuBarcode';

function formatTimestamp(iso: string | null): string {
  if (!iso) return 'PENDING';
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

export function OrderConfirmationPage() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const { transitionTo } = useBroadcast();
  const { playTick } = useBroadcastAudio();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const stampRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!orderNumber) {
      setError('Invalid order reference');
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetchOrderByNumber(orderNumber, controller.signal)
      .then((data) => setOrder(data))
      .catch(() => {
        if (!controller.signal.aborted) {
          setError('Order invoice could not be located.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [orderNumber]);

  useEffect(() => {
    if (!order || !stampRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        stampRef.current,
        { scale: 1.55, opacity: 0, rotate: -14 },
        { scale: 1, opacity: 1, rotate: -6, duration: 0.45, ease: 'power3.out' },
      );
    }, stampRef);
    return () => ctx.revert();
  }, [order]);

  const isPaid = order?.status === 'paid' && order?.paymentStatus === 'verified';
  const stampLabel = isPaid
    ? 'VERIFIED // PAID'
    : order?.status === 'cancelled'
      ? 'CANCELLED'
      : order?.status === 'failed'
        ? 'FAILED'
        : 'PENDING';

  return (
    <main
      data-theme="noir"
      className="min-h-screen w-full bg-[#070707] px-5 pt-10 pb-40 text-[#F5F4EF] sm:px-10 print:bg-white print:p-0 print:text-black"
    >
      <style>{`
        @media print {
          nav[aria-label="ArchiveStore Command Dock"] { display: none !important; }
        }
      `}</style>

      <div className="mx-auto max-w-3xl">
        {/* Top Editorial Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4 font-mono text-[10px] tracking-[0.22em] text-white/60 uppercase print:hidden">
          <button
            type="button"
            data-cursor="tune"
            onClick={() => {
              playTick();
              transitionTo('/orders');
            }}
            className="inline-flex items-center gap-2 text-white/80 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            ORDER ARCHIVE
          </button>
          <span>INVOICE // {orderNumber}</span>
        </div>

        {loading ? (
          <div className="mt-10 border border-white/20 bg-[#121212] px-6 py-16 text-center font-mono text-xs tracking-[0.2em] uppercase">
            RETRIEVING ARCHIVAL INVOICE...
          </div>
        ) : error || !order ? (
          <div className="mt-10 border border-dashed border-white/25 bg-[#121212] px-6 py-16 text-center font-mono">
            <p className="text-xs tracking-[0.2em] text-red-300 uppercase">
              {error || 'ORDER NOT FOUND'}
            </p>
            <button
              type="button"
              onClick={() => {
                playTick();
                transitionTo('/orders');
              }}
              className="mt-6 border border-white bg-white px-5 py-2.5 text-xs font-bold tracking-[0.2em] text-[#070707] uppercase"
            >
              RETURN TO ORDER ARCHIVE
            </button>
          </div>
        ) : (
          <>
            {/* Stamped Archival Thermal Invoice */}
            <article className="relative mt-8 border border-white/25 bg-[#F5F4EF] p-6 font-mono text-[#0B0B0B] shadow-2xl sm:p-10 print:mt-0 print:border-black print:shadow-none">
              {/* Animated Ink Stamp */}
              <div
                ref={stampRef}
                className={`pointer-events-none absolute top-6 right-6 border-2 px-3 py-1.5 text-xs font-bold tracking-[0.22em] uppercase sm:top-8 sm:right-8 ${
                  isPaid
                    ? 'border-emerald-800 text-emerald-900'
                    : 'border-red-800 text-red-900'
                }`}
              >
                {stampLabel}
              </div>

              <header className="border-b border-dashed border-[#0B0B0B]/30 pb-6 pr-36">
                <p className="text-[10px] tracking-[0.26em] text-[#0B0B0B]/55 uppercase">
                  ARCHIVESTORE // OFFICIAL DISPATCH RECEIPT
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <h1 className="text-2xl font-bold tracking-tight uppercase sm:text-3xl">
                    {order.orderNumber}
                  </h1>
                  <button
                    type="button"
                    onClick={() => {
                      playTick();
                      navigator.clipboard?.writeText(order.orderNumber).catch(() => {});
                      toast('ORDER ID COPIED', { description: order.orderNumber });
                    }}
                    className="inline-flex items-center gap-1 border border-[#0B0B0B]/30 px-2.5 py-1 text-[10px] font-bold tracking-[0.16em] uppercase hover:bg-[#0B0B0B] hover:text-[#F5F4EF] print:hidden"
                  >
                    <Copy className="h-3 w-3" />
                    <span>[ COPY ORDER ID ]</span>
                  </button>
                </div>
                <p className="mt-1 text-[11px] text-[#0B0B0B]/70">
                  ISSUED: {formatTimestamp(order.paidAt ?? order.createdAt)}
                </p>
              </header>

              {/* Metadata Grid */}
              <div className="grid gap-6 border-b border-dashed border-[#0B0B0B]/30 py-6 text-xs sm:grid-cols-2">
                <div>
                  <p className="text-[10px] tracking-[0.2em] text-[#0B0B0B]/55 uppercase">
                    SHIPPING DESTINATION
                  </p>
                  <p className="mt-1.5 font-bold uppercase">{order.shippingAddress.fullName}</p>
                  <p className="mt-0.5 text-[11px] text-[#0B0B0B]/80">
                    {order.shippingAddress.line1}
                    {order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ''}
                  </p>
                  <p className="text-[11px] text-[#0B0B0B]/80">
                    {order.shippingAddress.city}, {order.shippingAddress.state} —{' '}
                    {order.shippingAddress.postalCode}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#0B0B0B]/70">
                    +91 {order.shippingAddress.phone} · {order.shippingAddress.country}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] tracking-[0.2em] text-[#0B0B0B]/55 uppercase">
                    PAYMENT TELEMETRY
                  </p>
                  <p className="mt-1.5 text-[11px]">
                    <span className="text-[#0B0B0B]/60">STATUS:</span>{' '}
                    <span className="font-bold uppercase">{order.paymentStatus}</span>
                  </p>
                  <p className="mt-1 text-[11px] break-all">
                    <span className="text-[#0B0B0B]/60">RZP ORDER:</span>{' '}
                    {order.razorpayOrderId || '—'}
                  </p>
                  <p className="mt-1 text-[11px] break-all">
                    <span className="text-[#0B0B0B]/60">RZP PAYMENT:</span>{' '}
                    {order.razorpayPaymentId || '—'}
                  </p>
                  {order.failureReason && (
                    <p className="mt-1 text-[11px] text-red-800">
                      NOTE: {order.failureReason}
                    </p>
                  )}
                </div>
              </div>

              {/* Itemized Snapshot Table */}
              <div className="divide-y divide-dashed divide-[#0B0B0B]/20 py-2">
                {order.items.map((item) => (
                  <div key={item.id} className="flex items-center gap-4 py-4">
                    <div className="h-14 w-12 shrink-0 overflow-hidden border border-[#0B0B0B]/20">
                      <ArchiveImage
                        src={item.imageUrl}
                        alt={item.title}
                        code={item.sku}
                        channelId={`CH ${item.channelId}`}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-[9px] tracking-[0.16em] text-[#0B0B0B]/60">
                        <span className="border border-[#0B0B0B]/25 px-1.5 py-0.5 font-bold">
                          CH {item.channelId}
                        </span>
                        <span>{item.sku}</span>
                      </div>
                      <p className="mt-1 text-xs font-bold">{item.title}</p>
                      <p className="mt-0.5 text-[10px] text-[#0B0B0B]/70">
                        {item.variant} · {item.quantity} × {formatINR(item.unitPricePaise)}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs font-bold tabular-nums">
                      {formatINR(item.lineTotalPaise)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="space-y-2 border-t border-dashed border-[#0B0B0B]/30 pt-4 text-xs">
                <div className="flex justify-between text-[#0B0B0B]/70">
                  <span>SUBTOTAL</span>
                  <span className="tabular-nums">{formatINR(order.subtotalPaise)}</span>
                </div>
                <div className="flex justify-between text-[#0B0B0B]/70">
                  <span>EXPRESS DISPATCH</span>
                  <span>{order.shippingPaise === 0 ? 'COMPLIMENTARY (₹0)' : formatINR(order.shippingPaise)}</span>
                </div>
                <div className="flex justify-between border-t border-[#0B0B0B]/30 pt-3 text-base font-bold tracking-[0.14em]">
                  <span>{isPaid ? 'TOTAL PAID' : 'ORDER TOTAL'}</span>
                  <span className="tabular-nums">{formatINR(order.totalPaise)}</span>
                </div>
              </div>

              {/* Procedural SVG Barcode */}
              <div className="mt-7 border-t border-dashed border-[#0B0B0B]/30 pt-5">
                <SkuBarcode sku={order.orderNumber} className="text-[#0B0B0B]" />
              </div>
            </article>

            {/* Action Footer */}
            <div className="mt-6 flex flex-wrap gap-3 font-mono print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 border border-white bg-white px-5 py-3 text-xs font-bold tracking-[0.18em] text-[#070707] uppercase transition-colors hover:bg-transparent hover:text-white"
              >
                <Printer className="h-3.5 w-3.5" />
                [ PRINT RECEIPT ]
              </button>
              <button
                type="button"
                onClick={() => {
                  playTick();
                  transitionTo('/orders');
                }}
                className="border border-white/30 px-5 py-3 text-xs font-bold tracking-[0.18em] text-white uppercase transition-colors hover:border-white"
              >
                [ ORDER ARCHIVE ]
              </button>
              <button
                type="button"
                onClick={() => {
                  playTick();
                  transitionTo('/hub');
                }}
                className="border border-white/30 px-5 py-3 text-xs font-bold tracking-[0.18em] text-white uppercase transition-colors hover:border-white"
              >
                [ RETURN TO DOME ]
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
