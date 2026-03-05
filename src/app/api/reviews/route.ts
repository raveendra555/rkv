import { NextRequest } from "next/server";
import { createReview } from "@/services/review.service";
import { requireAuth } from "@/lib/auth";
import { apiSuccess, apiError } from "@/lib/utils";
import { z } from "zod";

const schema = z.object({
  bookingId: z.string(),
  rating: z.number().min(1).max(5),
  title: z.string().max(200).optional(),
  comment: z.string().min(10),
  cleanlinessRating: z.number().min(1).max(5).optional(),
  serviceRating: z.number().min(1).max(5).optional(),
  locationRating: z.number().min(1).max(5).optional(),
  valueRating: z.number().min(1).max(5).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) return apiError("Validation failed", 422, parsed.error.flatten());

    const review = await createReview(user.id, parsed.data);
    return apiSuccess(review, 201);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to create review";
    const status = (err as { status?: number }).status || 400;
    return apiError(msg, status);
  }
}
