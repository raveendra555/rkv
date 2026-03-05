import { NextRequest } from "next/server";
import { getHotelById, updateHotel } from "@/services/hotel.service";
import { requireRole } from "@/lib/auth";
import { apiSuccess, apiError } from "@/lib/utils";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const hotel = await getHotelById(params.id);
    if (!hotel) return apiError("Hotel not found", 404);
    return apiSuccess(hotel);
  } catch {
    return apiError("Failed to fetch hotel", 500);
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireRole("ADMIN", "SUPER_ADMIN");
    const body = await req.json();
    const hotel = await updateHotel(params.id, body);
    return apiSuccess(hotel);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to update hotel";
    const status = (err as { status?: number }).status || 400;
    return apiError(msg, status);
  }
}
