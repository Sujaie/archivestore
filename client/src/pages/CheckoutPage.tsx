import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { ArrowLeft, Copy, Lock, ShieldCheck } from 'lucide-react';
import { formatINR } from '../data/channels';
import { useAuth } from '../context/AuthContext';
import { useCartPreview } from '../context/CartPreviewContext';
import { useBroadcast } from '../context/BroadcastContext';
import { useBroadcastAudio } from '../hooks/useBroadcastAudio';
import { fetchMyOrders, initiateCheckout, markOrderFailed, verifyOrderPayment } from '../lib/api';
import { loadRazorpay } from '../lib/loadRazorpay';
import { ArchiveImage } from '../components/ArchiveImage';
import type { ShippingAddress } from '../types/order';

const CHECKOUT_DRAFT_KEY = 'archivestore_checkout_draft_v1';

type CheckoutPhase = 'idle' | 'creating' | 'gateway' | 'verifying';

function normalizePhoneInput(raw: string): string {
  const digits = raw.replace(/[\s()-]/g, '');
  if (digits.startsWith('+91') && digits.length === 13) return digits.slice(3);
  if (digits.startsWith('91') && digits.length === 12) return digits.slice(2);
  if (digits.startsWith('0') && digits.length === 11) return digits.slice(1);
  return digits;
}

function extractApiError(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { error?: string; message?: string } | undefined;
    return data?.error || data?.message || fallback;
  }
  return fallback;
}

export function CheckoutPage() {
  const { user } = useAuth();
  const { items, totalCount, subtotalPaise, subtotalFormatted, isSyncing, refreshCart } =
    useCartPreview();
  const { transitionTo } = useBroadcast();
  const { playTick } = useBroadcastAudio();

  const [fullName, setFullName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState('');
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('India');

  const [formError, setFormError] = useState<string | null>(null);
  const [phase, setPhase] = useState<CheckoutPhase>('idle');
  const settledRef = useRef(false);
  const hydratedDraftRef = useRef(false);

  // Smart Address Auto-Fill: draft in localStorage -> fallback to most recent order
  useEffect(() => {
    if (hydratedDraftRef.current) return;
    hydratedDraftRef.current = true;

    try {
      const raw = window.localStorage.getItem(CHECKOUT_DRAFT_KEY);
      if (raw) {
        const draft = JSON.parse(raw) as Partial<ShippingAddress>;
        if (draft.fullName) setFullName(draft.fullName);
        if (draft.phone) setPhone(draft.phone);
        if (draft.line1) setLine1(draft.line1);
        if (draft.line2) setLine2(draft.line2);
        if (draft.city) setCity(draft.city);
        if (draft.state) setStateName(draft.state);
        if (draft.postalCode) setPostalCode(draft.postalCode);
        if (draft.country) setCountry(draft.country);
        return;
      }
    } catch {
      // Ignore invalid localStorage draft
    }

    fetchMyOrders()
      .then((orders) => {
        const latest = orders[0]?.shippingAddress;
        if (!latest) return;
        setFullName((prev) => prev || latest.fullName || '');
        setPhone((prev) => prev || latest.phone || '');
        setLine1((prev) => prev || latest.line1 || '');
        setLine2((prev) => prev || latest.line2 || '');
        setCity((prev) => prev || latest.city || '');
        setStateName((prev) => prev || latest.state || '');
        setPostalCode((prev) => prev || latest.postalCode || '');
        setCountry((prev) => prev || latest.country || 'India');
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (user?.name && !fullName) {
      setFullName(user.name);
    }
  }, [user?.name, fullName]);

  useEffect(() => {
    if (!hydratedDraftRef.current) return;
    try {
      window.localStorage.setItem(
        CHECKOUT_DRAFT_KEY,
        JSON.stringify({
          fullName,
          phone,
          line1,
          line2,
          city,
          state: stateName,
          postalCode,
          country,
        }),
      );
    } catch {
      // Ignore storage errors
    }
  }, [city, country, fullName, line1, line2, phone, postalCode, stateName]);

  const validateAddress = (): ShippingAddress | null => {
    const cleanName = fullName.trim();
    const cleanPhone = normalizePhoneInput(phone.trim());
    const cleanLine1 = line1.trim();
    const cleanLine2 = line2.trim();
    const cleanCity = city.trim();
    const cleanState = stateName.trim();
    const cleanPin = postalCode.trim();
    const cleanCountry = country.trim() || 'India';

    if (cleanName.length < 2) {
      setFormError('Full name must be at least 2 characters.');
      return null;
    }
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setFormError('Enter a valid 10-digit Indian mobile number.');
      return null;
    }
    if (cleanLine1.length < 4) {
      setFormError('Address line 1 must be at least 4 characters.');
      return null;
    }
    if (cleanCity.length < 2) {
      setFormError('City is required.');
      return null;
    }
    if (cleanState.length < 2) {
      setFormError('State is required.');
      return null;
    }
    if (!/^\d{6}$/.test(cleanPin)) {
      setFormError('Enter a valid 6-digit Indian PIN code.');
      return null;
    }

    return {
      fullName: cleanName,
      phone: cleanPhone,
      line1: cleanLine1,
      line2: cleanLine2 || undefined,
      city: cleanCity,
      state: cleanState,
      postalCode: cleanPin,
      country: cleanCountry,
    };
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phase !== 'idle' || items.length === 0) return;
    setFormError(null);

    const shippingAddress = validateAddress();
    if (!shippingAddress) return;

    setPhase('creating');
    settledRef.current = false;

    try {
      const init = await initiateCheckout(shippingAddress);
      const sdkLoaded = await loadRazorpay();

      if (!sdkLoaded || !window.Razorpay) {
        await markOrderFailed(init.order.id, {
          status: 'failed',
          reason: 'Razorpay Checkout script failed to load',
        }).catch(() => undefined);
        setFormError('Could not load Razorpay Checkout SDK. Please check your connection and retry.');
        setPhase('idle');
        return;
      }

      setPhase('gateway');

      const rzp = new window.Razorpay({
        key: init.razorpay.keyId,
        amount: init.razorpay.amount,
        currency: init.razorpay.currency,
        name: 'ARCHIVESTORE',
        description: `Archive Dispatch ${init.order.orderNumber}`,
        order_id: init.razorpay.orderId,
        prefill: {
          name: shippingAddress.fullName,
          email: user?.email,
          contact: `+91${shippingAddress.phone}`,
        },
        theme: {
          color: '#0B0B0B',
        },
        handler: async (response) => {
          settledRef.current = true;
          setPhase('verifying');
          try {
            const verifiedOrder = await verifyOrderPayment({
              orderId: init.order.id,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            await refreshCart();
            try {
              window.localStorage.removeItem(CHECKOUT_DRAFT_KEY);
            } catch {
              // Ignore
            }
            playTick();
            toast(`PAYMENT VERIFIED // ${verifiedOrder.orderNumber}`, {
              description: `Dispatched ${formatINR(verifiedOrder.totalPaise)}`,
            });
            transitionTo(`/orders/${verifiedOrder.orderNumber}?confirmed=true`, {
              replace: true,
            });
          } catch (err) {
            const msg = extractApiError(err, 'Payment signature verification failed.');
            setFormError(msg);
            toast.error('VERIFICATION FAILED', { description: msg });
            setPhase('idle');
          }
        },
        modal: {
          ondismiss: async () => {
            if (settledRef.current) return;
            settledRef.current = true;
            await markOrderFailed(init.order.id, {
              status: 'cancelled',
              reason: 'Checkout modal dismissed',
            }).catch(() => undefined);
            toast('CHECKOUT CANCELLED — BAG PRESERVED', {
              description: 'Your staged artifacts remain safely in your bag.',
            });
            setPhase('idle');
          },
        },
      });

      rzp.on('payment.failed', async (err) => {
        if (settledRef.current) return;
        settledRef.current = true;
        const reason = err.error?.description || 'Payment failed at gateway';
        await markOrderFailed(init.order.id, {
          status: 'failed',
          reason,
        }).catch(() => undefined);
        setFormError(reason);
        toast.error('PAYMENT FAILED — YOUR BAG IS SAFE', { description: reason });
        setPhase('idle');
      });

      rzp.open();
    } catch (err) {
      const msg = extractApiError(err, 'Unable to initialize checkout dispatch.');
      setFormError(msg);
      toast.error('CHECKOUT ERROR', { description: msg });
      setPhase('idle');
    }
  };

  const buttonLabel =
    phase === 'creating'
      ? 'CREATING DISPATCH...'
      : phase === 'gateway'
        ? 'AWAITING GATEWAY...'
        : phase === 'verifying'
          ? 'VERIFYING SIGNATURE...'
          : `[ PAY ${formatINR(subtotalPaise)} VIA RAZORPAY TEST ]`;

  return (
    <main
      data-theme="noir"
      className="min-h-screen w-full bg-[#070707] px-5 pt-10 pb-40 text-[#F5F4EF] sm:px-10"
    >
      <div className="mx-auto max-w-6xl">
        {/* In-page Editorial Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4 font-mono text-[10px] tracking-[0.22em] text-white/60 uppercase">
          <button
            type="button"
            data-cursor="tune"
            onClick={() => {
              playTick();
              transitionTo('/hub?view=catalog');
            }}
            className="inline-flex items-center gap-2 text-white/80 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            RETURN TO ARCHIVE CATALOG
          </button>
          <span>
            SETTLEMENT // PASS ARC-{String(user?.id ?? 0).padStart(4, '0')}
          </span>
        </div>

        <div className="mt-8 border-b border-white/15 pb-5">
          <p className="font-mono text-[10px] tracking-[0.26em] text-white/50 uppercase">
            BROADCAST DISPATCH // CHECKOUT
          </p>
          <h1
            className="mt-2 text-3xl font-bold tracking-tight uppercase sm:text-5xl"
            style={{ fontFamily: 'var(--font-grotesk)' }}
          >
            DISPATCH &amp; SETTLEMENT
          </h1>
        </div>

        {items.length === 0 ? (
          <div className="mt-10 border border-dashed border-white/25 bg-[#121212] px-6 py-16 text-center font-mono">
            <p className="text-xs tracking-[0.22em] text-white uppercase">
              YOUR ARCHIVE BAG IS CURRENTLY EMPTY
            </p>
            <p className="mt-2 text-[11px] text-white/55">
              Stage one or more archival objects before initiating checkout dispatch.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  playTick();
                  transitionTo('/hub');
                }}
                className="border border-white bg-white px-5 py-2.5 text-xs font-bold tracking-[0.2em] text-[#070707] uppercase transition-colors hover:bg-transparent hover:text-white"
              >
                [ RETURN TO DOME ]
              </button>
              <button
                type="button"
                onClick={() => {
                  playTick();
                  transitionTo('/hub?view=catalog');
                }}
                className="border border-white/30 px-5 py-2.5 text-xs font-bold tracking-[0.2em] text-white uppercase transition-colors hover:border-white"
              >
                [ BROWSE CATALOG ]
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleCheckoutSubmit}
            noValidate
            className="mt-8 grid items-start gap-8 lg:grid-cols-12"
          >
            {/* Left Column — Shipping Dispatch Form */}
            <section className="space-y-6 border border-white/15 bg-[#0D0D0D] p-6 font-mono sm:p-8 lg:col-span-7">
              <div className="flex items-center justify-between border-b border-white/15 pb-4">
                <div>
                  <p className="text-[10px] tracking-[0.22em] text-white/50 uppercase">
                    DESTINATION COORDINATES
                  </p>
                  <h2 className="mt-1 text-base font-bold tracking-[0.14em] uppercase">
                    SHIPPING DISPATCH FORM
                  </h2>
                </div>
                <span className="border border-white/25 px-2 py-0.5 text-[10px] tracking-[0.16em] text-white/75 uppercase">
                  {user?.email}
                </span>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="border border-red-400/60 bg-red-950/40 px-4 py-3 text-xs tracking-wide text-red-200"
                >
                  ERR // {formError}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="ship-fullName"
                    className="block text-[10px] tracking-[0.2em] text-white/60 uppercase"
                  >
                    RECIPIENT FULL NAME *
                  </label>
                  <input
                    id="ship-fullName"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Aarav Mehta"
                    className="mt-1.5 w-full border border-white/25 bg-[#121212] px-3.5 py-2.5 text-xs text-white placeholder:text-white/30 focus:border-white focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="ship-phone"
                    className="block text-[10px] tracking-[0.2em] text-white/60 uppercase"
                  >
                    MOBILE NUMBER (+91 10-DIGIT) *
                  </label>
                  <input
                    id="ship-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                    className="mt-1.5 w-full border border-white/25 bg-[#121212] px-3.5 py-2.5 text-xs text-white placeholder:text-white/30 focus:border-white focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="ship-line1"
                    className="block text-[10px] tracking-[0.2em] text-white/60 uppercase"
                  >
                    ADDRESS LINE 1 *
                  </label>
                  <input
                    id="ship-line1"
                    type="text"
                    required
                    value={line1}
                    onChange={(e) => setLine1(e.target.value)}
                    placeholder="42 Kala Ghoda Fort, Suite 3B"
                    className="mt-1.5 w-full border border-white/25 bg-[#121212] px-3.5 py-2.5 text-xs text-white placeholder:text-white/30 focus:border-white focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="ship-line2"
                    className="block text-[10px] tracking-[0.2em] text-white/60 uppercase"
                  >
                    ADDRESS LINE 2 (OPTIONAL)
                  </label>
                  <input
                    id="ship-line2"
                    type="text"
                    value={line2}
                    onChange={(e) => setLine2(e.target.value)}
                    placeholder="Landmark / Floor / Studio"
                    className="mt-1.5 w-full border border-white/25 bg-[#121212] px-3.5 py-2.5 text-xs text-white placeholder:text-white/30 focus:border-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ship-city"
                    className="block text-[10px] tracking-[0.2em] text-white/60 uppercase"
                  >
                    CITY *
                  </label>
                  <input
                    id="ship-city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Mumbai"
                    className="mt-1.5 w-full border border-white/25 bg-[#121212] px-3.5 py-2.5 text-xs text-white placeholder:text-white/30 focus:border-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ship-state"
                    className="block text-[10px] tracking-[0.2em] text-white/60 uppercase"
                  >
                    STATE *
                  </label>
                  <input
                    id="ship-state"
                    type="text"
                    required
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    placeholder="Maharashtra"
                    className="mt-1.5 w-full border border-white/25 bg-[#121212] px-3.5 py-2.5 text-xs text-white placeholder:text-white/30 focus:border-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ship-postalCode"
                    className="block text-[10px] tracking-[0.2em] text-white/60 uppercase"
                  >
                    PIN CODE (6-DIGIT) *
                  </label>
                  <input
                    id="ship-postalCode"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="400001"
                    className="mt-1.5 w-full border border-white/25 bg-[#121212] px-3.5 py-2.5 text-xs text-white placeholder:text-white/30 focus:border-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ship-country"
                    className="block text-[10px] tracking-[0.2em] text-white/60 uppercase"
                  >
                    COUNTRY
                  </label>
                  <input
                    id="ship-country"
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="mt-1.5 w-full border border-white/25 bg-[#121212] px-3.5 py-2.5 text-xs text-white focus:border-white focus:outline-none"
                  />
                </div>
              </div>
            </section>

            {/* Right Column — Thermal Dispatch Invoice Summary */}
            <aside className="border border-white/25 bg-[#F5F4EF] p-6 font-mono text-[#0B0B0B] shadow-2xl lg:col-span-5">
              <div className="flex items-center justify-between border-b border-dashed border-[#0B0B0B]/25 pb-4">
                <div>
                  <p className="text-[10px] tracking-[0.22em] text-[#0B0B0B]/55 uppercase">
                    THERMAL DISPATCH INVOICE
                  </p>
                  <h2 className="mt-1 text-base font-bold tracking-[0.14em] uppercase">
                    MANIFEST // {totalCount} {totalCount === 1 ? 'UNIT' : 'UNITS'}
                  </h2>
                </div>
                <ShieldCheck className="h-5 w-5 text-[#0B0B0B]" />
              </div>

              <div className="divide-y divide-dashed divide-[#0B0B0B]/20 py-2">
                {items.map((line) => (
                  <div key={line.key} className="flex items-start gap-3 py-3.5">
                    <div className="h-14 w-12 shrink-0 overflow-hidden border border-[#0B0B0B]/20">
                      <ArchiveImage
                        src={line.imageUrl}
                        alt={line.title}
                        code={line.sku}
                        channelId={`CH ${line.channelId}`}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[9px] tracking-[0.16em] text-[#0B0B0B]/55">{line.sku}</p>
                      <p className="truncate text-xs font-bold">{line.title}</p>
                      <p className="mt-0.5 text-[10px] text-[#0B0B0B]/65">
                        {line.variant} · {line.quantity} × {formatINR(line.pricePaise)}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs font-bold tabular-nums">
                      {formatINR(line.pricePaise * line.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 border-t border-dashed border-[#0B0B0B]/30 pt-4 text-xs">
                <div className="flex justify-between text-[#0B0B0B]/70">
                  <span>SUBTOTAL</span>
                  <span className="tabular-nums">{subtotalFormatted}</span>
                </div>
                <div className="flex justify-between text-[#0B0B0B]/70">
                  <span>EXPRESS DISPATCH</span>
                  <span className="font-bold">COMPLIMENTARY (₹0)</span>
                </div>
                <div className="flex justify-between border-t border-[#0B0B0B]/25 pt-3 text-sm font-bold tracking-[0.12em]">
                  <span>TOTAL DUE (INR)</span>
                  <span className="tabular-nums">{subtotalFormatted}</span>
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2 border border-[#0B0B0B]/20 bg-[#EBEAE4] px-3 py-2 text-[9px] tracking-[0.14em] text-[#0B0B0B]/75 uppercase">
                <Lock className="h-3.5 w-3.5 shrink-0" />
                <span>RAZORPAY TEST MODE · SERVER-VERIFIED AMOUNT · NO CARD DATA STORED</span>
              </div>

              <button
                type="submit"
                disabled={phase !== 'idle' || isSyncing}
                className="mt-5 w-full border border-[#0B0B0B] bg-[#0B0B0B] px-4 py-3.5 text-xs font-bold tracking-[0.2em] text-[#F5F4EF] uppercase transition-colors hover:bg-transparent hover:text-[#0B0B0B] disabled:opacity-50"
              >
                {buttonLabel}
              </button>

              {/* Compact Razorpay Test Sandbox Helper */}
              <div className="mt-4 border border-dashed border-[#0B0B0B]/25 bg-[#EBEAE4] p-3 text-[10px]">
                <p className="font-bold tracking-[0.18em] text-[#0B0B0B] uppercase">
                  TEST SANDBOX CREDENTIALS
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText('success@razorpay').catch(() => {});
                      toast('COPIED TEST UPI // success@razorpay');
                    }}
                    className="inline-flex items-center gap-1.5 border border-[#0B0B0B]/30 bg-[#F5F4EF] px-2.5 py-1 font-bold text-[#0B0B0B] hover:bg-[#0B0B0B] hover:text-[#F5F4EF]"
                  >
                    <Copy className="h-3 w-3" />
                    <span>SUCCESS: success@razorpay</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText('failure@razorpay').catch(() => {});
                      toast('COPIED TEST UPI // failure@razorpay');
                    }}
                    className="inline-flex items-center gap-1.5 border border-[#0B0B0B]/30 bg-[#F5F4EF] px-2.5 py-1 font-bold text-[#0B0B0B] hover:bg-[#0B0B0B] hover:text-[#F5F4EF]"
                  >
                    <Copy className="h-3 w-3" />
                    <span>FAILURE: failure@razorpay</span>
                  </button>
                </div>
              </div>
            </aside>
          </form>
        )}
      </div>
    </main>
  );
}
