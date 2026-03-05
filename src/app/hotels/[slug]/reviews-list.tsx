"use client";

import { StarRating } from "@/components/ui/star-rating";
import { formatDate } from "@/lib/utils";

interface Review {
  id: string;
  rating: number;
  title: string | null;
  comment: string;
  createdAt: Date;
  user: { name: string; avatar: string | null };
}

interface Props {
  reviews: Review[];
  hotelId: string;
  ratingAvg: number;
  ratingCount: number;
}

export function ReviewsList({ reviews, ratingAvg, ratingCount }: Props) {
  if (reviews.length === 0) {
    return (
      <div className="rounded-2xl bg-gray-50 border border-gray-100 p-8 text-center">
        <p className="text-gray-500">No reviews yet. Be the first to review!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {reviews.map((review) => (
        <div key={review.id} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-card">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-luxury-red-700 text-white text-sm font-bold">
              {review.user.name[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <p className="font-medium text-gray-900">{review.user.name}</p>
                  <StarRating rating={review.rating} size="sm" />
                </div>
                <span className="text-xs text-gray-400">{formatDate(review.createdAt)}</span>
              </div>
              {review.title && (
                <p className="mt-2 font-medium text-gray-800">{review.title}</p>
              )}
              <p className="mt-1 text-sm text-gray-600 leading-relaxed">{review.comment}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
