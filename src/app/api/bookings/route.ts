import { NextRequest } from "next/server";
import { createBooking, getUserBookings } from "@/services/booking.service";
import { requireAuth } from "@/lib/auth";
import { apiSuccess, apiError, parsePaginationParams } from "@/lib/utils";
import { z } from "zod";

const schema = z.object({
  hotelId: z.string(),
  roomId: z.string(),
  checkIn: z.string(),
  checkOut: z.string(),
  adults: z.number().int().min(1),
  children: z.number().int().min(0).optional(),
  guestName: z.string().min(2),
  guestEmail: z.string().email(),
  guestPhone: z.string().optional(),
  specialRequests: z.string().optional(),
});

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth();
    const { page, pageSize } = parsePaginationParams(req.nextUrl.searchParams);
    const result = await getUserBookings(user.id, page, pageSize);
    return apiSuccess(result);
  } catch (err) {
    const status = (err as { status?: number }).status || 500;
    return apiError("Failed to fetch bookings", status);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) return apiError("Validation failed", 422, parsed.error.flatten());

    const result = await createBooking(user.id, parsed.data);
    return apiSuccess(result, 201);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to create booking";
    const status = (err as { status?: number }).status || 400;
    return apiError(msg, status);
  }
}
