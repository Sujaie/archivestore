import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { toast } from 'sonner';
import {
  fetchSavedItems,
  mergeSavedOnServer,
  removeSavedOnServer,
  saveProductOnServer,
} from '../lib/api';
import { useAuth } from './AuthContext';
import type { Product } from '../types/product';

export const GUEST_SAVED_STORAGE_KEY = 'archivestore_saved_v1';

interface SavedContextValue {
  savedItems: Product[];
  savedCount: number;
  isSyncing: boolean;
  isSaved: (productId: number | string | undefined) => boolean;
  toggleSave: (product: Product) => void;
  removeSaved: (productId: number | string) => void;
}

const SavedContext = createContext<SavedContextValue | null>(null);

function readGuestSaved(): Product[] {
  try {
    const raw = window.localStorage.getItem(GUEST_SAVED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is Product =>
        Boolean(item) && typeof item.slug === 'string' && typeof item.title === 'string',
    );
  } catch {
    return [];
  }
}

function writeGuestSaved(items: Product[]): void {
  try {
    if (items.length === 0) {
      window.localStorage.removeItem(GUEST_SAVED_STORAGE_KEY);
    } else {
      window.localStorage.setItem(GUEST_SAVED_STORAGE_KEY, JSON.stringify(items));
    }
  } catch {
    // Ignore storage errors
  }
}

export function SavedProvider({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated, isAuthLoading } = useAuth();
  const [savedItems, setSavedItems] = useState<Product[]>(() => readGuestSaved());
  const [isSyncing, setIsSyncing] = useState(false);
  const prevUserIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (isAuthLoading) return;

    const currentUserId = user?.id ?? null;
    const prevUserId = prevUserIdRef.current;

    if (currentUserId !== null && prevUserId !== currentUserId) {
      prevUserIdRef.current = currentUserId;
      let cancelled = false;

      const syncVault = async () => {
        setIsSyncing(true);
        try {
          const guestItems = readGuestSaved();
          const guestIds = guestItems
            .map((p) => Number(p.id))
            .filter((id) => Number.isInteger(id) && id > 0);

          const items =
            guestIds.length > 0
              ? await mergeSavedOnServer(guestIds)
              : await fetchSavedItems();

          if (cancelled) return;
          writeGuestSaved([]);
          setSavedItems(items);
        } catch {
          // Keep current state silently on transient network error
        } finally {
          if (!cancelled) setIsSyncing(false);
        }
      };

      void syncVault();
      return () => {
        cancelled = true;
      };
    }

    if (currentUserId === null && prevUserId !== null) {
      prevUserIdRef.current = null;
      setSavedItems([]);
      writeGuestSaved([]);
    }
  }, [isAuthLoading, user?.id]);

  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      writeGuestSaved(savedItems);
    }
  }, [isAuthLoading, isAuthenticated, savedItems]);

  const savedIdSet = useMemo(() => {
    const set = new Set<string>();
    for (const item of savedItems) {
      set.add(String(item.id ?? item.sku));
    }
    return set;
  }, [savedItems]);

  const isSaved = useCallback(
    (productId: number | string | undefined): boolean => {
      if (productId === undefined) return false;
      return savedIdSet.has(String(productId));
    },
    [savedIdSet],
  );

  const toggleSave = useCallback(
    (product: Product) => {
      const key = String(product.id ?? product.sku);
      const currentlySaved = savedIdSet.has(key);

      if (isAuthenticated) {
        const numericId = Number(product.id);
        if (!Number.isInteger(numericId) || numericId <= 0) return;

        setIsSyncing(true);
        const action = currentlySaved
          ? removeSavedOnServer(numericId)
          : saveProductOnServer(numericId);

        action
          .then((items) => {
            setSavedItems(items);
            toast(
              currentlySaved
                ? `REMOVED FROM VAULT // ${product.sku}`
                : `SAVED TO VAULT // ${product.sku}`,
              { description: product.title },
            );
          })
          .catch(() => {
            toast.error('VAULT SYNC FAILED');
          })
          .finally(() => setIsSyncing(false));
        return;
      }

      setSavedItems((prev) => {
        if (currentlySaved) {
          return prev.filter((item) => String(item.id ?? item.sku) !== key);
        }
        return [product, ...prev];
      });

      toast(
        currentlySaved
          ? `REMOVED FROM VAULT // ${product.sku}`
          : `SAVED TO VAULT // ${product.sku}`,
        { description: product.title },
      );
    },
    [isAuthenticated, savedIdSet],
  );

  const removeSaved = useCallback(
    (productId: number | string) => {
      const key = String(productId);
      if (isAuthenticated) {
        const numericId = Number(productId);
        if (!Number.isInteger(numericId) || numericId <= 0) return;
        setIsSyncing(true);
        removeSavedOnServer(numericId)
          .then((items) => setSavedItems(items))
          .finally(() => setIsSyncing(false));
        return;
      }
      setSavedItems((prev) => prev.filter((item) => String(item.id ?? item.sku) !== key));
    },
    [isAuthenticated],
  );

  return (
    <SavedContext.Provider
      value={{
        savedItems,
        savedCount: savedItems.length,
        isSyncing,
        isSaved,
        toggleSave,
        removeSaved,
      }}
    >
      {children}
    </SavedContext.Provider>
  );
}

export function useSavedVault() {
  const ctx = useContext(SavedContext);
  if (!ctx) {
    throw new Error('useSavedVault must be used within SavedProvider');
  }
  return ctx;
}
