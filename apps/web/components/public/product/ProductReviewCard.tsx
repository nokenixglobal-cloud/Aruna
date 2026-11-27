"use client";

import { BadgeCheck, MessageSquareText, Star } from "lucide-react";

export type ProductReview = {
  id: string;
  name: string;
  rating: number;
  comment: string;
  date?: string;
};

type Props = {
  reviews?: ProductReview[];
};

export default function ProductReviewCard({ reviews = [] }: Props) {
  const averageRating = reviews.length
    ? reviews.reduce((sum, review) => sum + clampRating(review.rating), 0) /
      reviews.length
    : 0;

  return (
    <section className="overflow-hidden rounded-3xl border border-[var(--border-soft)] bg-[var(--card)] shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-soft)] px-5 py-5 sm:px-7">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">
            <MessageSquareText size={20} />
          </span>
          <div>
            <h2 className="text-lg font-bold text-[var(--fg)]">Ulasan pelanggan</h2>
            <p className="mt-0.5 text-sm text-[var(--text-soft)]">
              Pengalaman pembeli tentang produk ini
            </p>
          </div>
        </div>

        {reviews.length > 0 && (
          <div className="flex items-center gap-2 rounded-2xl bg-[var(--surface-soft)] px-3.5 py-2">
            <Star size={17} fill="currentColor" className="text-[var(--warning)]" />
            <span className="text-sm font-bold text-[var(--fg)]">
              {averageRating.toFixed(1)}
            </span>
            <span className="text-xs text-[var(--text-soft)]">
              dari {reviews.length} ulasan
            </span>
          </div>
        )}
      </header>

      {reviews.length > 0 ? (
        <div className="divide-y divide-[var(--border-soft)]">
          {reviews.map((review) => {
            const rating = clampRating(review.rating);
            return (
              <article key={review.id} className="px-5 py-5 sm:px-7">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-[var(--fg)]">{review.name}</h3>
                    <p className="mt-1 flex items-center gap-1 text-xs text-[var(--text-soft)]">
                      <BadgeCheck size={14} className="text-[var(--brand-primary)]" />
                      Pembelian terverifikasi
                    </p>
                  </div>
                  {review.date && (
                    <time className="text-xs text-[var(--text-soft)]">{review.date}</time>
                  )}
                </div>

                <div className="mt-3 flex items-center gap-1" aria-label={`Rating ${rating} dari 5`}>
                  {Array.from({ length: 5 }, (_, index) => (
                    <Star
                      key={index}
                      size={16}
                      fill={index < rating ? "currentColor" : "transparent"}
                      className={index < rating ? "text-[var(--warning)]" : "text-[var(--border)]"}
                    />
                  ))}
                </div>
                <p className="mt-3 max-w-4xl text-sm leading-7 text-[var(--text-soft)]">
                  {review.comment}
                </p>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="px-5 py-9 text-center sm:px-7">
          <p className="font-medium text-[var(--fg)]">Belum ada ulasan untuk produk ini</p>
          <p className="mt-1 text-sm text-[var(--text-soft)]">
            Ulasan pembeli akan tampil di sini setelah tersedia.
          </p>
        </div>
      )}
    </section>
  );
}

function clampRating(value: number): number {
  return Math.min(5, Math.max(0, Number(value) || 0));
}
