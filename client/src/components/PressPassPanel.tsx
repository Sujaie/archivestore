import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { ArrowRight, Heart, LogOut, Package, ShieldCheck, ShoppingBag, Trash2 } from 'lucide-react';
import { formatINR } from '../data/channels';
import { useAuth } from '../context/AuthContext';
import { useCartPreview } from '../context/CartPreviewContext';
import { useSavedVault } from '../context/SavedContext';
import { useBroadcast } from '../context/BroadcastContext';
import { useBroadcastAudio } from '../hooks/useBroadcastAudio';
import { ArchiveImage } from './ArchiveImage';

type AuthMode = 'login' | 'register';
type PanelTab = 'pass' | 'vault';

interface PressPassPanelProps {
  onSuccess?: () => void;
  onCloseDrawer?: () => void;
}

function extractAuthError(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    const msg = (err.response?.data as { error?: string } | undefined)?.error;
    if (msg) return msg;
  }
  return fallback;
}

function formatPassId(id: number): string {
  return `PASS // ARC-${String(id).padStart(4, '0')}`;
}

function formatMemberSince(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '2026';
  return date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  });
}

export function PressPassPanel({ onSuccess, onCloseDrawer }: PressPassPanelProps) {
  const { user, isAuthenticated, login, register, logout } = useAuth();
  const { totalCount, subtotalFormatted, addItem } = useCartPreview();
  const { savedItems, savedCount, removeSaved } = useSavedVault();
  const { transitionTo } = useBroadcast();
  const { playTick } = useBroadcastAudio();

  const [panelTab, setPanelTab] = useState<PanelTab>('pass');
  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const validateForm = (): string | null => {
    const cleanEmail = email.trim();
    if (mode === 'register') {
      const cleanName = name.trim();
      if (cleanName.length < 2) return 'Name must be at least 2 characters.';
      if (cleanName.length > 120) return 'Name must be at most 120 characters.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return 'Please enter a valid email address.';
    }
    if (password.length < 8) {
      return 'Password must be at least 8 characters.';
    }
    if (password.length > 72) {
      return 'Password must be at most 72 characters.';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldError(null);

    const validationError = validateForm();
    if (validationError) {
      setFieldError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const authedUser =
        mode === 'login'
          ? await login(email.trim(), password)
          : await register(name.trim(), email.trim(), password);

      playTick();
      toast(`ACCESS GRANTED // WELCOME, ${authedUser.name.toUpperCase()}`, {
        description: formatPassId(authedUser.id),
      });
      setPassword('');
      onSuccess?.();
    } catch (err) {
      const msg = extractAuthError(
        err,
        mode === 'login' ? 'Unable to verify credentials.' : 'Unable to issue Press Pass.',
      );
      setFieldError(msg);
      toast.error('CREDENTIAL REJECTED', { description: msg });
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    setSubmitting(true);
    try {
      await logout();
      playTick();
      toast('SESSION TERMINATED', {
        description: 'Broadcast Press Pass disconnected cleanly.',
      });
      onCloseDrawer?.();
    } catch {
      toast.error('LOGOUT FAILED');
    } finally {
      setSubmitting(false);
    }
  };

  const renderVaultTab = () => (
    <div className="space-y-4 font-mono">
      {savedItems.length === 0 ? (
        <div className="border border-dashed border-white/25 bg-[#121212] p-6 text-center">
          <Heart className="mx-auto h-5 w-5 text-white/40" />
          <p className="mt-3 text-xs tracking-[0.18em] text-white uppercase">
            YOUR ARCHIVE VAULT IS EMPTY
          </p>
          <p className="mt-1.5 text-[11px] text-white/55">
            Tap [ ♡ SAVE ] on any Product Dossier or Editorial Catalog plinth to bookmark pieces.
          </p>
        </div>
      ) : (
        <div className="max-h-[46vh] space-y-2.5 overflow-y-auto pr-1">
          {savedItems.map((item) => (
            <div
              key={item.sku}
              className="flex items-center gap-3 border border-white/20 bg-[#121212] p-2.5"
            >
              <div
                onClick={() => {
                  playTick();
                  onCloseDrawer?.();
                  transitionTo(`/product/${item.slug}`);
                }}
                className="h-14 w-12 shrink-0 cursor-pointer overflow-hidden border border-white/15"
              >
                <ArchiveImage
                  src={item.images[0] ?? ''}
                  alt={item.title}
                  code={item.sku}
                  channelId={`CH ${item.channelId}`}
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[9px] tracking-[0.16em] text-white/55">{item.sku}</p>
                <button
                  type="button"
                  onClick={() => {
                    playTick();
                    onCloseDrawer?.();
                    transitionTo(`/product/${item.slug}`);
                  }}
                  className="block w-full truncate text-left font-sans text-xs font-medium text-white hover:underline"
                >
                  {item.title}
                </button>
                <p className="mt-0.5 text-[10px] font-bold text-white/85">
                  {formatINR(item.pricePaise)}
                </p>
              </div>
              <div className="flex shrink-0 flex-col gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    playTick();
                    addItem(item);
                  }}
                  title="Move to Bag"
                  className="inline-flex items-center gap-1 border border-white/30 px-2 py-1 text-[9px] font-bold tracking-[0.14em] text-white uppercase hover:border-white hover:bg-white hover:text-[#0B0B0B]"
                >
                  <ShoppingBag className="h-3 w-3" />
                  +BAG
                </button>
                <button
                  type="button"
                  aria-label={`Remove ${item.title} from vault`}
                  onClick={() => {
                    playTick();
                    removeSaved(item.id ?? item.sku);
                  }}
                  className="inline-flex items-center justify-center border border-white/15 px-2 py-1 text-white/55 hover:border-red-400/50 hover:text-red-300"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const tabSwitcher = (
    <div className="mb-4 grid grid-cols-2 border border-white/20 bg-[#121212] p-1 font-mono text-[10px] tracking-[0.18em]">
      <button
        type="button"
        onClick={() => {
          playTick();
          setPanelTab('pass');
        }}
        className={`py-2 font-bold uppercase transition-colors ${
          panelTab === 'pass' ? 'bg-white text-[#0B0B0B]' : 'text-white/60 hover:text-white'
        }`}
      >
        [ {isAuthenticated ? 'PRESS PASS' : 'SIGN IN'} ]
      </button>
      <button
        type="button"
        onClick={() => {
          playTick();
          setPanelTab('vault');
        }}
        className={`py-2 font-bold uppercase transition-colors ${
          panelTab === 'vault' ? 'bg-white text-[#0B0B0B]' : 'text-white/60 hover:text-white'
        }`}
      >
        [ VAULT ({savedCount}) ]
      </button>
    </div>
  );

  if (panelTab === 'vault') {
    return (
      <div>
        {tabSwitcher}
        {renderVaultTab()}
      </div>
    );
  }

  if (isAuthenticated && user) {
    return (
      <div className="space-y-5">
        {tabSwitcher}
        {/* Crisp #F5F4EF Broadcast Press Credential Card */}
        <div className="border border-white/25 bg-[#F5F4EF] p-5 text-[#0B0B0B] shadow-2xl">
          <div className="flex items-center justify-between border-b border-[#0B0B0B]/15 pb-3 font-mono text-[10px] tracking-[0.2em]">
            <span className="font-bold">{formatPassId(user.id)}</span>
            <span className="inline-flex items-center gap-1.5 bg-[#0B0B0B] px-2 py-0.5 text-[9px] font-bold text-[#F5F4EF] uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {user.role === 'admin' ? 'ARCHIVE ADMIN' : 'VERIFIED MEMBER'}
            </span>
          </div>

          <div className="mt-4">
            <p className="font-mono text-[10px] tracking-[0.18em] text-[#0B0B0B]/55 uppercase">
              HOLDER // CLEARANCE ACTIVE
            </p>
            <h3 className="mt-1 font-mono text-xl font-bold tracking-tight uppercase">
              {user.name}
            </h3>
            <p className="mt-1 font-mono text-xs text-[#0B0B0B]/75">{user.email}</p>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-dashed border-[#0B0B0B]/25 pt-3 font-mono text-[10px] tracking-[0.14em]">
            <div>
              <span className="block text-[#0B0B0B]/55">MEMBER SINCE</span>
              <span className="mt-0.5 block font-bold uppercase">
                {formatMemberSince(user.createdAt)}
              </span>
            </div>
            <div>
              <span className="block text-[#0B0B0B]/55">SYNCED BAG</span>
              <span className="mt-0.5 block font-bold">
                {totalCount} {totalCount === 1 ? 'ITEM' : 'ITEMS'} · {subtotalFormatted}
              </span>
            </div>
          </div>
        </div>

        {/* Direct Credential Actions */}
        <div className="space-y-2.5 font-mono">
          {totalCount > 0 && (
            <button
              type="button"
              data-cursor="inspect"
              onClick={() => {
                playTick();
                onCloseDrawer?.();
                transitionTo('/checkout');
              }}
              className="flex w-full items-center justify-between border border-white bg-white px-4 py-3 text-xs font-bold tracking-[0.2em] text-[#0B0B0B] uppercase transition-colors hover:bg-transparent hover:text-white"
            >
              <span>[ PROCEED TO CHECKOUT ]</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            type="button"
            data-cursor="inspect"
            onClick={() => {
              playTick();
              onCloseDrawer?.();
              transitionTo('/orders');
            }}
            className="flex w-full items-center justify-between border border-white/25 bg-[#121212] px-4 py-3 text-xs font-medium tracking-[0.2em] text-white uppercase transition-colors hover:border-white"
          >
            <span className="inline-flex items-center gap-2">
              <Package className="h-3.5 w-3.5 opacity-75" />
              [ ORDER ARCHIVE ]
            </span>
            <ArrowRight className="h-3.5 w-3.5 opacity-75" />
          </button>

          <button
            type="button"
            data-cursor="inspect"
            disabled={submitting}
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 border border-white/20 px-4 py-3 text-[11px] font-medium tracking-[0.2em] text-white/75 uppercase transition-colors hover:border-red-400 hover:text-red-300 disabled:opacity-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{submitting ? 'TERMINATING...' : '[ REVOKE SESSION / LOGOUT ]'}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {tabSwitcher}
      {/* Credential Preview Strip */}
      <div className="border border-white/20 bg-[#F5F4EF] p-4 text-[#0B0B0B]">
        <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.2em]">
          <span className="font-bold">PASS // ARC-UNISSUED</span>
          <span className="inline-flex items-center gap-1 border border-[#0B0B0B]/30 px-1.5 py-0.5 text-[9px] font-bold uppercase">
            <ShieldCheck className="h-3 w-3" />
            LVL 00
          </span>
        </div>
        <p className="mt-2 font-mono text-[11px] leading-relaxed text-[#0B0B0B]/75">
          Authenticate or issue a Press Pass to sync your bag across devices and unlock checkout.
        </p>
      </div>

      {/* Segmented Mode Toggle */}
      <div className="grid grid-cols-2 border border-white/20 bg-[#121212] p-1 font-mono text-[11px] tracking-[0.18em]">
        <button
          type="button"
          onClick={() => {
            playTick();
            setMode('login');
            setFieldError(null);
          }}
          className={`py-2.5 font-bold uppercase transition-colors ${
            mode === 'login' ? 'bg-white text-[#0B0B0B]' : 'text-white/60 hover:text-white'
          }`}
        >
          [ SIGN IN ]
        </button>
        <button
          type="button"
          onClick={() => {
            playTick();
            setMode('register');
            setFieldError(null);
          }}
          className={`py-2.5 font-bold uppercase transition-colors ${
            mode === 'register' ? 'bg-white text-[#0B0B0B]' : 'text-white/60 hover:text-white'
          }`}
        >
          [ ISSUE PASS ]
        </button>
      </div>

      {/* Monochrome Credential Form */}
      <form onSubmit={handleSubmit} className="space-y-4 font-mono" noValidate>
        {mode === 'register' && (
          <div>
            <label
              htmlFor="press-pass-name"
              className="block text-[10px] tracking-[0.2em] text-white/60 uppercase"
            >
              FULL NAME
            </label>
            <input
              id="press-pass-name"
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aarav Mehta"
              className="mt-1.5 w-full border border-white/25 bg-[#121212] px-3.5 py-2.5 text-xs text-white placeholder:text-white/30 focus:border-white focus:outline-none"
            />
          </div>
        )}

        <div>
          <label
            htmlFor="press-pass-email"
            className="block text-[10px] tracking-[0.2em] text-white/60 uppercase"
          >
            EMAIL ADDRESS
          </label>
          <input
            id="press-pass-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="collector@archivestore.in"
            className="mt-1.5 w-full border border-white/25 bg-[#121212] px-3.5 py-2.5 text-xs text-white placeholder:text-white/30 focus:border-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="press-pass-password"
            className="block text-[10px] tracking-[0.2em] text-white/60 uppercase"
          >
            PASSCODE (MIN 8 CHARS)
          </label>
          <input
            id="press-pass-password"
            type="password"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••••"
            className="mt-1.5 w-full border border-white/25 bg-[#121212] px-3.5 py-2.5 text-xs text-white placeholder:text-white/30 focus:border-white focus:outline-none"
          />
        </div>

        {fieldError && (
          <div
            role="alert"
            className="border border-red-400/50 bg-red-950/40 px-3 py-2 text-[11px] tracking-wide text-red-200"
          >
            ERR // {fieldError}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full border border-white bg-white px-4 py-3 text-xs font-bold tracking-[0.22em] text-[#0B0B0B] uppercase transition-colors hover:bg-transparent hover:text-white disabled:opacity-50"
        >
          {submitting
            ? 'VERIFYING TRANSMISSION...'
            : mode === 'login'
              ? '[ AUTHENTICATE PASS ]'
              : '[ ISSUE BROADCAST PASS ]'}
        </button>
      </form>
    </div>
  );
}
