// services/billing.ts
// Google Play Billing via expo-iap v4.
// Sells monthly and yearly subscriptions plus a one time lifetime product.
//
// Prices come from the Play Store at runtime (never hardcoded). The store
// returns the localized display string ("$9.99", "₹199", "€8.99") which we
// pass straight through to the UI. This is the only correct way: Play Store
// owns pricing per country and we must match what the user actually pays.

import { Platform } from 'react-native';
import {
  initConnection,
  endConnection,
  fetchProducts,
  getAvailablePurchases,
  requestPurchase,
  finishTransaction,
  purchaseUpdatedListener,
  purchaseErrorListener,
  type Product,
  type ProductSubscription,
  type Purchase,
} from 'expo-iap';

import { verifyPurchase, restorePurchases as apiRestorePurchases } from './api';

// Product IDs must match Play Console AND backend src/config/products.js exactly.
export const SUBSCRIPTION_IDS = {
  monthly: 'mednotes_premium_monthly',
  yearly:  'mednotes_premium_yearly',
} as const;

export const PRODUCT_IDS = {
  lifetime: 'mednotes_premium_lifetime',
} as const;

export const ALL_SUBSCRIPTION_SKUS = Object.values(SUBSCRIPTION_IDS);
export const ALL_PRODUCT_SKUS      = Object.values(PRODUCT_IDS);

/**
 * Normalised product info for the paywall UI.
 * Whatever expo-iap returns per platform, we project it down to this shape
 * so the UI never has to think about Android vs iOS.
 */
export interface PricedProduct {
  id: string;                 // sku / product id
  displayPrice: string;       // ready to render, localised (e.g. "$9.99", "₹199")
  priceAmountMicros?: string; // raw amount in micros, for analytics only
  currencyCode?: string;      // ISO 4217 e.g. "USD"
  title?: string;             // store title (we usually override in UI)
}

let inited = false;
let purchaseSub: any = null;
let errorSub: any = null;

/**
 * Open the connection to Google Play Billing. Safe to call repeatedly,
 * second and subsequent calls are no-ops.
 */
export async function initBilling(): Promise<void> {
  if (inited) return;
  await initConnection();
  inited = true;
}

/**
 * Close the connection. Call on app teardown or sign out.
 */
export async function teardownBilling(): Promise<void> {
  try { purchaseSub?.remove?.(); } catch { /* noop */ }
  try { errorSub?.remove?.();    } catch { /* noop */ }
  purchaseSub = null;
  errorSub    = null;
  if (inited) {
    try { await endConnection(); } catch { /* noop */ }
    inited = false;
  }
}

/**
 * Project an expo-iap product/subscription into our PricedProduct shape.
 * Different platforms expose price differently, so we coalesce. The store
 * always provides at least one localised display price string.
 */
function projectProduct(p: Product | ProductSubscription): PricedProduct | null {
  const anyp = p as any;
  // Android subscription: nested under subscriptionOfferDetails -> pricingPhases.
  // We use the first eligible offer's first pricing phase as the "headline" price.
  if (anyp.platform === 'android' && Array.isArray(anyp.subscriptionOfferDetailsAndroid)) {
    const offer = anyp.subscriptionOfferDetailsAndroid[0];
    const phase = offer?.pricingPhases?.pricingPhaseList?.[0];
    if (phase) {
      return {
        id:                anyp.id,
        displayPrice:      phase.formattedPrice,
        priceAmountMicros: phase.priceAmountMicros,
        currencyCode:      phase.priceCurrencyCode,
        title:             anyp.title || anyp.nameAndroid,
      };
    }
  }
  // One time products and iOS subscriptions both expose displayPrice directly.
  if (anyp.displayPrice) {
    return {
      id:                anyp.id,
      displayPrice:      anyp.displayPrice,
      priceAmountMicros: anyp.priceAmountMicrosAndroid ?? anyp.priceAmountMicros,
      currencyCode:      anyp.currency ?? anyp.currencyCode,
      title:             anyp.title || anyp.nameAndroid || anyp.displayName,
    };
  }
  return null;
}

/**
 * Fetch all three products from the Play Store with localised pricing.
 *
 * Returns an object keyed by plan name so the UI can pull each price out
 * cleanly. Missing products simply come back undefined.
 *
 * @throws if the billing connection fails. Callers should fall back to a
 *         generic "Unable to load prices, please try again" UI.
 */
export async function fetchPlayStorePrices(): Promise<{
  monthly?:  PricedProduct;
  yearly?:   PricedProduct;
  lifetime?: PricedProduct;
}> {
  if (Platform.OS !== 'android') {
    // iOS path would go here; not part of the first launch but kept honest.
    return {};
  }
  await initBilling();

  // Two parallel calls because subscriptions and in app products have
  // different `type` parameters in the v4 API.
  const [subs, products] = await Promise.all([
    fetchProducts({ skus: [...ALL_SUBSCRIPTION_SKUS], type: 'subs' }),
    fetchProducts({ skus: [...ALL_PRODUCT_SKUS],      type: 'in-app' }),
  ]);

  const all = [...(subs || []), ...(products || [])];
  const out: { monthly?: PricedProduct; yearly?: PricedProduct; lifetime?: PricedProduct } = {};
  for (const raw of all) {
    const p = projectProduct(raw as any);
    if (!p) continue;
    if (p.id === SUBSCRIPTION_IDS.monthly) out.monthly  = p;
    if (p.id === SUBSCRIPTION_IDS.yearly)  out.yearly   = p;
    if (p.id === PRODUCT_IDS.lifetime)     out.lifetime = p;
  }
  return out;
}

/**
 * Kick off a subscription purchase. The result returns asynchronously via the
 * purchaseUpdatedListener registered in registerPurchaseListeners.
 */
export async function buySubscription(plan: 'monthly' | 'yearly'): Promise<void> {
  await initBilling();
  const sku = SUBSCRIPTION_IDS[plan];
  await requestPurchase({
    type: 'subs',
    request: {
      android: { skus: [sku] },
    },
  });
}

/**
 * Kick off a one time product purchase (lifetime).
 */
export async function buyProduct(plan: 'lifetime'): Promise<void> {
  await initBilling();
  const sku = PRODUCT_IDS[plan];
  await requestPurchase({
    type: 'in-app',
    request: {
      android: { skus: [sku] },
    },
  });
}

/**
 * Register purchase listeners. Call once on app start.
 *
 * The flow is intentionally async: when the user completes the Play sheet,
 * `purchaseUpdatedListener` fires with the Purchase. We verify it against our
 * backend (which calls Google Play Developer API). Only after server side
 * verification do we call finishTransaction to acknowledge it.
 *
 * onError uses a structural type so we accept both the listener's internal
 * PurchaseError (where code can be undefined) and our own synthesised errors.
 */
export interface PurchaseErrorLike {
  code?: string;
  message?: string;
}

export function registerPurchaseListeners(opts: {
  onSuccess: (purchase: Purchase) => void;
  onError:   (error: PurchaseErrorLike) => void;
}) {
  purchaseSub = purchaseUpdatedListener(async (purchase) => {
    try {
      const productId = (purchase as any).productId ?? (purchase as any).id;
      const token = (purchase as any).purchaseToken ?? (purchase as any).transactionReceipt;
      if (!productId || !token) {
        opts.onError({ code: 'E_UNKNOWN', message: 'Missing productId or token from purchase' } as any);
        return;
      }
      // Server side verification before acknowledging.
      const result = await verifyPurchase(productId, token);
      if (!result?.premium) {
        opts.onError({ code: 'E_VERIFICATION_FAILED', message: 'Server verification failed' } as any);
        return;
      }
      // Acknowledge with Google so the purchase clears (3 day window).
      await finishTransaction({ purchase, isConsumable: false });
      opts.onSuccess(purchase);
    } catch (e: any) {
      opts.onError({ code: 'E_HANDLER_FAILED', message: e?.message || String(e) } as any);
    }
  });

  errorSub = purchaseErrorListener((err) => {
    opts.onError(err);
  });
}

/**
 * Restore purchases on a new device. Calls Google Play locally then forwards
 * each token to the backend for verification.
 */
export async function restorePurchases(): Promise<{ restored: number }> {
  await initBilling();
  const purchases = await getAvailablePurchases();
  if (!purchases || purchases.length === 0) return { restored: 0 };
  const payload = purchases
    .map((p: any) => ({
      productId:     p.productId ?? p.id,
      purchaseToken: p.purchaseToken ?? p.transactionReceipt,
    }))
    .filter((x) => x.productId && x.purchaseToken);
  if (payload.length === 0) return { restored: 0 };
  const result = await apiRestorePurchases(payload);
  return { restored: result?.restored ?? payload.length };
}
