import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { formatINR } from '../data/channels';
import {
  addServerCartItem,
  clearServerCart,
  fetchServerCart,
  mergeGuestCart,
  removeServerCartItem,
  updateServerCartItem,
  type ServerCartItem,
} from '../lib/api';
import { useAuth } from './AuthContext';
import type { ChannelId, Product } from '../types/product';

export const GUEST_CART_STORAGE_KEY = 'archivestore_guest_cart_v1';

export interface CartLineItem {
  key: string;
  serverId?: number;
  productId: number | string;
  sku: string;
  slug: string;
  title: string;
  imageUrl: string;
  channelId: ChannelId;
  channelSlug: string;
  pricePaise: number;
  variant: string;
  quantity: number;
  maxStock: number;
}

export interface AddToCartOptions {
  variant?: string;
  quantity?: number;
  onOpenBag?: () => void;
}

interface CartPreviewContextValue {
  items: CartLineItem[];
  totalCount: number;
  subtotalPaise: number;
  subtotalFormatted: string;
  isSyncing: boolean;
  addItem: (product: Product, options?: AddToCartOptions | string) => void;
  updateQuantity: (lineKey: string, delta: number) => void;
  removeItem: (lineKey: string) => void;
  clearCart: () => void;
  refreshCart: () => Promise<void>;
}

const CartPreviewContext = createContext<CartPreviewContextValue | null>(null);

function readGuestCartFromStorage(): CartLineItem[] {
  try {
    const raw = window.localStorage.getItem(GUEST_CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartLineItem =>
        Boolean(item) &&
        typeof item.key === 'string' &&
        (typeof item.productId === 'number' || typeof item.productId === 'string') &&
        typeof item.quantity === 'number' &&
        item.quantity > 0,
    );
  } catch {
    return [];
  }
}

function writeGuestCartToStorage(items: CartLineItem[]): void {
  try {
    if (items.length === 0) {
      window.localStorage.removeItem(GUEST_CART_STORAGE_KEY);
    } else {
      window.localStorage.setItem(GUEST_CART_STORAGE_KEY, JSON.stringify(items));
    }
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

function clearGuestCartStorage(): void {
  try {
    window.localStorage.removeItem(GUEST_CART_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

function mapServerItems(serverItems: ServerCartItem[]): CartLineItem[] {
  return serverItems.map((item) => ({
    key: item.lineKey,
    serverId: item.id,
    productId: item.productId,
    sku: item.sku,
    slug: item.slug,
    title: item.title,
    imageUrl: item.imageUrl,
    channelId: item.channelId as ChannelId,
    channelSlug: item.channelSlug,
    pricePaise: item.pricePaise,
    variant: item.variant,
    quantity: item.quantity,
    maxStock: item.maxStock,
  }));
}

function extractApiError(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    const msg = (err.response?.data as { error?: string } | undefined)?.error;
    if (msg) return msg;
  }
  return fallback;
}

export function CartPreviewProvider({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated, isAuthLoading } = useAuth();
  const [items, setItems] = useState<CartLineItem[]>(() => readGuestCartFromStorage());
  const [serverSubtotalPaise, setServerSubtotalPaise] = useState<number | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  const prevUserIdRef = useRef<number | null>(null);
  const itemsRef = useRef<CartLineItem[]>(items);
  itemsRef.current = items;

  // Sync guest cart to server on login/register, or clear on logout
  useEffect(() => {
    if (isAuthLoading) return;

    const currentUserId = user?.id ?? null;
    const prevUserId = prevUserIdRef.current;

    if (currentUserId !== null && prevUserId !== currentUserId) {
      prevUserIdRef.current = currentUserId;
      let cancelled = false;

      const syncOnAuth = async () => {
        setIsSyncing(true);
        try {
          const guestItems = readGuestCartFromStorage();
          const mergePayload = guestItems
            .map((line) => ({
              productId: Number(line.productId),
              variant: line.variant || 'Standard',
              quantity: Math.max(1, Math.floor(line.quantity)),
            }))
            .filter((line) => Number.isInteger(line.productId) && line.productId > 0);

          if (mergePayload.length > 0) {
            const res = await mergeGuestCart(mergePayload);
            if (cancelled) return;
            clearGuestCartStorage();
            setItems(mapServerItems(res.items));
            setServerSubtotalPaise(res.subtotalPaise);
            toast('GUEST BAG SYNCED TO ARCHIVE PASS', {
              description: `${res.totalItems} item${res.totalItems === 1 ? '' : 's'} linked to your Press Pass.`,
            });
          } else {
            const res = await fetchServerCart();
            if (cancelled) return;
            setItems(mapServerItems(res.items));
            setServerSubtotalPaise(res.subtotalPaise);
          }
        } catch (err) {
          if (!cancelled) {
            toast.error('CART SYNC FAILED', {
              description: extractApiError(err, 'Could not sync bag with ArchiveStore server.'),
            });
          }
        } finally {
          if (!cancelled) {
            setIsSyncing(false);
          }
        }
      };

      void syncOnAuth();
      return () => {
        cancelled = true;
      };
    }

    if (currentUserId === null && prevUserId !== null) {
      prevUserIdRef.current = null;
      setServerSubtotalPaise(null);
      setItems([]);
      clearGuestCartStorage();
    }
  }, [isAuthLoading, user?.id]);

  // Persist guest cart to localStorage when unauthenticated
  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      writeGuestCartToStorage(items);
    }
  }, [isAuthLoading, isAuthenticated, items]);

  const addItem = useCallback(
    (product: Product, options?: AddToCartOptions | string) => {
      const resolvedOpts: AddToCartOptions =
        typeof options === 'string' ? { variant: options } : (options ?? {});

      const variant = resolvedOpts.variant?.trim() || product.variants[0] || 'Standard';
      const requestedQty = Math.max(1, Math.floor(resolvedOpts.quantity ?? 1));
      const maxStock = Math.max(0, product.stock);

      if (maxStock === 0) {
        toast(`ARCHIVE DEPLETED // ${product.sku}`, {
          description: `${product.title} is currently out of stock.`,
        });
        return;
      }

      if (isAuthenticated) {
        const numericProductId = Number(product.id);
        if (!Number.isInteger(numericProductId) || numericProductId <= 0) {
          toast.error('INVALID PRODUCT RECORD');
          return;
        }

        setIsSyncing(true);
        addServerCartItem({
          productId: numericProductId,
          variant,
          quantity: requestedQty,
        })
          .then((res) => {
            setItems(mapServerItems(res.items));
            setServerSubtotalPaise(res.subtotalPaise);

            if (res.clamped) {
              toast(`MAX ALLOCATION REACHED // ${product.sku}`, {
                description: `Bag capped at available stock (${maxStock}) for ${product.title}.`,
                action: resolvedOpts.onOpenBag
                  ? { label: 'Open Bag', onClick: resolvedOpts.onOpenBag }
                  : undefined,
              });
            } else {
              toast(`ADDED TO BAG // ${product.sku} · ${variant} × ${requestedQty}`, {
                description: `${product.title} · ${formatINR(product.pricePaise * requestedQty)}`,
                action: resolvedOpts.onOpenBag
                  ? { label: 'Open Bag', onClick: resolvedOpts.onOpenBag }
                  : undefined,
              });
            }
          })
          .catch((err) => {
            toast.error('FAILED TO UPDATE BAG', {
              description: extractApiError(err, 'Unable to add artifact to your Archive Pass bag.'),
            });
          })
          .finally(() => {
            setIsSyncing(false);
          });
        return;
      }

      const productId = product.id ?? product.sku;
      const key = `${productId}::${variant}`;

      let capped = false;
      let finalAddedQty = requestedQty;

      setItems((prev) => {
        const idx = prev.findIndex((line) => line.key === key);
        if (idx !== -1) {
          const next = [...prev];
          const existing = next[idx]!;
          const targetQty = Math.min(existing.maxStock, existing.quantity + requestedQty);
          if (existing.quantity + requestedQty > existing.maxStock) {
            capped = true;
          }
          finalAddedQty = Math.max(0, targetQty - existing.quantity);
          next[idx] = { ...existing, quantity: targetQty };
          return next;
        }

        const initialQty = Math.min(maxStock, requestedQty);
        if (requestedQty > maxStock) {
          capped = true;
        }
        finalAddedQty = initialQty;

        return [
          ...prev,
          {
            key,
            productId,
            sku: product.sku,
            slug: product.slug,
            title: product.title,
            imageUrl: product.images[0] ?? '',
            channelId: product.channelId,
            channelSlug: product.channelSlug,
            pricePaise: product.pricePaise,
            variant,
            quantity: initialQty,
            maxStock,
          },
        ];
      });

      if (capped && finalAddedQty === 0) {
        toast(`MAX ALLOCATION REACHED // ${product.sku}`, {
          description: `Only ${maxStock} units of ${product.title} (${variant}) available.`,
        });
        return;
      }

      toast(`ADDED TO BAG // ${product.sku} · ${variant} × ${finalAddedQty}`, {
        description: `${product.title} · ${formatINR(product.pricePaise * finalAddedQty)}`,
        action: resolvedOpts.onOpenBag
          ? {
              label: 'Open Bag',
              onClick: resolvedOpts.onOpenBag,
            }
          : undefined,
      });
    },
    [isAuthenticated],
  );

  const updateQuantity = useCallback(
    (lineKey: string, delta: number) => {
      if (isAuthenticated) {
        const target = itemsRef.current.find((line) => line.key === lineKey);
        if (!target?.serverId) return;
        const nextQty = Math.max(0, Math.min(target.maxStock, target.quantity + delta));

        setIsSyncing(true);
        updateServerCartItem(target.serverId, nextQty)
          .then((res) => {
            setItems(mapServerItems(res.items));
            setServerSubtotalPaise(res.subtotalPaise);
          })
          .catch((err) => {
            toast.error('FAILED TO UPDATE QUANTITY', {
              description: extractApiError(err, 'Could not update item quantity.'),
            });
          })
          .finally(() => {
            setIsSyncing(false);
          });
        return;
      }

      setItems((prev) =>
        prev
          .map((line) => {
            if (line.key !== lineKey) return line;
            const nextQty = Math.min(line.maxStock, line.quantity + delta);
            return { ...line, quantity: nextQty };
          })
          .filter((line) => line.quantity > 0),
      );
    },
    [isAuthenticated],
  );

  const removeItem = useCallback(
    (lineKey: string) => {
      if (isAuthenticated) {
        const target = itemsRef.current.find((line) => line.key === lineKey);
        if (!target?.serverId) return;

        setIsSyncing(true);
        removeServerCartItem(target.serverId)
          .then((res) => {
            setItems(mapServerItems(res.items));
            setServerSubtotalPaise(res.subtotalPaise);
          })
          .catch((err) => {
            toast.error('FAILED TO REMOVE ITEM', {
              description: extractApiError(err, 'Could not remove item from bag.'),
            });
          })
          .finally(() => {
            setIsSyncing(false);
          });
        return;
      }

      setItems((prev) => prev.filter((line) => line.key !== lineKey));
    },
    [isAuthenticated],
  );

  const clearCart = useCallback(() => {
    if (isAuthenticated) {
      setIsSyncing(true);
      clearServerCart()
        .then((res) => {
          setItems(mapServerItems(res.items));
          setServerSubtotalPaise(res.subtotalPaise);
        })
        .catch((err) => {
          toast.error('FAILED TO CLEAR BAG', {
            description: extractApiError(err, 'Could not clear your bag.'),
          });
        })
        .finally(() => {
          setIsSyncing(false);
        });
      return;
    }

    setItems([]);
  }, [isAuthenticated]);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setItems(readGuestCartFromStorage());
      return;
    }
    setIsSyncing(true);
    try {
      const res = await fetchServerCart();
      setItems(mapServerItems(res.items));
      setServerSubtotalPaise(res.subtotalPaise);
    } finally {
      setIsSyncing(false);
    }
  }, [isAuthenticated]);

  const totalCount = useMemo(
    () => items.reduce((sum, line) => sum + line.quantity, 0),
    [items],
  );

  const subtotalPaise = useMemo(() => {
    if (isAuthenticated && serverSubtotalPaise !== null) {
      return serverSubtotalPaise;
    }
    return items.reduce((sum, line) => sum + line.pricePaise * line.quantity, 0);
  }, [isAuthenticated, items, serverSubtotalPaise]);

  const subtotalFormatted = useMemo(() => formatINR(subtotalPaise), [subtotalPaise]);

  return (
    <CartPreviewContext.Provider
      value={{
        items,
        totalCount,
        subtotalPaise,
        subtotalFormatted,
        isSyncing,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        refreshCart,
      }}
    >
      {children}
    </CartPreviewContext.Provider>
  );
}

export function useCartPreview() {
  const ctx = useContext(CartPreviewContext);
  if (!ctx) {
    throw new Error('useCartPreview must be used within CartPreviewProvider');
  }
  return ctx;
}
