import { NextRequest } from "next/server";
import { approveHotel } from "@/services/hotel.service";
import { requireRole } from "@/lib/auth";
import { apiSuccess, apiError } from "@/lib/utils";

export async function POST(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireRole("SUPER_ADMIN");
    const hotel = await approveHotel(params.id);
    return apiSuccess(hotel);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to approve hotel";
    const status = (err as { status?: number }).status || 400;
    return apiError(msg, status);
  }
}
