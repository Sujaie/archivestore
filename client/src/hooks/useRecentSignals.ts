import { useCallback, useEffect, useState } from 'react';
import type { ChannelId, Product } from '../types/product';

export const RECENT_SIGNALS_KEY = 'archivestore_recent_v1';
const MAX_RECENT = 4;

export interface RecentSignal {
  id: number | string;
  sku: string;
  slug: string;
  title: string;
  channelId: ChannelId;
  channelSlug: string;
  pricePaise: number;
  imageUrl: string;
}

export function readRecentSignals(): RecentSignal[] {
  try {
    const raw = window.localStorage.getItem(RECENT_SIGNALS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is RecentSignal =>
          Boolean(item) && typeof item.slug === 'string' && typeof item.title === 'string',
      )
      .slice(0, MAX_RECENT);
  } catch {
    return [];
  }
}

export function recordRecentSignal(product: Product): RecentSignal[] {
  const entry: RecentSignal = {
    id: product.id ?? product.sku,
    sku: product.sku,
    slug: product.slug,
    title: product.title,
    channelId: product.channelId,
    channelSlug: product.channelSlug,
    pricePaise: product.pricePaise,
    imageUrl: product.images[0] ?? '',
  };

  const current = readRecentSignals();
  const next = [entry, ...current.filter((item) => item.slug !== entry.slug)].slice(0, MAX_RECENT);

  try {
    window.localStorage.setItem(RECENT_SIGNALS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }

  return next;
}

export function useRecentSignals(active = true) {
  const [recentSignals, setRecentSignals] = useState<RecentSignal[]>(() => readRecentSignals());

  const refresh = useCallback(() => {
    setRecentSignals(readRecentSignals());
  }, []);

  useEffect(() => {
    if (active) {
      refresh();
    }
  }, [active, refresh]);

  return { recentSignals, refresh };
}
