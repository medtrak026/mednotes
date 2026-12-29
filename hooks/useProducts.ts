// hooks/useProducts.ts
//
// Live product prices fetched from the Play Store. Powers the paywall.
//
// Why a hook and not just a function call in the component:
//   - Caches the result for the session so multiple paywall opens don't refetch
//   - Centralises loading and error state
//   - Lets us refresh on demand (pull to retry, or after billing init)
//
// The store always returns prices already localised to the user's region.
// We render `displayPrice` straight through. No conversion, no formatting.

import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchPlayStorePrices, type PricedProduct } from '@/services/billing';

export interface ProductsState {
  monthly:  PricedProduct | null;
  yearly:   PricedProduct | null;
  lifetime: PricedProduct | null;
  loading:  boolean;
  error:    string | null;
  refresh:  () => Promise<void>;
}

// Module level cache so a second mount of the paywall reuses results
// without flashing a loader.
let cached: { monthly?: PricedProduct; yearly?: PricedProduct; lifetime?: PricedProduct } | null = null;

export function useProducts(): ProductsState {
  const [state, setState] = useState({
    monthly:  cached?.monthly  ?? null,
    yearly:   cached?.yearly   ?? null,
    lifetime: cached?.lifetime ?? null,
    loading:  !cached,
    error:    null as string | null,
  });

  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const refresh = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const result = await fetchPlayStorePrices();
      cached = result;
      if (!mountedRef.current) return;
      setState({
        monthly:  result.monthly  ?? null,
        yearly:   result.yearly   ?? null,
        lifetime: result.lifetime ?? null,
        loading:  false,
        error:    null,
      });
    } catch (e: any) {
      if (!mountedRef.current) return;
      setState((s) => ({
        ...s,
        loading: false,
        error:   e?.message || 'Unable to load prices',
      }));
    }
  }, []);

  useEffect(() => {
    if (!cached) refresh();
  }, [refresh]);

  return { ...state, refresh };
}

/** Force a price refresh after a successful purchase or restore. */
export function invalidateProductsCache() {
  cached = null;
}
