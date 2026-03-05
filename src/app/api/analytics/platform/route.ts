import { NextRequest } from "next/server";
import { getPlatformStats, getRevenueChart, getTopHotels, getCommissionSummary } from "@/services/analytics.service";
import { requireRole } from "@/lib/auth";
import { apiSuccess, apiError, parsePaginationParams } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    await requireRole("SUPER_ADMIN");
    const sp = req.nextUrl.searchParams;
    const type = sp.get("type") || "stats";
    const days = Number(sp.get("days") || 30);

    if (type === "revenue") {
      const data = await getRevenueChart(days);
      return apiSuccess(data);
    }
    if (type === "top-hotels") {
      const data = await getTopHotels(Number(sp.get("limit") || 5));
      return apiSuccess(data);
    }
    if (type === "commissions") {
      const { page, pageSize } = parsePaginationParams(sp);
      const data = await getCommissionSummary(page, pageSize);
      return apiSuccess(data);
    }

    const stats = await getPlatformStats();
    return apiSuccess(stats);
  } catch (err) {
    const status = (err as { status?: number }).status || 500;
    return apiError("Failed to fetch analytics", status);
  }
}
