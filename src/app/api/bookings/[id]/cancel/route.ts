import { NextRequest } from "next/server";
import { cancelBooking } from "@/services/booking.service";
import { requireAuth } from "@/lib/auth";
import { apiSuccess, apiError } from "@/lib/utils";

export async function POST(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireAuth();
    const booking = await cancelBooking(params.id, user.id);
    return apiSuccess(booking);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to cancel booking";
    const status = (err as { status?: number }).status || 400;
    return apiError(msg, status);
  }
}
