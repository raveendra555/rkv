import { NextRequest } from "next/server";
import { getHotelStats, getRevenueChart } from "@/services/analytics.service";
import { requireRole } from "@/lib/auth";
import { apiSuccess, apiError } from "@/lib/utils";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireRole("ADMIN", "SUPER_ADMIN");
    const type = req.nextUrl.searchParams.get("type") || "stats";
    const days = Number(req.nextUrl.searchParams.get("days") || 30);

    if (type === "revenue") {
      const data = await getRevenueChart(days, params.id);
      return apiSuccess(data);
    }

    const stats = await getHotelStats(params.id);
    return apiSuccess(stats);
  } catch (err) {
    const status = (err as { status?: number }).status || 500;
    return apiError("Failed to fetch hotel analytics", status);
  }
}
