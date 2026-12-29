import {
  collection,
  doc,
  getDoc,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  type Timestamp,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';

export const FEEDBACK_COLLECTION = 'feedback';
export const FEEDBACK_PRIVATE_COLLECTION = 'feedback_private';
export const FEEDBACK_NAME_MIN = 2;
export const FEEDBACK_NAME_MAX = 60;
export const FEEDBACK_COMMENT_MIN = 5;
export const FEEDBACK_COMMENT_MIN_WORDS = 3;
export const FEEDBACK_COMMENT_MAX = 500;
export const FEEDBACK_EMAIL_MAX = 120;
export const FEEDBACK_PHONE_MAX = 25;
export const FEEDBACK_RATING_MIN = 1;
export const FEEDBACK_RATING_MAX = 5;
export const FEEDBACK_QUERY_LIMIT = 100;
export const GMAIL_REGEX = /^[a-zA-Z0-9._%+\-]+@gmail\.com$/i;

export const APP_VERSION = '1.0.0';

export const KEY_FEEDBACK_CARD_DISMISSED = 'aqk_feedback_card_dismissed_v1';
const KEY_FEEDBACK_CACHE = 'aqk_feedback_reviews_cache_v1';
const KEY_DEVICE_ID = 'aqk_feedback_device_id_v1';
const KEY_EDIT_TOKEN = 'aqk_feedback_edit_token_v1';
const KEY_MY_REVIEW = 'aqk_feedback_my_review_v1';
const KEY_PENDING_OP = 'aqk_feedback_pending_v1';
const KEY_HELPFUL_IDS = 'aqk_feedback_helpful_ids_v1';
const KEY_REPORTED_IDS = 'aqk_feedback_reported_ids_v1';
const KEY_PRIVATE_EXISTS = 'aqk_feedback_private_exists_v1';

export interface FeedbackReview {
  id: string;
  name: string;
  rating: number;
  comment: string;
  helpfulCount: number;
  createdAtMs: number;
  updatedAtMs: number;
  isMine?: boolean;
  isPendingSync?: boolean;
}

export interface MySavedReview {
  id: string;
  name: string;
  email: string;
  phone: string;
  rating: number;
  comment: string;
  createdAtMs: number;
  updatedAtMs: number;
  pendingSync: boolean;
}

export interface SubmitFeedbackInput {
  name: string;
  email: string;
  phone?: string;
  rating: number;
  comment: string;
}

type PendingOp =
  | {
      type: 'upsert';
      name: string;
      email: string;
      phone: string;
      rating: number;
      comment: string;
      createdAtMs: number;
      updatedAtMs: number;
      isUpdate: boolean;
    }
  | {
      type: 'delete';
      updatedAtMs: number;
    };

export interface SubmitResult {
  status: 'synced' | 'queued';
  review: MySavedReview;
}

const BAD_WORDS = [
  'fuck', 'fucking', 'shit', 'bitch', 'bastard', 'asshole', 'idiot', 'stupid',
  'madarchod', 'behenchod', 'bhenchod', 'chutiya', 'chutia', 'gandu', 'gaandu',
  'harami', 'haraami', 'kutta', 'kutti', 'kamina', 'kamine', 'randi', 'kanjar',
  'bakwas', 'gand', 'loda', 'lauda', 'lund', 'bhosdike', 'bhosri', 'chodu',
  'zalil', 'laanti', 'lanat', 'suar', 'khotay', 'behoda', 'begairat',
  'گالی', 'حرامی', 'کتا', 'کمیہ', 'بکواس', 'لعنت', 'چوتیا', 'مادرچود', 'بہن چود',
];

function generateRandomHex(bytes: number): string {
  try {
    const arr = new Uint8Array(bytes);
    crypto.getRandomValues(arr);
    return Array.from(arr)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    return `${Date.now().toString(16)}${Math.random().toString(16).slice(2, 18)}`;
  }
}

export function getDeviceId(): string {
  try {
    const existing = localStorage.getItem(KEY_DEVICE_ID);
    if (existing && /^[a-zA-Z0-9_\-]{8,128}$/.test(existing)) {
      return existing;
    }
    const created = `dev_${generateRandomHex(12)}`;
    localStorage.setItem(KEY_DEVICE_ID, created);
    return created;
  } catch {
    return `dev_${generateRandomHex(12)}`;
  }
}

function getEditToken(): string {
  try {
    const existing = localStorage.getItem(KEY_EDIT_TOKEN);
    if (existing && /^[a-zA-Z0-9_\-]{16,128}$/.test(existing)) {
      return existing;
    }
    const created = `tok_${generateRandomHex(16)}`;
    localStorage.setItem(KEY_EDIT_TOKEN, created);
    return created;
  } catch {
    return `tok_${generateRandomHex(16)}`;
  }
}

export function getDeviceModelLabel(): string {
  try {
    const ua = navigator.userAgent || '';
    if (!ua) return 'Unknown Device';
    const androidMatch = ua.match(/Android\s([\d.]+);\s*([^;)]+)/i);
    if (androidMatch) {
      const model = androidMatch[2].replace(/\s*Build\/.*$/i, '').trim();
      return `Android ${androidMatch[1]} · ${model || 'Phone'}`.slice(0, 95);
    }
    if (/iPhone/i.test(ua)) return 'Apple iPhone';
    if (/iPad/i.test(ua)) return 'Apple iPad';
    if (/Windows/i.test(ua)) return 'Windows Browser';
    if (/Macintosh/i.test(ua)) return 'Mac Browser';
    if (/Linux/i.test(ua)) return 'Linux Browser';
    return ua.slice(0, 80);
  } catch {
    return 'Unknown Device';
  }
}

export function isValidGmailAddress(email: string): boolean {
  const clean = email.trim();
  return clean.length >= 11 && clean.length <= FEEDBACK_EMAIL_MAX && GMAIL_REGEX.test(clean);
}

export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function normalizeReviewText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function containsProfanity(text: string): boolean {
  const lower = text.toLowerCase();
  const normalized = normalizeReviewText(text);
  const words = new Set(normalized.split(' ').filter(Boolean));
  for (const bad of BAD_WORDS) {
    if (/[\u0600-\u06FF]/.test(bad)) {
      if (lower.includes(bad)) return true;
    } else if (words.has(bad) || normalized.includes(` ${bad} `)) {
      return true;
    } else if (bad.length >= 5 && lower.replace(/[\s.*_\-0-9]/g, '').includes(bad)) {
      return true;
    }
  }
  return false;
}

export function isFeedbackCardDismissed(): boolean {
  try {
    return localStorage.getItem(KEY_FEEDBACK_CARD_DISMISSED) === 'true';
  } catch {
    return false;
  }
}

export function dismissFeedbackCardForever(): void {
  try {
    localStorage.setItem(KEY_FEEDBACK_CARD_DISMISSED, 'true');
  } catch {
    // ignore storage errors
  }
}

export function loadMySavedReview(): MySavedReview | null {
  try {
    const raw = localStorage.getItem(KEY_MY_REVIEW);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as MySavedReview;
    if (
      parsed &&
      typeof parsed.id === 'string' &&
      typeof parsed.name === 'string' &&
      typeof parsed.rating === 'number' &&
      typeof parsed.comment === 'string'
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function saveMyReview(review: MySavedReview | null): void {
  try {
    if (!review) {
      localStorage.removeItem(KEY_MY_REVIEW);
    } else {
      localStorage.setItem(KEY_MY_REVIEW, JSON.stringify(review));
    }
  } catch {
    // ignore storage errors
  }
}

function loadPendingOp(): PendingOp | null {
  try {
    const raw = localStorage.getItem(KEY_PENDING_OP);
    if (!raw) return null;
    return JSON.parse(raw) as PendingOp;
  } catch {
    return null;
  }
}

function savePendingOp(op: PendingOp | null): void {
  try {
    if (!op) {
      localStorage.removeItem(KEY_PENDING_OP);
    } else {
      localStorage.setItem(KEY_PENDING_OP, JSON.stringify(op));
    }
  } catch {
    // ignore storage errors
  }
}

function hasPrivateDocFlag(): boolean {
  try {
    return localStorage.getItem(KEY_PRIVATE_EXISTS) === 'true';
  } catch {
    return false;
  }
}

function setPrivateDocFlag(exists: boolean): void {
  try {
    if (exists) localStorage.setItem(KEY_PRIVATE_EXISTS, 'true');
    else localStorage.removeItem(KEY_PRIVATE_EXISTS);
  } catch {
    // ignore storage errors
  }
}

export function hasPendingFeedbackSync(): boolean {
  return loadPendingOp() !== null;
}

export function loadHelpfulIds(): string[] {
  try {
    const raw = localStorage.getItem(KEY_HELPFUL_IDS);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function saveHelpfulIds(ids: string[]): void {
  try {
    localStorage.setItem(KEY_HELPFUL_IDS, JSON.stringify(Array.from(new Set(ids)).slice(0, 300)));
  } catch {
    // ignore
  }
}

export function loadReportedIds(): string[] {
  try {
    const raw = localStorage.getItem(KEY_REPORTED_IDS);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function saveReportedIds(ids: string[]): void {
  try {
    localStorage.setItem(KEY_REPORTED_IDS, JSON.stringify(Array.from(new Set(ids)).slice(0, 300)));
  } catch {
    // ignore
  }
}

export function loadCachedFeedbackReviews(): FeedbackReview[] {
  try {
    const raw = localStorage.getItem(KEY_FEEDBACK_CACHE);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is FeedbackReview =>
          item &&
          typeof item.id === 'string' &&
          typeof item.name === 'string' &&
          typeof item.rating === 'number' &&
          typeof item.comment === 'string' &&
          typeof item.createdAtMs === 'number'
      )
      .map((item) => ({
        ...item,
        helpfulCount: typeof item.helpfulCount === 'number' ? item.helpfulCount : 0,
        updatedAtMs: typeof item.updatedAtMs === 'number' ? item.updatedAtMs : item.createdAtMs,
      }));
  } catch {
    return [];
  }
}

function saveCachedFeedbackReviews(reviews: FeedbackReview[]): void {
  try {
    localStorage.setItem(KEY_FEEDBACK_CACHE, JSON.stringify(reviews.slice(0, FEEDBACK_QUERY_LIMIT)));
  } catch {
    // ignore storage errors
  }
}

function toTimestampMs(value: unknown): number {
  if (value && typeof (value as Timestamp).toMillis === 'function') {
    return (value as Timestamp).toMillis();
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  return Date.now();
}

function isNetworkError(error: unknown): boolean {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return true;
  const msg = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
  return (
    msg.includes('offline') ||
    msg.includes('unavailable') ||
    msg.includes('network') ||
    msg.includes('failed to fetch') ||
    msg.includes('timeout')
  );
}

export function subscribeToFeedbackReviews(
  onData: (reviews: FeedbackReview[]) => void,
  onError: (message: string) => void
): () => void {
  const myId = getDeviceId();
  const q = query(
    collection(db, FEEDBACK_COLLECTION),
    orderBy('createdAt', 'desc'),
    limit(FEEDBACK_QUERY_LIMIT)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: FeedbackReview[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        const createdMs = toTimestampMs(data.createdAt);
        const updatedMs = data.updatedAt ? toTimestampMs(data.updatedAt) : createdMs;
        return {
          id: docSnap.id,
          name: typeof data.name === 'string' ? data.name : 'Saliheen',
          rating:
            typeof data.rating === 'number'
              ? Math.min(FEEDBACK_RATING_MAX, Math.max(FEEDBACK_RATING_MIN, Math.round(data.rating)))
              : 5,
          comment: typeof data.comment === 'string' ? data.comment : '',
          helpfulCount:
            typeof data.helpfulCount === 'number' && Number.isFinite(data.helpfulCount)
              ? Math.max(0, Math.round(data.helpfulCount))
              : 0,
          createdAtMs: createdMs,
          updatedAtMs: updatedMs,
          isMine: docSnap.id === myId,
        };
      });

      // Keep local myReview synced if server has our review and no pending local op overrides it
      const pending = loadPendingOp();
      if (!pending) {
        const mineOnline = items.find((r) => r.id === myId);
        if (mineOnline) {
          const prev = loadMySavedReview();
          saveMyReview({
            id: myId,
            name: mineOnline.name,
            email: prev?.email ?? '',
            phone: prev?.phone ?? '',
            rating: mineOnline.rating,
            comment: mineOnline.comment,
            createdAtMs: mineOnline.createdAtMs,
            updatedAtMs: mineOnline.updatedAtMs,
            pendingSync: false,
          });
        }
      }

      saveCachedFeedbackReviews(items);
      onData(items);
    },
    (error) => {
      onError('Online reviews load nahi ho sake. Internet check karein.');
      try {
        handleFirestoreError(error, OperationType.LIST, FEEDBACK_COLLECTION);
      } catch {
        // already logged
      }
    }
  );
}

async function commitUpsertOnline(payload: {
  name: string;
  email: string;
  phone: string;
  rating: number;
  comment: string;
  isUpdate: boolean;
}): Promise<void> {
  const deviceId = getDeviceId();
  const editToken = getEditToken();
  const publicRef = doc(db, FEEDBACK_COLLECTION, deviceId);
  const privateRef = doc(db, FEEDBACK_PRIVATE_COLLECTION, deviceId);

  const existingPublic = await getDoc(publicRef);
  const batch = writeBatch(db);
  const deviceModel = getDeviceModelLabel();

  if (existingPublic.exists()) {
    // Update existing single review (1 device = 1 review)
    batch.update(publicRef, {
      name: payload.name,
      rating: payload.rating,
      comment: payload.comment,
      updatedAt: serverTimestamp(),
    });
    batch.update(privateRef, {
      email: payload.email,
      phone: payload.phone,
      appVersion: APP_VERSION,
      deviceModel,
      deleted: false,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    setPrivateDocFlag(true);
    return;
  }

  // First-time create (or re-create after previous deletion)
  if (hasPrivateDocFlag()) {
    batch.update(privateRef, {
      email: payload.email,
      phone: payload.phone,
      appVersion: APP_VERSION,
      deviceModel,
      deleted: false,
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.set(privateRef, {
      email: payload.email,
      phone: payload.phone,
      appVersion: APP_VERSION,
      deviceModel,
      editToken,
      deleted: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  batch.set(publicRef, {
    name: payload.name,
    rating: payload.rating,
    comment: payload.comment,
    helpfulCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    setPrivateDocFlag(true);
  } catch (err) {
    // Fallback if private doc already existed in Firestore while localStorage flag was cleared
    if (!hasPrivateDocFlag() && !isNetworkError(err)) {
      const retryBatch = writeBatch(db);
      retryBatch.update(privateRef, {
        email: payload.email,
        phone: payload.phone,
        appVersion: APP_VERSION,
        deviceModel,
        deleted: false,
        updatedAt: serverTimestamp(),
      });
      retryBatch.set(publicRef, {
        name: payload.name,
        rating: payload.rating,
        comment: payload.comment,
        helpfulCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await retryBatch.commit();
      setPrivateDocFlag(true);
      return;
    }
    throw err;
  }
}

async function commitDeleteOnline(): Promise<void> {
  const deviceId = getDeviceId();
  const publicRef = doc(db, FEEDBACK_COLLECTION, deviceId);
  const privateRef = doc(db, FEEDBACK_PRIVATE_COLLECTION, deviceId);

  const batch = writeBatch(db);
  batch.update(privateRef, {
    deleted: true,
    updatedAt: serverTimestamp(),
  });
  batch.delete(publicRef);
  await batch.commit();
}

export async function flushPendingFeedback(): Promise<'synced' | 'none' | 'offline'> {
  const pending = loadPendingOp();
  if (!pending) return 'none';
  if (typeof navigator !== 'undefined' && !navigator.onLine) return 'offline';

  try {
    if (pending.type === 'upsert') {
      await commitUpsertOnline({
        name: pending.name,
        email: pending.email,
        phone: pending.phone,
        rating: pending.rating,
        comment: pending.comment,
        isUpdate: pending.isUpdate,
      });
      const current = loadMySavedReview();
      if (current) {
        saveMyReview({ ...current, pendingSync: false });
      }
      savePendingOp(null);
      return 'synced';
    }

    await commitDeleteOnline();
    savePendingOp(null);
    return 'synced';
  } catch (err) {
    if (isNetworkError(err)) return 'offline';
    return 'offline';
  }
}

export async function submitFeedbackReview(
  input: SubmitFeedbackInput,
  existingReviews: FeedbackReview[] = []
): Promise<SubmitResult> {
  const deviceId = getDeviceId();
  const cleanName = input.name.trim().slice(0, FEEDBACK_NAME_MAX);
  const cleanEmail = input.email.trim().toLowerCase().slice(0, FEEDBACK_EMAIL_MAX);
  const cleanPhone = (input.phone ?? '').trim().slice(0, FEEDBACK_PHONE_MAX);
  const cleanComment = input.comment.trim().slice(0, FEEDBACK_COMMENT_MAX);
  const cleanRating = Math.round(input.rating);

  if (cleanRating < FEEDBACK_RATING_MIN || cleanRating > FEEDBACK_RATING_MAX) {
    throw new Error('Baraye meharbani pehle stars select karein.');
  }
  if (cleanName.length < FEEDBACK_NAME_MIN) {
    throw new Error('Baraye meharbani apna poora naam likhen.');
  }
  if (!isValidGmailAddress(cleanEmail)) {
    throw new Error('Sahi Gmail likhen');
  }
  const words = cleanComment.split(/\s+/).filter(Boolean);
  if (words.length < FEEDBACK_COMMENT_MIN_WORDS || cleanComment.length < FEEDBACK_COMMENT_MIN) {
    throw new Error('Kam se kam 3 lafz likhna lazmi hai.');
  }
  if (containsProfanity(cleanName) || containsProfanity(cleanComment)) {
    throw new Error('Meharbani karke achhe alfaaz likhen');
  }

  // Block repeated identical-word spam (e.g. "good good good")
  const uniqueWords = new Set(words.map((w) => normalizeReviewText(w)).filter(Boolean));
  if (uniqueWords.size < 2) {
    throw new Error('Meharbani karke sahi aur mufeed raaye likhen.');
  }

  // Block copy-paste duplicate review matching another user's comment
  const normComment = normalizeReviewText(cleanComment);
  const duplicateOther = existingReviews.some(
    (r) => r.id !== deviceId && normalizeReviewText(r.comment) === normComment
  );
  if (duplicateOther) {
    throw new Error('Ye raaye pehle se maujood hai. Apni alag raaye likhen.');
  }

  const prevMine = loadMySavedReview();
  const isUpdate = prevMine !== null;
  const nowMs = Date.now();
  const saved: MySavedReview = {
    id: deviceId,
    name: cleanName,
    email: cleanEmail,
    phone: cleanPhone,
    rating: cleanRating,
    comment: cleanComment,
    createdAtMs: prevMine?.createdAtMs ?? nowMs,
    updatedAtMs: nowMs,
    pendingSync: false,
  };

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    saved.pendingSync = true;
    saveMyReview(saved);
    savePendingOp({
      type: 'upsert',
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      rating: cleanRating,
      comment: cleanComment,
      createdAtMs: saved.createdAtMs,
      updatedAtMs: nowMs,
      isUpdate,
    });
    dismissFeedbackCardForever();
    return { status: 'queued', review: saved };
  }

  try {
    await commitUpsertOnline({
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      rating: cleanRating,
      comment: cleanComment,
      isUpdate,
    });
    saveMyReview(saved);
    savePendingOp(null);
    dismissFeedbackCardForever();
    return { status: 'synced', review: saved };
  } catch (error) {
    if (isNetworkError(error)) {
      saved.pendingSync = true;
      saveMyReview(saved);
      savePendingOp({
        type: 'upsert',
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        rating: cleanRating,
        comment: cleanComment,
        createdAtMs: saved.createdAtMs,
        updatedAtMs: nowMs,
        isUpdate,
      });
      dismissFeedbackCardForever();
      return { status: 'queued', review: saved };
    }
    handleFirestoreError(error, isUpdate ? OperationType.UPDATE : OperationType.CREATE, FEEDBACK_COLLECTION);
  }
}

export async function deleteMyFeedbackReview(): Promise<'synced' | 'queued'> {
  saveMyReview(null);

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    savePendingOp({ type: 'delete', updatedAtMs: Date.now() });
    return 'queued';
  }

  try {
    await commitDeleteOnline();
    savePendingOp(null);
    return 'synced';
  } catch (error) {
    if (isNetworkError(error)) {
      savePendingOp({ type: 'delete', updatedAtMs: Date.now() });
      return 'queued';
    }
    handleFirestoreError(error, OperationType.DELETE, FEEDBACK_COLLECTION);
  }
}

export async function markReviewHelpful(reviewId: string): Promise<boolean> {
  const voterId = getDeviceId();
  if (reviewId === voterId) return false;
  const current = loadHelpfulIds();
  if (current.includes(reviewId)) return false;

  saveHelpfulIds([...current, reviewId]);
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, FEEDBACK_COLLECTION, reviewId, 'helpful', voterId), {
      voterId,
      createdAt: serverTimestamp(),
    });
    batch.update(doc(db, FEEDBACK_COLLECTION, reviewId), {
      helpfulCount: increment(1),
    });
    await batch.commit();
    return true;
  } catch {
    // Keep optimistic rollback only on real rejection (offline keeps local mark cleanly)
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      saveHelpfulIds(current);
      return false;
    }
    return true;
  }
}

export async function reportReviewInappropriate(reviewId: string): Promise<boolean> {
  const reporterId = getDeviceId();
  if (reviewId === reporterId) return false;
  const current = loadReportedIds();
  if (current.includes(reviewId)) return false;

  saveReportedIds([...current, reviewId]);
  try {
    await setDoc(doc(db, FEEDBACK_COLLECTION, reviewId, 'reports', reporterId), {
      reporterId,
      reason: 'inappropriate',
      createdAt: serverTimestamp(),
    });
    return true;
  } catch {
    return true;
  }
}

export function formatFeedbackDate(ms: number): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(ms));
  } catch {
    return '';
  }
}
