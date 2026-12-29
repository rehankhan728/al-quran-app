import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  Flag,
  Loader2,
  Mail,
  MessageSquareText,
  Pencil,
  Phone,
  Star,
  ThumbsUp,
  Trash2,
  User,
  WifiOff,
} from 'lucide-react';
import {
  countWords,
  deleteMyFeedbackReview,
  FEEDBACK_COMMENT_MAX,
  FEEDBACK_COMMENT_MIN_WORDS,
  FEEDBACK_EMAIL_MAX,
  FEEDBACK_NAME_MAX,
  FEEDBACK_PHONE_MAX,
  flushPendingFeedback,
  formatFeedbackDate,
  getDeviceId,
  hasPendingFeedbackSync,
  isValidGmailAddress,
  loadCachedFeedbackReviews,
  loadHelpfulIds,
  loadMySavedReview,
  loadReportedIds,
  markReviewHelpful,
  type MySavedReview,
  reportReviewInappropriate,
  submitFeedbackReview,
  subscribeToFeedbackReviews,
  type FeedbackReview,
} from '../services/feedbackService';

interface RatingFeedbackViewProps {
  onClose: () => void;
  onReviewSubmitted: () => void;
}

function getNameInitial(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return 'A';
  return trimmed.charAt(0).toUpperCase();
}

function StarRow({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' }) {
  const cls = size === 'md' ? 'h-5 w-5' : 'h-3.5 w-3.5';
  return (
    <div className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          className={`${cls} ${
            value <= rating
              ? 'fill-[#f6d878] text-[#f6d878]'
              : 'text-[#d4af37]/30'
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
  const formRef = useRef<HTMLElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const myDeviceId = useMemo(() => getDeviceId(), []);

  const [reviews, setReviews] = useState<FeedbackReview[]>(() =>
    loadCachedFeedbackReviews()
  );
  const [myReview, setMyReview] = useState<MySavedReview | null>(() =>
    loadMySavedReview()
  );
  const [loadingList, setLoadingList] = useState(true);
  const [listError, setListError] = useState<string | null>(null);
  const [hasPending, setHasPending] = useState<boolean>(() => hasPendingFeedbackSync());

  const [helpfulIds, setHelpfulIds] = useState<string[]>(() => loadHelpfulIds());
  const [reportedIds, setReportedIds] = useState<string[]>(() => loadReportedIds());
  const [confirmDeleteMine, setConfirmDeleteMine] = useState(false);
  const [deletingMine, setDeletingMine] = useState(false);

  // Pre-fill form with existing saved review so stars STAY FILLED and user can edit easily
  const [rating, setRating] = useState<number>(() => loadMySavedReview()?.rating ?? 0);
  const [name, setName] = useState<string>(() => loadMySavedReview()?.name ?? '');
  const [email, setEmail] = useState<string>(() => loadMySavedReview()?.email ?? '');
  const [emailTouched, setEmailTouched] = useState(false);
  const [phone, setPhone] = useState<string>(() => loadMySavedReview()?.phone ?? '');
  const [comment, setComment] = useState<string>(() => loadMySavedReview()?.comment ?? '');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ kind: 'success' | 'queued' | 'deleted'; text: string } | null>(null);

  // Auto-flush offline queue on mount and whenever internet reconnects
  useEffect(() => {
    const tryFlush = async () => {
      const res = await flushPendingFeedback();
      if (res === 'synced') {
        const refreshed = loadMySavedReview();
        setMyReview(refreshed);
        setHasPending(false);
        if (refreshed) {
          setStatusMessage({
            kind: 'success',
            text: 'JazakAllah! Aap ki offline save ki hui raaye bhej di gayi.',
          });
        }
      }
    };
    void tryFlush();

    const onOnline = () => {
      void tryFlush();
    };
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, []);

  // Subscribe to shared Firestore reviews
  useEffect(() => {
    const unsubscribe = subscribeToFeedbackReviews(
      (items) => {
        setReviews(items);
        setLoadingList(false);
        setListError(null);

        // If server has our review and nothing is pending locally, keep stars/state in sync
        if (!hasPendingFeedbackSync()) {
          const mineOnline = items.find((item) => item.id === myDeviceId);
          if (mineOnline) {
            const localSaved = loadMySavedReview();
            const synced: MySavedReview = {
              id: myDeviceId,
              name: mineOnline.name,
              email: localSaved?.email ?? '',
              phone: localSaved?.phone ?? '',
              rating: mineOnline.rating,
              comment: mineOnline.comment,
              createdAtMs: mineOnline.createdAtMs,
              updatedAtMs: mineOnline.updatedAtMs,
              pendingSync: false,
            };
            setMyReview(synced);
            setRating((prev) => (prev === 0 ? mineOnline.rating : prev));
            setName((prev) => (prev === '' ? mineOnline.name : prev));
            setComment((prev) => (prev === '' ? mineOnline.comment : prev));
          }
        }
      },
      (msg) => {
        setLoadingList(false);
        setListError(msg);
      }
    );
    return () => unsubscribe();
  }, [myDeviceId]);

  // Merge reviews uniquely (1 per deviceId) and ALWAYS pin user's own review at the very top
  const displayedReviews = useMemo(() => {
    const map = new Map<string, FeedbackReview>();
    for (const r of reviews) {
      map.set(r.id, { ...r, isMine: r.id === myDeviceId });
    }
    if (myReview) {
      const existing = map.get(myDeviceId);
      map.set(myDeviceId, {
        id: myDeviceId,
        name: myReview.name,
        rating: myReview.rating,
        comment: myReview.comment,
        helpfulCount: existing?.helpfulCount ?? 0,
        createdAtMs: myReview.createdAtMs,
        updatedAtMs: myReview.updatedAtMs,
        isMine: true,
        isPendingSync: myReview.pendingSync,
      });
    } else if (hasPending) {
      // Pending delete hides my review locally right away
      map.delete(myDeviceId);
    }

    const list = Array.from(map.values());
    list.sort((a, b) => {
      if (a.isMine && !b.isMine) return -1;
      if (!a.isMine && b.isMine) return 1;
      return b.createdAtMs - a.createdAtMs;
    });
    return list;
  }, [reviews, myReview, myDeviceId, hasPending]);

  // Accurate unique-device stats (1 device counted ONLY ONCE)
  const stats = useMemo(() => {
    const count = displayedReviews.length;
    if (count === 0) {
      return { average: 0, count: 0, label: '0.0' };
    }
    const sum = displayedReviews.reduce((acc, item) => acc + item.rating, 0);
    const avg = sum / count;
    return { average: avg, count, label: avg.toFixed(1) };
  }, [displayedReviews]);

  const wordCount = countWords(comment);
  const emailInvalid = emailTouched && email.trim().length > 0 && !isValidGmailAddress(email);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setStatusMessage(null);
    setEmailTouched(true);

    if (rating < 1 || rating > 5) {
      setSubmitError('Baraye meharbani pehle stars select karein.');
      return;
    }
    if (name.trim().length < 2) {
      setSubmitError('Baraye meharbani apna poora naam likhen.');
      return;
    }
    if (!isValidGmailAddress(email)) {
      setSubmitError('Sahi Gmail likhen');
      return;
    }
    if (wordCount < FEEDBACK_COMMENT_MIN_WORDS) {
      setSubmitError('Kam se kam 3 lafz likhna lazmi hai.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitFeedbackReview(
        { name, email, phone, rating, comment },
        displayedReviews
      );
      setMyReview(result.review);
      setRating(result.review.rating); // Keep stars FILLED in gold!
      setName(result.review.name);
      setEmail(result.review.email);
      setPhone(result.review.phone);
      setComment(result.review.comment);

      if (result.status === 'queued') {
        setHasPending(true);
        setStatusMessage({
          kind: 'queued',
          text: 'Internet aane par bhej di jayegi',
        });
      } else {
        setHasPending(false);
        setStatusMessage({
          kind: 'success',
          text: myReview
            ? 'JazakAllah! Aap ki rating update ho gayi.'
            : 'JazakAllah! Aap ki raaye mil gayi.',
        });
      }
      onReviewSubmitted();
    } catch (err) {
      const message = err instanceof Error ? err.message : '';
      if (
        message === 'Sahi Gmail likhen' ||
        message === 'Meharbani karke achhe alfaaz likhen' ||
        message.startsWith('Baraye meharbani') ||
        message.startsWith('Kam se kam') ||
        message.startsWith('Meharbani') ||
        message.startsWith('Ye raaye')
      ) {
        setSubmitError(message);
      } else {
        setSubmitError('Raaye save nahi ho saki. Thodi dair baad dobara koshish karein.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditMine = () => {
    if (!myReview) return;
    setRating(myReview.rating);
    setName(myReview.name);
    setEmail(myReview.email);
    setPhone(myReview.phone);
    setComment(myReview.comment);
    setSubmitError(null);
    setStatusMessage(null);
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => nameInputRef.current?.focus(), 250);
  };

  const handleConfirmDeleteMine = async () => {
    setDeletingMine(true);
    setSubmitError(null);
    try {
      const res = await deleteMyFeedbackReview();
      setMyReview(null);
      setConfirmDeleteMine(false);
      setRating(0);
      setComment('');
      setHasPending(res === 'queued');
      setStatusMessage({
        kind: res === 'queued' ? 'queued' : 'deleted',
        text:
          res === 'queued'
            ? 'Internet aane par hata di jayegi'
            : 'Aap ki raaye hata di gayi.',
      });
    } catch {
      setSubmitError('Raaye hatayi nahi ja saki. Dobara koshish karein.');
    } finally {
      setDeletingMine(false);
    }
  };

  const handleHelpfulClick = async (reviewId: string) => {
    if (helpfulIds.includes(reviewId) || reviewId === myDeviceId) return;
    setHelpfulIds((prev) => [...prev, reviewId]);
    setReviews((prev) =>
      prev.map((r) => (r.id === reviewId ? { ...r, helpfulCount: r.helpfulCount + 1 } : r))
    );
    const ok = await markReviewHelpful(reviewId);
    if (!ok) {
      setHelpfulIds((prev) => prev.filter((id) => id !== reviewId));
      setReviews((prev) =>
        prev.map((r) =>
          r.id === reviewId ? { ...r, helpfulCount: Math.max(0, r.helpfulCount - 1) } : r
        )
      );
    }
  };

  const handleReportClick = async (reviewId: string) => {
    if (reportedIds.includes(reviewId) || reviewId === myDeviceId) return;
    setReportedIds((prev) => [...prev, reviewId]);
    await reportReviewInappropriate(reviewId);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Rating aur Feedback"
      className="fixed inset-0 z-50 overflow-y-auto bg-[#060605] text-[#f9f2dc]"
    >
      {/* Ambient Kala + Sunehra Starry Background */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,#2a2008_0%,#0f0c05_42%,#050504_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_10%,rgba(246,216,120,0.5)_0,transparent_1.4px),radial-gradient(circle_at_80%_14%,rgba(246,216,120,0.45)_0,transparent_1.3px),radial-gradient(circle_at_55%_5%,rgba(246,216,120,0.4)_0,transparent_1.2px)]" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-screen max-w-lg flex-col px-4 pt-[max(env(safe-area-inset-top,0px),18px)] pb-14">
        {/* Header */}
        <header className="mb-5 flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            aria-label="Wapas jayein"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#d4af37]/75 bg-[#0e0c08] text-[#f2cf66] shadow-[0_0_12px_rgba(212,175,55,0.2)] hover:border-[#f6d878] hover:bg-[#1a1509] cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" strokeWidth={2.4} />
          </button>
          <div className="min-w-0">
            <h1 className="truncate font-serif text-2xl font-bold tracking-tight text-[#f6d878]">
              Rating aur Feedback
            </h1>
            <p className="mt-0.5 text-xs text-[#cbb883]">
              Apni raaye sab ke saath share karein
            </p>
          </div>
        </header>

        {/* Top Average Rating Summary Card (Unique Devices Only) */}
        <section className="relative overflow-hidden rounded-2xl border border-[#d4af37]/55 bg-gradient-to-br from-[#191408] via-[#100d07] to-[#1a1408] p-5 shadow-[0_8px_28px_rgba(0,0,0,0.65)]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-xs font-medium text-[#d8c488]">
                Kul Average Rating
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-serif text-4xl font-bold tracking-tight text-[#f6d878] tabular-nums">
                  {stats.label}
                </span>
                <span className="text-sm font-medium text-[#b8a572]">/ 5</span>
              </div>
              <div className="mt-2">
                <StarRow rating={Math.round(stats.average)} size="md" />
              </div>
            </div>

            <div className="flex flex-col items-end text-right">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#f2cf66]/70 bg-[#0b0905] text-[#f6d878] shadow-[0_0_16px_rgba(242,207,102,0.22)]">
                <Star className="h-6 w-6 fill-[#f6d878]" aria-hidden="true" />
              </div>
              <div className="mt-2.5 text-xs font-semibold text-[#fff6dc] tabular-nums">
                {stats.count === 0
                  ? 'Abhi koi rating nahi'
                  : `${stats.count} logon ne rate kiya`}
              </div>
            </div>
          </div>
        </section>

        {/* Play Store Style Rating & Feedback Form */}
        <section
          ref={formRef}
          className="mt-5 rounded-2xl border border-[#d4af37]/45 bg-gradient-to-b from-[#13100a] to-[#0d0b07] p-5 shadow-[0_8px_24px_rgba(0,0,0,0.55)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-lg font-bold text-[#f6d878]">
                {myReview ? 'Aap ne rating di hui hai' : 'Apni Rating Dein'}
              </h2>
              <p className="mt-0.5 text-xs text-[#c7b278]">
                {myReview
                  ? 'Aap apni rating ya raaye yahan se badal sakte hain'
                  : 'Stars par tap karein aur apni raaye likhen'}
              </p>
            </div>
            {myReview && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#f2cf66]/60 bg-[#221b09] px-2.5 py-1 text-[10px] font-bold text-[#f6d878]">
                <Check className="h-3 w-3 stroke-[3]" />
                Saved
              </span>
            )}
          </div>

          {statusMessage && (
            <div
              role="status"
              className={`mt-4 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-bold ${
                statusMessage.kind === 'queued'
                  ? 'border-[#f2cf66]/55 bg-[#201907] text-[#f6d878]'
                  : statusMessage.kind === 'deleted'
                    ? 'border-[#d4af37]/40 bg-[#17130a] text-[#e5c158]'
                    : 'border-[#f6d878]/65 bg-[#241c09] text-[#fff3c4]'
              }`}
            >
              {statusMessage.kind === 'queued' ? (
                <WifiOff className="h-4 w-4 shrink-0 text-[#f6d878]" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#f6d878]" aria-hidden="true" />
              )}
              <span>{statusMessage.text}</span>
            </div>
          )}

          {hasPending && !statusMessage && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#f2cf66]/45 bg-[#1e1707] px-3.5 py-2.5 text-xs font-semibold text-[#f2cf66]">
              <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Internet aane par bhej di jayegi</span>
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} className="mt-4 space-y-4">
            {/* 5 Tappable Golden Stars (REQUIRED) */}
            <div className="rounded-xl border border-[#d4af37]/30 bg-[#090805] px-3 py-3.5 text-center">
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
                            ? 'fill-[#f6d878] text-[#f6d878] drop-shadow-[0_0_8px_rgba(246,216,120,0.45)]'
                            : 'text-[#d4af37]/35'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
              <p className="mt-1.5 text-xs font-semibold text-[#f2cf66]">
                {rating > 0 ? `Aap ne ${rating} star diye` : 'Star select karein (lazmi)'}
              </p>
            </div>

            {/* Name Input (REQUIRED) */}
            <div>
              <label
                htmlFor="feedback-name"
                className="mb-1.5 block text-xs font-semibold text-[#f0dfb0]"
              >
                Aap ka Naam <span className="text-[#f6d878]">*</span>
              </label>
              <div className="relative">
                <User
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#d4af37]"
                  aria-hidden="true"
                />
                <input
                  ref={nameInputRef}
                  id="feedback-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setSubmitError(null);
                  }}
                  maxLength={FEEDBACK_NAME_MAX}
                  placeholder="Maslan: Khan, Toufiq Ahmed"
                  className="h-11 w-full rounded-xl border border-[#d4af37]/35 bg-[#090805] pl-10 pr-3.5 text-sm text-[#fff8e4] placeholder:text-[#9c8c62] focus:border-[#f6d878] focus:outline-none"
                />
              </div>
            </div>

            {/* Gmail Input (REQUIRED, strictly validated) */}
            <div>
              <label
                htmlFor="feedback-email"
                className="mb-1.5 block text-xs font-semibold text-[#f0dfb0]"
              >
                Gmail <span className="text-[#f6d878]">*</span>
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#d4af37]"
                  aria-hidden="true"
                />
                <input
                  id="feedback-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setSubmitError(null);
                  }}
                  onBlur={() => setEmailTouched(true)}
                  maxLength={FEEDBACK_EMAIL_MAX}
                  placeholder="example@gmail.com"
                  className={`h-11 w-full rounded-xl border bg-[#090805] pl-10 pr-3.5 text-sm text-[#fff8e4] placeholder:text-[#9c8c62] focus:outline-none ${
                    emailInvalid
                      ? 'border-rose-500 focus:border-rose-400'
                      : 'border-[#d4af37]/35 focus:border-[#f6d878]'
                  }`}
                />
              </div>
              {emailInvalid && (
                <p className="mt-1 text-xs font-semibold text-rose-400">
                  Sahi Gmail likhen
                </p>
              )}
            </div>

            {/* Mobile Number Input (OPTIONAL) */}
            <div>
              <label
                htmlFor="feedback-phone"
                className="mb-1.5 block text-xs font-semibold text-[#f0dfb0]"
              >
                Mobile Number{' '}
                <span className="font-normal text-[#a8986b]">(Optional)</span>
              </label>
              <div className="relative">
                <Phone
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#d4af37]"
                  aria-hidden="true"
                />
                <input
                  id="feedback-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  maxLength={FEEDBACK_PHONE_MAX}
                  placeholder="0300-1234567 (zaroori nahi)"
                  className="h-11 w-full rounded-xl border border-[#d4af37]/35 bg-[#090805] pl-10 pr-3.5 text-sm text-[#fff8e4] placeholder:text-[#9c8c62] focus:border-[#f6d878] focus:outline-none"
                />
              </div>
            </div>

            {/* Comment Textarea (REQUIRED, min 3 words) */}
            <div>
              <label
                htmlFor="feedback-comment"
                className="mb-1.5 block text-xs font-semibold text-[#f0dfb0]"
              >
                Aap ki Raaye <span className="text-[#f6d878]">*</span>
              </label>
              <textarea
                id="feedback-comment"
                rows={4}
                required
                value={comment}
                onChange={(e) => {
                  setComment(e.target.value);
                  setSubmitError(null);
                }}
                maxLength={FEEDBACK_COMMENT_MAX}
                placeholder="App ke bare mein apni raaye likhen (kam se kam 3 lafz)..."
                className="w-full resize-none rounded-xl border border-[#d4af37]/35 bg-[#090805] px-3.5 py-2.5 text-sm text-[#fff8e4] placeholder:text-[#9c8c62] focus:border-[#f6d878] focus:outline-none"
              />
              <div className="mt-1 flex items-center justify-between text-[11px] text-[#b5a373] tabular-nums">
                <span className={wordCount >= FEEDBACK_COMMENT_MIN_WORDS ? 'text-[#f2cf66]' : ''}>
                  {wordCount} / {FEEDBACK_COMMENT_MIN_WORDS} lafz (kam se kam)
                </span>
                <span>{comment.length}/{FEEDBACK_COMMENT_MAX}</span>
              </div>
            </div>

            {submitError && (
              <p className="rounded-xl border border-rose-500/50 bg-rose-950/60 px-3 py-2 text-xs font-semibold text-rose-200">
                {submitError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || rating < 1}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-[#ffe699]/60 bg-gradient-to-r from-[#b88b1e] via-[#e5c158] to-[#b88b1e] px-4 text-sm font-extrabold text-[#090805] shadow-[0_6px_18px_rgba(212,175,55,0.28)] transition-all hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Bheja ja raha hai...
                </>
              ) : myReview ? (
                'Rating Badlein'
              ) : (
                'Bhejen'
              )}
            </button>

            <p className="text-center text-[11px] text-[#b8a572]">
              Gmail aur number kisi ko nahi dikhega, sirf naam aur raaye dikhegi
            </p>
          </form>
        </section>

        {/* Public Reviews List (Own review pinned at top) */}
        <section className="mt-6 flex-1 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-serif text-base font-bold text-[#f6d878]">
              <MessageSquareText className="h-4 w-4" aria-hidden="true" />
              Logon ki Raaye
            </h2>
            {displayedReviews.length > 0 && (
              <span className="text-xs font-medium text-[#c7b278] tabular-nums">
                {displayedReviews.length} reviews
              </span>
            )}
          </div>

          {listError && (
            <p className="rounded-xl border border-[#d4af37]/35 bg-[#1b1507] px-3.5 py-2.5 text-xs text-[#f2cf66]">
              {listError}
            </p>
          )}

          {loadingList && displayedReviews.length === 0 ? (
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-[#d4af37]/25 bg-[#100e09] px-4 py-8 text-sm text-[#c7b278]">
              <Loader2 className="h-4 w-4 animate-spin text-[#f6d878]" aria-hidden="true" />
              Reviews load ho rahe hain...
            </div>
          ) : displayedReviews.length === 0 ? (
            <div className="rounded-2xl border border-[#d4af37]/25 bg-[#100e09] px-4 py-8 text-center text-sm text-[#c7b278]">
              Abhi tak koi raaye maujood nahi. Pehli raaye aap dein!
            </div>
          ) : (
            <div className="space-y-3">
              {displayedReviews.map((item) => {
                const isHelpful = helpfulIds.includes(item.id);
                const isReported = reportedIds.includes(item.id);

                return (
                  <article
                    key={item.id}
                    className={`rounded-2xl border p-4 shadow-md ${
                      item.isMine
                        ? 'border-[#f6d878]/70 bg-gradient-to-br from-[#1f1808] via-[#131008] to-[#1a1407] shadow-[0_0_18px_rgba(242,207,102,0.16)]'
                        : 'border-[#d4af37]/30 bg-gradient-to-r from-[#110f0a] to-[#15120b]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        {/* Circular Initial Avatar */}
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#f2cf66]/75 bg-gradient-to-br from-[#2a210a] to-[#0d0b06] font-serif text-base font-bold text-[#f6d878]">
                          {getNameInitial(item.name)}
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="truncate text-sm font-bold text-[#fff8e4]">
                              {item.name}
                            </span>
                            {item.isMine && (
                              <span className="rounded-full border border-[#f2cf66]/55 bg-[#2a2008] px-2 py-0.5 text-[10px] font-bold text-[#f6d878]">
                                Aap ki raaye
                              </span>
                            )}
                            {item.isPendingSync && (
                              <span className="rounded-full border border-amber-400/50 bg-amber-950/60 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                                Pending
                              </span>
                            )}
                          </div>
                          <div className="mt-1">
                            <StarRow rating={item.rating} />
                          </div>
                        </div>
                      </div>

                      <time className="shrink-0 text-[11px] font-medium text-[#cbb883]">
                        {formatFeedbackDate(item.updatedAtMs || item.createdAtMs)}
                      </time>
                    </div>

                    <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-[#f4ecd4]">
                      {item.comment}
                    </p>

                    {/* Actions Row */}
                    {item.isMine ? (
                      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#d4af37]/20 pt-3">
                        {!confirmDeleteMine ? (
                          <>
                            <button
                              type="button"
                              onClick={handleEditMine}
                              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#d4af37]/50 bg-[#1c1608] px-3 text-xs font-bold text-[#f6d878] hover:bg-[#281f0b] cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              Badlein
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteMine(true)}
                              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-950/40 px-3 text-xs font-bold text-rose-200 hover:bg-rose-950/70 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              Hatayen
                            </button>
                          </>
                        ) : (
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-medium text-rose-200">
                              Pakka hatayen?
                            </span>
                            <button
                              type="button"
                              disabled={deletingMine}
                              onClick={() => void handleConfirmDeleteMine()}
                              className="rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-600 disabled:opacity-50 cursor-pointer"
                            >
                              {deletingMine ? 'Hata rahe hain...' : 'Haan'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteMine(false)}
                              className="rounded-lg border border-[#d4af37]/40 bg-[#181409] px-3 py-1.5 text-xs font-semibold text-[#f2cf66] cursor-pointer"
                            >
                              Nahi
                            </button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#d4af37]/15 pt-2.5">
                        <button
                          type="button"
                          onClick={() => void handleHelpfulClick(item.id)}
                          disabled={isHelpful}
                          className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-full border px-3 text-[11px] font-bold transition-colors ${
                            isHelpful
                              ? 'border-[#f6d878] bg-[#2a2008] text-[#f6d878] cursor-default'
                              : 'border-[#d4af37]/35 bg-[#0c0a06] text-[#d8c488] hover:border-[#f2cf66] hover:text-[#f6d878] cursor-pointer'
                          }`}
                        >
                          <ThumbsUp
                            className={`h-3 w-3 ${isHelpful ? 'fill-[#f6d878]' : ''}`}
                            aria-hidden="true"
                          />
                          <span>
                            {isHelpful ? 'Madadgar kaha' : 'Madadgar hai'}
                            {item.helpfulCount > 0 ? ` (${item.helpfulCount})` : ''}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => void handleReportClick(item.id)}
                          disabled={isReported}
                          aria-label={isReported ? 'Report ho gayi' : 'Is raaye ko report karein'}
                          className={`inline-flex min-h-[32px] items-center gap-1 rounded-full px-2.5 text-[11px] font-medium transition-colors ${
                            isReported
                              ? 'text-[#a8986b] cursor-default'
                              : 'text-[#b5a373] hover:text-rose-300 cursor-pointer'
                          }`}
                        >
                          <Flag className="h-3 w-3" aria-hidden="true" />
                          <span>{isReported ? 'Reported' : 'Report'}</span>
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
