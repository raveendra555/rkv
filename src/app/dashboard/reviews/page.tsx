import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { StarRating } from "@/components/ui/star-rating";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { Star } from "lucide-react";

export default async function UserReviewsPage() {
  let user;
  try {
    user = await requireRole("USER");
  } catch {
    redirect("/login");
  }

  const reviews = await prisma.review.findMany({
    where: { userId: user.id },
    include: {
      hotel: { select: { id: true, name: true, city: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <DashboardShell user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Reviews</h1>
          <p className="text-gray-500 mt-1">{reviews.length} review{reviews.length !== 1 ? "s" : ""} submitted</p>
        </div>

        {reviews.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-16 text-center">
            <Star className="h-12 w-12 text-gray-200 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-700 mb-2">No reviews yet</h3>
            <p className="text-gray-400">After your stay, you can review hotels from My Trips.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <div key={review.id} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-card">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-gray-900">{review.hotel.name}</h3>
                      <Badge variant={review.isApproved ? "success" : "warning"}>
                        {review.isApproved ? "Published" : "Pending"}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-500 mb-2">{review.hotel.city}</p>
                    <StarRating rating={review.rating} size="sm" />
                    {review.title && <p className="mt-2 font-medium text-gray-800">{review.title}</p>}
                    <p className="mt-1 text-sm text-gray-600">{review.comment}</p>
                    <p className="mt-2 text-xs text-gray-400">{formatDate(review.createdAt)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
