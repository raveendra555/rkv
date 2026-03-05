import { NextRequest } from "next/server";
import { approveReview } from "@/services/review.service";
import { requireRole } from "@/lib/auth";
import { apiSuccess, apiError } from "@/lib/utils";

export async function POST(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireRole("SUPER_ADMIN");
    const review = await approveReview(params.id);
    return apiSuccess(review);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to approve review";
    const status = (err as { status?: number }).status || 400;
    return apiError(msg, status);
  }
}
