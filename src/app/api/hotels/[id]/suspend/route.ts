import { NextRequest } from "next/server";
import { suspendHotel } from "@/services/hotel.service";
import { requireRole } from "@/lib/auth";
import { apiSuccess, apiError } from "@/lib/utils";

export async function POST(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireRole("SUPER_ADMIN");
    const hotel = await suspendHotel(params.id);
    return apiSuccess(hotel);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to suspend hotel";
    const status = (err as { status?: number }).status || 400;
    return apiError(msg, status);
  }
}
