import { NextRequest } from "next/server";
import { getPendingReviews } from "@/services/review.service";
import { requireRole } from "@/lib/auth";
import { apiSuccess, apiError, parsePaginationParams } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    await requireRole("SUPER_ADMIN");
    const { page, pageSize } = parsePaginationParams(req.nextUrl.searchParams);
    const result = await getPendingReviews(page, pageSize);
    return apiSuccess(result);
  } catch (err) {
    const status = (err as { status?: number }).status || 500;
    return apiError("Failed to fetch pending reviews", status);
  }
}
