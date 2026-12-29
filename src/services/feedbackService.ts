import {
  addDoc,
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  type Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';

export const FEEDBACK_COLLECTION = 'feedback';
export const FEEDBACK_NAME_MIN = 1;
export const FEEDBACK_NAME_MAX = 60;
export const FEEDBACK_COMMENT_MIN = 1;
export const FEEDBACK_COMMENT_MAX = 500;
export const FEEDBACK_RATING_MIN = 1;
export const FEEDBACK_RATING_MAX = 5;
export const FEEDBACK_QUERY_LIMIT = 100;

export const KEY_FEEDBACK_CARD_DISMISSED = 'aqk_feedback_card_dismissed_v1';
const KEY_FEEDBACK_CACHE = 'aqk_feedback_reviews_cache_v1';

export interface FeedbackReview {
  id: string;
  name: string;
  rating: number;
  comment: string;
  createdAtMs: number;
}

export interface SubmitFeedbackInput {
  name: string;
  rating: number;
  comment: string;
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

export function loadCachedFeedbackReviews(): FeedbackReview[] {
  try {
    const raw = localStorage.getItem(KEY_FEEDBACK_CACHE);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is FeedbackReview =>
        item &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.rating === 'number' &&
        typeof item.comment === 'string' &&
        typeof item.createdAtMs === 'number'
    );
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

export function subscribeToFeedbackReviews(
  onData: (reviews: FeedbackReview[]) => void,
  onError: (message: string) => void
): () => void {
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
        return {
          id: docSnap.id,
          name: typeof data.name === 'string' ? data.name : 'Saliheen',
          rating:
            typeof data.rating === 'number'
              ? Math.min(FEEDBACK_RATING_MAX, Math.max(FEEDBACK_RATING_MIN, Math.round(data.rating)))
              : 5,
          comment: typeof data.comment === 'string' ? data.comment : '',
          createdAtMs: toTimestampMs(data.createdAt),
        };
      });
      saveCachedFeedbackReviews(items);
      onData(items);
    },
    (error) => {
      onError('Online reviews load nahi ho sake. Internet check karein.');
      try {
        handleFirestoreError(error, OperationType.LIST, FEEDBACK_COLLECTION);
      } catch {
        // Error already logged with structured FirestoreErrorInfo
      }
    }
  );
}

export async function submitFeedbackReview(input: SubmitFeedbackInput): Promise<void> {
  const cleanName = input.name.trim().slice(0, FEEDBACK_NAME_MAX);
  const cleanComment = input.comment.trim().slice(0, FEEDBACK_COMMENT_MAX);
  const cleanRating = Math.round(input.rating);

  if (cleanName.length < FEEDBACK_NAME_MIN) {
    throw new Error('Baraye meharbani apna naam likhen.');
  }
  if (cleanRating < FEEDBACK_RATING_MIN || cleanRating > FEEDBACK_RATING_MAX) {
    throw new Error('Baraye meharbani 1 se 5 stars select karein.');
  }
  if (cleanComment.length < FEEDBACK_COMMENT_MIN) {
    throw new Error('Baraye meharbani apni raaye likhen.');
  }

  try {
    await addDoc(collection(db, FEEDBACK_COLLECTION), {
      name: cleanName,
      rating: cleanRating,
      comment: cleanComment,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, FEEDBACK_COLLECTION);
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
