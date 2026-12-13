import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getChannelBySlug, type ChannelThemeKey } from '../data/channels';
import { useBroadcastAudio } from '../hooks/useBroadcastAudio';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useRemoteHotkeys } from '../hooks/useRemoteHotkeys';

export type ActiveTheme = 'noir' | ChannelThemeKey;
export type DockOverlay = 'none' | 'search' | 'bag' | 'pass';
export type TransitionPhase = 'idle' | 'pinch' | 'stamp' | 'unveil';
export type HubViewMode = 'dome' | 'catalog';

export interface TransitionOptions {
  replace?: boolean;
}

interface BroadcastContextValue {
  activeTheme: ActiveTheme;
  isTransitioning: boolean;
  transitionPhase: TransitionPhase;
  tuningLabel: string;
  activeOverlay: DockOverlay;
  hubViewMode: HubViewMode;
  prefersReducedMotion: boolean;
  setHubViewMode: (mode: HubViewMode) => void;
  setOverrideTheme: (theme: ActiveTheme | null) => void;
  setActiveOverlay: (overlay: DockOverlay) => void;
  toggleOverlay: (overlay: Exclude<DockOverlay, 'none'>) => void;
  transitionTo: (path: string, options?: TransitionOptions) => boolean;
}

const BroadcastContext = createContext<BroadcastContextValue | null>(null);

function resolveTuningLabel(path: string): string {
  const cleanPath = path.split('?')[0] ?? path;
  if (cleanPath === '/') return 'TUNING // CH 00 · ARCHIVE';
  if (path.includes('view=catalog')) return 'TUNING // ARCHIVE INDEX';
  if (cleanPath === '/hub') return 'TUNING // FREQUENCY HUB';
  if (cleanPath.startsWith('/channel/')) {
    const slug = cleanPath.replace('/channel/', '').split('/')[0];
    const ch = getChannelBySlug(slug);
    if (ch) return `TUNING // CH ${ch.id} · ${ch.name}`;
  }
  if (cleanPath.startsWith('/product/')) {
    return 'TUNING // ARTIFACT DOSSIER';
  }
  if (cleanPath === '/auth') return 'TUNING // BROADCAST PRESS PASS';
  if (cleanPath === '/checkout') return 'TUNING // SETTLEMENT TERMINAL';
  if (cleanPath === '/orders') return 'TUNING // ORDER ARCHIVE';
  if (cleanPath.startsWith('/orders/')) return 'TUNING // STAMPED INVOICE';
  return 'TUNING // UNKNOWN SIGNAL';
}

export function BroadcastProvider({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { playCrtBurst, playTick } = useBroadcastAudio();
  const prefersReducedMotion = useReducedMotion();
  const [transitionPhase, setTransitionPhase] = useState<TransitionPhase>('idle');
  const [tuningLabel, setTuningLabel] = useState('TUNING // FREQUENCY HUB');
  const [activeOverlay, setActiveOverlay] = useState<DockOverlay>('none');
  const [hubViewMode, setHubViewMode] = useState<HubViewMode>('dome');
  const [overrideTheme, setOverrideTheme] = useState<ActiveTheme | null>(null);

  const timersRef = useRef<number[]>([]);
  const phaseRef = useRef<TransitionPhase>('idle');
  const pathnameRef = useRef(location.pathname);
  const fullPathRef = useRef(location.pathname + location.search);

  pathnameRef.current = location.pathname;
  fullPathRef.current = location.pathname + location.search;

  const setPhaseSync = useCallback((next: TransitionPhase) => {
    phaseRef.current = next;
    setTransitionPhase(next);
  }, []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const resolveThemeFromPath = useCallback((pathname: string): ActiveTheme => {
    if (pathname.startsWith('/channel/')) {
      const slug = pathname.replace('/channel/', '').split('/')[0];
      const channel = getChannelBySlug(slug);
      return channel ? channel.themeKey : 'noir';
    }
    return 'noir';
  }, []);

  const routeTheme = resolveThemeFromPath(location.pathname);
  const activeTheme =
    location.pathname.startsWith('/product/') && overrideTheme ? overrideTheme : routeTheme;
  const isTransitioning = transitionPhase !== 'idle';

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', activeTheme);
  }, [activeTheme]);

  useEffect(() => {
    setActiveOverlay('none');
    if (!location.pathname.startsWith('/product/')) {
      setOverrideTheme(null);
    }
  }, [location.pathname, location.search]);

  useEffect(() => {
    const path = location.pathname;
    if (path === '/') {
      document.title = 'ARCHIVESTORE — Seven Worlds. One Permanent Collection.';
    } else if (path === '/hub') {
      document.title =
        hubViewMode === 'catalog'
          ? 'Archive Index — ARCHIVESTORE'
          : 'Frequency Hub — ARCHIVESTORE';
    } else if (path.startsWith('/channel/')) {
      const slug = path.replace('/channel/', '').split('/')[0];
      const ch = getChannelBySlug(slug);
      document.title = ch ? `CH ${ch.id} ${ch.name} — ARCHIVESTORE` : 'ARCHIVESTORE';
    } else if (path === '/auth') {
      document.title = 'Broadcast Press Pass — ARCHIVESTORE';
    } else if (path === '/checkout') {
      document.title = 'Dispatch Checkout — ARCHIVESTORE';
    } else if (path === '/orders') {
      document.title = 'Order Archive — ARCHIVESTORE';
    } else if (path.startsWith('/orders/')) {
      const orderNum = path.replace('/orders/', '').split('/')[0];
      document.title = `Invoice ${orderNum} — ARCHIVESTORE`;
    }
  }, [hubViewMode, location.pathname]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        if (pathnameRef.current === '/') return;
        event.preventDefault();
        setActiveOverlay((prev) => (prev === 'search' ? 'none' : 'search'));
      } else if (event.key === 'Escape') {
        setActiveOverlay('none');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, [clearTimers]);

  const toggleOverlay = useCallback((overlay: Exclude<DockOverlay, 'none'>) => {
    setActiveOverlay((prev) => (prev === overlay ? 'none' : overlay));
  }, []);

  const transitionTo = useCallback(
    (path: string, options?: TransitionOptions): boolean => {
      if (phaseRef.current !== 'idle') return false;
      if (fullPathRef.current === path) {
        setActiveOverlay('none');
        return false;
      }

      clearTimers();
      setActiveOverlay('none');
      setTuningLabel(resolveTuningLabel(path));

      if (prefersReducedMotion) {
        setPhaseSync('pinch');
        const navTimer = window.setTimeout(() => {
          navigate(path, { replace: options?.replace });
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        }, 75);
        const endTimer = window.setTimeout(() => {
          setPhaseSync('idle');
        }, 160);
        timersRef.current.push(navTimer, endTimer);
        return true;
      }

      playCrtBurst();
      setPhaseSync('pinch');

      const stampTimer = window.setTimeout(() => {
        setPhaseSync('stamp');
      }, 220);

      const navTimer = window.setTimeout(() => {
        navigate(path, { replace: options?.replace });
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }, 285);

      const unveilTimer = window.setTimeout(() => {
        setPhaseSync('unveil');
      }, 380);

      const endTimer = window.setTimeout(() => {
        setPhaseSync('idle');
      }, 605);

      const failsafeTimer = window.setTimeout(() => {
        if (phaseRef.current !== 'idle') {
          setPhaseSync('idle');
        }
      }, 900);

      timersRef.current.push(stampTimer, navTimer, unveilTimer, endTimer, failsafeTimer);
      return true;
    },
    [clearTimers, navigate, playCrtBurst, prefersReducedMotion, setPhaseSync],
  );

  useRemoteHotkeys({
    enabled: activeOverlay === 'none' && transitionPhase === 'idle',
    transitionTo,
    playTick,
  });

  return (
    <BroadcastContext.Provider
      value={{
        activeTheme,
        isTransitioning,
        transitionPhase,
        tuningLabel,
        activeOverlay,
        hubViewMode,
        prefersReducedMotion,
        setHubViewMode,
        setOverrideTheme,
        setActiveOverlay,
        toggleOverlay,
        transitionTo,
      }}
    >
      {children}
    </BroadcastContext.Provider>
  );
}

export function useBroadcast() {
  const ctx = useContext(BroadcastContext);
  if (!ctx) {
    throw new Error('useBroadcast must be used within BroadcastProvider');
  }
  return ctx;
}
