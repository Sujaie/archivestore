import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { fetchChannelStats, fetchProducts } from '../lib/api';
import type {
  ChannelStat,
  Product,
  ProductsFacets,
  ProductsPagination,
  ProductsQueryParams,
} from '../types/product';

export function useProducts(params: ProductsQueryParams = {}, enabled = true) {
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<ProductsPagination>({
    total: 0,
    page: 1,
    limit: params.limit ?? 28,
    totalPages: 1,
  });
  const [facets, setFacets] = useState<ProductsFacets>({
    minPricePaise: 0,
    maxPricePaise: 0,
  });
  const [loading, setLoading] = useState<boolean>(enabled);
  const [error, setError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const refetch = useCallback(() => {
    setReloadNonce((n) => n + 1);
  }, []);

  const search = params.search ?? '';
  const channel = params.channel ?? '';
  const minPrice = params.minPrice ?? '';
  const maxPrice = params.maxPrice ?? '';
  const tag = params.tag ?? '';
  const focus = params.focus ?? '';
  const inStock = params.inStock === undefined ? '' : String(params.inStock);
  const sort = params.sort ?? 'featured';
  const page = params.page ?? 1;
  const limit = params.limit ?? 28;

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetchProducts(
      {
        search: search || undefined,
        channel: channel || undefined,
        minPrice: minPrice === '' ? undefined : minPrice,
        maxPrice: maxPrice === '' ? undefined : maxPrice,
        tag: tag || undefined,
        focus: focus || undefined,
        inStock: inStock === '' ? undefined : (inStock as 'true' | 'false'),
        sort,
        page,
        limit,
      },
      controller.signal,
    )
      .then((res) => {
        if (controller.signal.aborted) return;
        setProducts(res.products);
        setPagination(res.pagination);
        setFacets(res.facets);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted || axios.isCancel(err)) return;
        const msg = axios.isAxiosError(err)
          ? (err.response?.data as { error?: string } | undefined)?.error || err.message
          : 'Failed to reach archive catalog API';
        setError(msg);
        setLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [
    channel,
    enabled,
    focus,
    inStock,
    limit,
    maxPrice,
    minPrice,
    page,
    reloadNonce,
    search,
    sort,
    tag,
  ]);

  return { products, pagination, facets, loading, error, refetch };
}

export function useChannelStats(enabled = true) {
  const [stats, setStats] = useState<ChannelStat[]>([]);
  const [loading, setLoading] = useState<boolean>(enabled);
  const [error, setError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const refetch = useCallback(() => {
    setReloadNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetchChannelStats(controller.signal)
      .then((channels) => {
        if (controller.signal.aborted) return;
        setStats(channels);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted || axios.isCancel(err)) return;
        const msg = axios.isAxiosError(err)
          ? (err.response?.data as { error?: string } | undefined)?.error || err.message
          : 'Failed to load channel stats';
        setError(msg);
        setLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [enabled, reloadNonce]);

  return { stats, loading, error, refetch };
}
