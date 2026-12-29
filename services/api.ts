// services/api.ts
// Thin fetch wrapper. All MedNotes backend calls go through here.

import * as SecureStore from 'expo-secure-store';

// The API base URL.
//
// WHY THE FALLBACK IS SPLIT BY __DEV__
// ---------------------------------------------------------------------------
// EXPO_PUBLIC_* variables are inlined at BUNDLE time, and the two ways a bundle
// gets made do not read the same source:
//
//   eas build   reads `env` from the profile in eas.json
//   eas update  bundles with the LOCAL environment (.env)
//
// So a store build could have the right URL baked in while an OTA published
// from a machine with a missing or incomplete .env silently baked in nothing.
// With a single hardcoded fallback of http://10.0.2.2:4000 (the Android
// emulator's alias for the dev machine's localhost) that OTA would point every
// real phone at an address that cannot exist, and every request would fail
// INSTANTLY with "Network request failed" and keep failing until the next
// update. That is a silent, total outage caused by an unset variable.
//
// Splitting on __DEV__ removes the trap: a development bundle still defaults to
// the emulator host, and a production bundle can only ever fall back to the
// real API. The env var still wins whenever it is set.
const FALLBACK_API_URL = __DEV__
  ? 'http://10.0.2.2:4000'
  : 'https://mednotesbackend.onrender.com' // TODO: your real Render URL (also set EXPO_PUBLIC_API_URL in eas.json);

export const API_URL = process.env.EXPO_PUBLIC_API_URL || FALLBACK_API_URL;
const TOKEN_KEY = 'mednotes.session.token';

export type Plan = 'monthly' | 'yearly' | 'lifetime';

export interface PremiumStatus {
  premium: boolean;
  plan: Plan | null;
  productId: string | null;
  expiresAt: string | null;
  startTime: string | null;
  willRenew: boolean;
  source: string | null;
  serverTime: string;
}

export async function getSessionToken(): Promise<string | null> {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function setSessionToken(token: string) {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function clearSessionToken() {
  await SecureStore.deleteItemAsync(TOKEN_KEY).catch(() => {});
}

interface RequestOpts {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  auth?: boolean;
  timeoutMs?: number;
  /**
   * How many times to retry a pure TRANSPORT failure (the request never reached
   * the server, or timed out). HTTP errors are never retried: a 401 or a 429 is
   * a real answer and retrying it just wastes the user's time.
   */
  retries?: number;
}

/**
 * True when the failure means "we never got an answer from the server", as
 * opposed to "the server answered and said no".
 *
 * React Native surfaces an unreachable host as a TypeError with the message
 * "Network request failed", and an AbortController timeout as an AbortError.
 * Neither carries an HTTP status, which is what distinguishes them from a real
 * response.
 */
function isTransportFailure(e: any): boolean {
  if (!e) return false;
  if (typeof e.status === 'number') return false; // server answered
  const name = String(e.name ?? '');
  const msg = String(e.message ?? '');
  return (
    name === 'AbortError' ||
    name === 'TypeError' ||
    /network request failed|network error|timeout|aborted/i.test(msg)
  );
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Wake the API without blocking anything.
 *
 * WHY THIS EXISTS
 * ---------------------------------------------------------------------------
 * On a sleeping host (Render's free tier spins a service down after a period of
 * inactivity) the FIRST request has to wait for the container to boot, which
 * can take far longer than a normal request. If that first request is the
 * user's sign-in tap, they watch a spinner and then get a network error, even
 * though nothing is actually broken.
 *
 * Calling this at app start means the wake-up happens in the background while
 * the user is still looking at the home screen, so by the time they tap "Sign
 * in with Google" the server is usually already up. Fire and forget: failures
 * are ignored on purpose, this is an optimisation and never a gate.
 */
export function warmUpApi(): void {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 60_000);
  fetch(`${API_URL}/health`, { method: 'GET', signal: controller.signal })
    .catch(() => { /* ignore, this is best effort */ })
    .finally(() => clearTimeout(timer));
}

async function request<T>(path: string, opts: RequestOpts = {}): Promise<T> {
  const attempts = (opts.retries ?? 0) + 1;
  let lastErr: any;
  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      return await requestOnce<T>(path, opts);
    } catch (e: any) {
      lastErr = e;
      // Only retry when we never got an answer, and only if attempts remain.
      if (!isTransportFailure(e) || attempt === attempts - 1) throw e;
      // Short backoff. Keeps a cold start from burning every attempt at once.
      await sleep(1200 * (attempt + 1));
    }
  }
  throw lastErr;
}

async function requestOnce<T>(path: string, opts: RequestOpts = {}): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (opts.auth !== false) {
    const token = await getSessionToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), opts.timeoutMs ?? 15000);

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: opts.method || 'GET',
      headers,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }

  let payload: any = null;
  try { payload = await res.json(); } catch { /* ignore */ }

  if (!res.ok) {
    const err: any = new Error(payload?.error || `HTTP ${res.status}`);
    err.status = res.status;
    err.code = payload?.code;
    err.payload = payload;
    throw err;
  }
  return payload as T;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────
/**
 * Sign in with Google. The optional deviceId / deviceName / platform fields
 * power the backend's premium device limit (soft eviction). They're optional
 * for graceful degradation: a build that doesn't send them still authenticates,
 * but the device limit becomes a no-op for that user.
 *
 * The backend returns `devices` (current device list after this sign-in) and
 * `evicted` (which old device was bumped, if any) so we can give the user
 * accurate feedback.
 */
export interface SignInOptions {
  deviceId?:   string;
  deviceName?: string;
  platform?:   'android' | 'ios';
}

export interface SignedInUser {
  id:     string;
  email:  string;
  name:   string | null;
  avatar: string | null;
}

export interface SignedInDevice {
  deviceId:   string;
  deviceName: string | null;
  platform:   string | null;
  lastSeenAt: string;
  createdAt:  string;
}

export interface EvictedDevice {
  deviceId:   string;
  lastSeenAt: string;
}

export interface SignInResponse {
  sessionToken: string;
  expiresAt:    string;
  user:         SignedInUser;
  devices:      SignedInDevice[];
  evicted:      EvictedDevice | null;
}

export async function signInWithGoogle(
  idToken: string,
  options: SignInOptions = {},
): Promise<SignInResponse> {
  return request<SignInResponse>('/api/auth/google', {
    method: 'POST',
    auth:   false,
    body:   { idToken, ...options },
    // Sign-in is usually the first request of a session, so it is the one that
    // pays for waking a sleeping server. 45s covers a cold boot; the two
    // retries cover the case where the first attempt is what triggered the
    // wake-up and died before the container was listening.
    timeoutMs: 45_000,
    retries:   2,
  });
}

export async function deleteAccount() {
  return request<{ ok: true }>('/api/auth/account/delete', { method: 'POST' });
}

// ─── Premium ──────────────────────────────────────────────────────────────────
export async function fetchPremiumStatus(): Promise<PremiumStatus> {
  return request<PremiumStatus>('/api/me/premium');
}

export async function refreshPremiumStatus(): Promise<{ status: PremiumStatus }> {
  return request<{ status: PremiumStatus }>('/api/me/premium/refresh', { method: 'POST' });
}

// ─── Billing ──────────────────────────────────────────────────────────────────
export async function verifyPurchase(productId: string, purchaseToken: string): Promise<PremiumStatus> {
  return request<PremiumStatus>('/api/billing/verify', {
    method: 'POST',
    body: { productId, purchaseToken },
  });
}

export async function restorePurchases(purchases: { productId: string; purchaseToken: string }[]) {
  return request<{ restored: number; status: PremiumStatus }>('/api/billing/restore', {
    method: 'POST',
    body: { purchases },
  });
}

// ─── Content ──────────────────────────────────────────────────────────────────
import * as Crypto from 'expo-crypto';

export type NoteManifestEntry = { title: string; version: number; sizeBytes: number; sha256: string; free: boolean; updatedAt: string };

// Which notes exist on the server. Sends the last ETag so an unchanged answer is a tiny 304.
export async function fetchManifest(etag?: string | null): Promise<
  { notModified: true } | { notModified: false; etag: string | null; notes: Record<string, NoteManifestEntry> }
> {
  const res = await fetch(`${API_URL}/api/catalog`, { headers: etag ? { 'If-None-Match': etag } : {} });
  if (res.status === 304) return { notModified: true };
  if (!res.ok) throw new Error(`catalog ${res.status}`);
  const json = await res.json();
  return { notModified: false, etag: res.headers.get('etag'), notes: json.notes ?? {} };
}

export type NoteErrorCode = 'unauthorized' | 'premium_required' | 'not_found' | 'download_limit' | 'network' | 'bad_checksum' | 'server';
export class NoteDownloadError extends Error {
  constructor(public code: NoteErrorCode, message: string) { super(message); }
}

// Downloads one note. Checks the checksum the server sends, so a damaged download is never saved.
export async function downloadNote(id: string): Promise<{ text: string; version: number; sha256: string }> {
  const token = await getSessionToken();
  if (!token) throw new NoteDownloadError('unauthorized', 'Please sign in to download notes.');
  let res: Response;
  const ctrl = new AbortController(); const timer = setTimeout(() => ctrl.abort(), 90_000);
  try { res = await fetch(`${API_URL}/api/notes/${encodeURIComponent(id)}`, { headers: { Authorization: `Bearer ${token}` }, signal: ctrl.signal }); }
  catch { throw new NoteDownloadError('network', 'Could not reach the server.'); }
  finally { clearTimeout(timer); }

  if (!res.ok) {
    let body: any = {}; try { body = await res.json(); } catch { /* not JSON */ }
    if (res.status === 401) throw new NoteDownloadError('unauthorized', 'Please sign in again.');
    if (res.status === 403 && body.code === 'premium_required') throw new NoteDownloadError('premium_required', 'Premium is required.');
    if (res.status === 404) throw new NoteDownloadError('not_found', 'This note is not available yet.');
    if (res.status === 429) throw new NoteDownloadError('download_limit', body.error || 'Daily download limit reached.');
    throw new NoteDownloadError('server', body.error || `Server error (${res.status}).`);
  }
  const text = await res.text();
  const sha = res.headers.get('x-note-sha256') ?? '';
  if (sha && (await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, text)) !== sha) {
    throw new NoteDownloadError('bad_checksum', 'The download was damaged.');
  }
  return { text, version: Number(res.headers.get('x-note-version') ?? 0), sha256: sha };
}
