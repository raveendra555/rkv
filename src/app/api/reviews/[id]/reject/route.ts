import { NextRequest } from "next/server";
import { rejectReview } from "@/services/review.service";
import { requireRole } from "@/lib/auth";
import { apiSuccess, apiError } from "@/lib/utils";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireRole("SUPER_ADMIN");
    const body = await req.json().catch(() => ({}));
    const review = await rejectReview(params.id, body.adminNote);
    return apiSuccess(review);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to reject review";
    const status = (err as { status?: number }).status || 400;
    return apiError(msg, status);
  }
}
