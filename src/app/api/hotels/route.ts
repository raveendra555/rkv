import { NextRequest } from "next/server";
import { listHotels, createHotel } from "@/services/hotel.service";
import { requireRole } from "@/lib/auth";
import { apiSuccess, apiError, parsePaginationParams } from "@/lib/utils";
import { z } from "zod";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const { page, pageSize, skip: _skip } = parsePaginationParams(sp);

    const filters = {
      city: sp.get("city") || undefined,
      country: sp.get("country") || undefined,
      minPrice: sp.get("minPrice") ? Number(sp.get("minPrice")) : undefined,
      maxPrice: sp.get("maxPrice") ? Number(sp.get("maxPrice")) : undefined,
      minRating: sp.get("minRating") ? Number(sp.get("minRating")) : undefined,
      amenities: sp.get("amenities")?.split(",").filter(Boolean),
      sortBy: (sp.get("sortBy") as "price_asc" | "price_desc" | "rating" | "newest") || "newest",
    };

    const result = await listHotels(page, pageSize, filters);
    return apiSuccess(result);
  } catch (err) {
    return apiError("Failed to fetch hotels", 500);
  }
}

const createSchema = z.object({
  name: z.string().min(3).max(200),
  description: z.string().min(20),
  address: z.string().min(5),
  city: z.string().min(2),
  state: z.string().min(2),
  country: z.string().min(2),
  zipCode: z.string().min(3),
  phone: z.string().optional(),
  email: z.string().email().optional(),
  website: z.string().url().optional(),
  amenities: z.array(z.string()).optional(),
  checkInTime: z.string().optional(),
  checkOutTime: z.string().optional(),
  policies: z.string().optional(),
  coverImage: z.string().optional(),
  images: z.array(z.string()).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const user = await requireRole("ADMIN", "SUPER_ADMIN");
    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) return apiError("Validation failed", 422, parsed.error.flatten());

    const hotel = await createHotel(user.id, parsed.data);
    return apiSuccess(hotel, 201);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to create hotel";
    const status = (err as { status?: number }).status || 400;
    return apiError(msg, status);
  }
}
