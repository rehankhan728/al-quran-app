import { type FormEvent, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Loader2, MessageSquareText, Star, User } from 'lucide-react';
import {
  FEEDBACK_COMMENT_MAX,
  FEEDBACK_NAME_MAX,
  formatFeedbackDate,
  loadCachedFeedbackReviews,
  subscribeToFeedbackReviews,
  submitFeedbackReview,
  type FeedbackReview,
} from '../services/feedbackService';

interface RatingFeedbackViewProps {
  onClose: () => void;
  onReviewSubmitted: () => void;
}

const RATING_LABELS: Record<number, string> = {
  1: 'Behtar karein',
  2: 'Theek hai',
  3: 'Acha hai',
  4: 'Bohot acha',
  5: 'Shandar!',
};

function StarRow({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' }) {
  const cls = size === 'md' ? 'h-5 w-5' : 'h-3.5 w-3.5';
  return (
    <div className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          className={`${cls} ${
            value <= rating
              ? 'fill-[#f4d474] text-[#f4d474]'
              : 'text-[#e5c158]/30'
          }`}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

export function RatingFeedbackView({
  onClose,
  onReviewSubmitted,
}: RatingFeedbackViewProps) {
  const [reviews, setReviews] = useState<FeedbackReview[]>(() =>
    loadCachedFeedbackReviews()
  );
  const [loadingList, setLoadingList] = useState(true);
  const [listError, setListError] = useState<string | null>(null);

  const [rating, setRating] = useState(0);
  const [name, setName] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToFeedbackReviews(
      (items) => {
        setReviews(items);
        setLoadingList(false);
        setListError(null);
      },
      (msg) => {
        setLoadingList(false);
        setListError(msg);
      }
    );
    return () => unsubscribe();
  }, []);

  const stats = useMemo(() => {
    const count = reviews.length;
    if (count === 0) {
      return { average: 0, count: 0, label: '0.0' };
    }
    const sum = reviews.reduce((acc, item) => acc + item.rating, 0);
    const avg = sum / count;
    return { average: avg, count, label: avg.toFixed(1) };
  }, [reviews]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmittedSuccess(false);

    if (rating < 1 || rating > 5) {
      setSubmitError('Baraye meharbani pehle stars select karein.');
      return;
    }
    if (!name.trim()) {
      setSubmitError('Baraye meharbani apna naam likhen.');
      return;
    }
    if (!comment.trim()) {
      setSubmitError('Baraye meharbani apni raaye likhen.');
      return;
    }

    setSubmitting(true);
    try {
      await submitFeedbackReview({ name, rating, comment });
      setSubmittedSuccess(true);
      setRating(0);
      setName('');
      setComment('');
      onReviewSubmitted();
    } catch (err) {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setSubmitError('Internet band hai. Net on karke dobara koshish karein.');
      } else if (err instanceof Error && err.message.startsWith('Baraye meharbani')) {
        setSubmitError(err.message);
      } else {
        setSubmitError('Raaye save nahi ho saki. Thodi dair baad dobara koshish karein.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Rating aur Feedback"
      className="fixed inset-0 z-50 overflow-y-auto dt-page text-[var(--dt-text)] transition-colors"
    >
      <div className="mx-auto flex min-h-screen max-w-lg flex-col px-4 py-6 pb-12">
        {/* Header */}
        <header className="mb-5 flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            aria-label="Wapas jayein"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#e5c158]/30 bg-[#0b3124] text-[#e5c158] hover:bg-[#114231] cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-bold tracking-tight text-white">
              Rating aur Feedback
            </h1>
            <p className="mt-0.5 text-xs text-[#e5c158]/90">
              Apni raaye sab ke saath share karein
            </p>
          </div>
        </header>

        {/* Top Average Rating Summary Card */}
        <section className="relative overflow-hidden rounded-2xl border border-[var(--dt-accent-border)] dt-player-bar p-5 shadow-[0_8px_24px_rgba(0,0,0,0.3)] ring-1 ring-inset ring-[var(--dt-border)]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-xs font-medium text-[#e8d59a]">
                Kul Average Rating
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-4xl font-bold tracking-tight text-[#f4d474] tabular-nums">
                  {stats.label}
                </span>
                <span className="text-sm font-medium text-emerald-200/75">/ 5</span>
              </div>
              <div className="mt-2">
                <StarRow rating={Math.round(stats.average)} size="md" />
              </div>
            </div>

            <div className="flex flex-col items-end text-right">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#d4af37]/75 bg-[#062419] text-[#f4d474] shadow-sm">
                <Star className="h-6 w-6 fill-[#f4d474]" aria-hidden="true" />
              </div>
              <div className="mt-2.5 text-xs font-semibold text-white tabular-nums">
                {stats.count === 0
                  ? 'Abhi koi rating nahi'
                  : `${stats.count} logon ne rate kiya`}
              </div>
            </div>
          </div>
        </section>

        {/* Submit Rating & Comment Form */}
        <section className="mt-5 rounded-2xl border border-[#e5c158]/25 bg-[#0b3124] p-5 shadow-md">
          <h2 className="text-base font-bold text-[#f4d474]">Apni Rating Dein</h2>
          <p className="mt-0.5 text-xs text-emerald-100/75">
            Stars par tap karein aur apni raaye likhen
          </p>

          {submittedSuccess && (
            <div
              role="status"
              className="mt-4 flex items-center gap-2.5 rounded-xl border border-[#f4d474]/60 bg-[#114c37] px-4 py-3 text-sm font-bold text-[#f7e2a0]"
            >
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#f4d474]" aria-hidden="true" />
              <span>JazakAllah! Aap ki raaye mil gayi</span>
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} className="mt-4 space-y-4">
            {/* 5 Tappable Stars */}
            <div className="rounded-xl border border-[#e5c158]/20 bg-[#07241a] px-3 py-3.5 text-center">
              <div className="flex items-center justify-center gap-2">
                {[1, 2, 3, 4, 5].map((value) => {
                  const active = value <= rating;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => {
                        setRating(value);
                        setSubmitError(null);
                      }}
                      aria-label={`${value} star${value > 1 ? 's' : ''}`}
                      aria-pressed={active}
                      className="rounded-xl p-1.5 transition-transform active:scale-90 hover:scale-110 cursor-pointer"
                    >
                      <Star
                        className={`h-8 w-8 transition-colors ${
                          active
                            ? 'fill-[#f4d474] text-[#f4d474]'
                            : 'text-[#e5c158]/35'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
              <p className="mt-1.5 text-xs font-medium text-[#e8d59a]">
                {rating > 0 ? RATING_LABELS[rating] : 'Star select karein'}
              </p>
            </div>

            {/* Name Input */}
            <div>
              <label
                htmlFor="feedback-name"
                className="mb-1.5 block text-xs font-semibold text-emerald-100/90"
              >
                Aap ka Naam
              </label>
              <div className="relative">
                <User
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#e5c158]/80"
                  aria-hidden="true"
                />
                <input
                  id="feedback-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setSubmitError(null);
                  }}
                  maxLength={FEEDBACK_NAME_MAX}
                  placeholder="Apna naam likhen..."
                  className="h-11 w-full rounded-xl border border-[#e5c158]/25 bg-[#07241a] pl-10 pr-3.5 text-sm text-white placeholder:text-emerald-200/45 focus:border-[#e5c158] focus:outline-none"
                />
              </div>
            </div>

            {/* Comment Box */}
            <div>
              <label
                htmlFor="feedback-comment"
                className="mb-1.5 block text-xs font-semibold text-emerald-100/90"
              >
                Aap ki Raaye
              </label>
              <textarea
                id="feedback-comment"
                rows={3}
                value={comment}
                onChange={(e) => {
                  setComment(e.target.value);
                  setSubmitError(null);
                }}
                maxLength={FEEDBACK_COMMENT_MAX}
                placeholder="Apni raaye likhen..."
                className="w-full resize-none rounded-xl border border-[#e5c158]/25 bg-[#07241a] px-3.5 py-2.5 text-sm text-white placeholder:text-emerald-200/45 focus:border-[#e5c158] focus:outline-none"
              />
              <div className="mt-1 text-right text-[11px] text-emerald-200/55 tabular-nums">
                {comment.length}/{FEEDBACK_COMMENT_MAX}
              </div>
            </div>

            {submitError && (
              <p className="rounded-xl border border-rose-400/45 bg-rose-950/60 px-3 py-2 text-xs font-medium text-rose-200">
                {submitError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-[#e5c158]/60 bg-gradient-to-r from-[#137a55] to-[#0c5c3f] px-4 text-sm font-bold text-white shadow-md transition-all hover:from-[#178f64] hover:to-[#0f6e4c] disabled:opacity-60 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Bheja ja raha hai...
                </>
              ) : (
                'Feedback Bhejen'
              )}
            </button>
          </form>
        </section>

        {/* Public Reviews List */}
        <section className="mt-6 flex-1 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#f4d474]">
              <MessageSquareText className="h-4 w-4" aria-hidden="true" />
              Logon ki Raaye
            </h2>
            {reviews.length > 0 && (
              <span className="text-xs font-medium text-emerald-200/75 tabular-nums">
                {reviews.length} reviews
              </span>
            )}
          </div>

          {listError && (
            <p className="rounded-xl border border-amber-400/35 bg-amber-950/50 px-3.5 py-2.5 text-xs text-amber-200">
              {listError}
            </p>
          )}

          {loadingList && reviews.length === 0 ? (
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-[#e5c158]/15 bg-[#0b3124] px-4 py-8 text-sm text-emerald-100/80">
              <Loader2 className="h-4 w-4 animate-spin text-[#f4d474]" aria-hidden="true" />
              Reviews load ho rahe hain...
            </div>
          ) : reviews.length === 0 ? (
            <div className="rounded-2xl border border-[#e5c158]/15 bg-[#0b3124] px-4 py-8 text-center text-sm text-emerald-100/75">
              Abhi tak koi raaye maujood nahi. Pehli raaye aap dein!
            </div>
          ) : (
            <div className="space-y-2.5">
              {reviews.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-[#e5c158]/20 bg-[#0b3124] p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-white">
                        {item.name}
                      </div>
                      <div className="mt-1">
                        <StarRow rating={item.rating} />
                      </div>
                    </div>
                    <time className="shrink-0 text-[11px] font-medium text-[#e8d59a]/80">
                      {formatFeedbackDate(item.createdAtMs)}
                    </time>
                  </div>
                  <p className="mt-2.5 whitespace-pre-wrap break-words text-sm leading-relaxed text-emerald-50/90">
                    {item.comment}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
