import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { getPendingReviews } from "@/services/review.service";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { StarRating } from "@/components/ui/star-rating";
import { ReviewActionsClient } from "./review-actions-client";
import { formatDate } from "@/lib/utils";
import { Star } from "lucide-react";

export default async function SuperAdminReviewsPage() {
  let user;
  try {
    user = await requireRole("SUPER_ADMIN");
  } catch {
    redirect("/login");
  }

  const { data: reviews, pagination } = await getPendingReviews(1, 20);

  return (
    <DashboardShell user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Review Moderation</h1>
          <p className="text-gray-500 mt-1">{pagination.total} pending reviews</p>
        </div>

        {reviews.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-16 text-center">
            <Star className="h-12 w-12 text-gray-200 mx-auto mb-4" />
            <p className="text-gray-500">No pending reviews. All caught up!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((review: any) => (
              <div key={review.id} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-card">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      <span className="font-medium text-gray-900">{review.user?.name}</span>
                      <span className="text-gray-400">reviewed</span>
                      <span className="font-medium text-luxury-red-700">{review.hotel?.name}</span>
                      <StarRating rating={review.rating} size="sm" />
                    </div>
                    {review.title && <p className="font-medium text-gray-800 mb-1">{review.title}</p>}
                    <p className="text-sm text-gray-600 leading-relaxed mb-3">{review.comment}</p>
                    <p className="text-xs text-gray-400">
                      Stay: {formatDate(review.booking?.checkIn)} – {formatDate(review.booking?.checkOut)}
                      {" · "}{formatDate(review.createdAt)}
                    </p>
                  </div>
                  <ReviewActionsClient reviewId={review.id} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
