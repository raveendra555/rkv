import { NextRequest } from "next/server";
import { getHotelReviews } from "@/services/review.service";
import { apiSuccess, apiError, parsePaginationParams } from "@/lib/utils";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { page, pageSize } = parsePaginationParams(req.nextUrl.searchParams);
    const result = await getHotelReviews(params.id, page, pageSize);
    return apiSuccess(result);
  } catch {
    return apiError("Failed to fetch reviews", 500);
  }
}
