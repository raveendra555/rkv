import { NextRequest } from "next/server";
import { createRoom } from "@/services/hotel.service";
import { requireRole } from "@/lib/auth";
import { apiSuccess, apiError } from "@/lib/utils";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(2),
  type: z.enum(["STANDARD", "DELUXE", "SUITE", "PRESIDENTIAL", "PENTHOUSE"]),
  description: z.string().optional(),
  pricePerNight: z.number().positive(),
  capacity: z.number().int().positive(),
  bedCount: z.number().int().positive().optional(),
  bathCount: z.number().int().positive().optional(),
  size: z.number().positive().optional(),
  amenities: z.array(z.string()).optional(),
  images: z.array(z.string()).optional(),
  totalRooms: z.number().int().positive().optional(),
});

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireRole("ADMIN", "SUPER_ADMIN");
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) return apiError("Validation failed", 422, parsed.error.flatten());

    const room = await createRoom({ ...parsed.data, hotelId: params.id });
    return apiSuccess(room, 201);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to create room";
    const status = (err as { status?: number }).status || 400;
    return apiError(msg, status);
  }
}
