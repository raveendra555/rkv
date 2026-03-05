import { prisma } from "@/lib/prisma";
import { cacheGet, cacheSet, CACHE_KEYS, CACHE_TTL } from "@/lib/redis";
import { subDays, startOfDay, endOfDay, format } from "date-fns";
import type { DashboardStats, RevenueDataPoint } from "@/types";

// ─── Analytics Service ────────────────────────────────────────────────────────

export async function getPlatformStats(): Promise<DashboardStats> {
  const cacheKey = CACHE_KEYS.platformStats();
  const cached = await cacheGet<DashboardStats>(cacheKey);
  if (cached) return cached;

  const now = new Date();
  const thirtyDaysAgo = subDays(now, 30);
  const sixtyDaysAgo = subDays(now, 60);

  const [
    totalUsers,
    totalHotels,
    currentPeriod,
    previousPeriod,
    totalCommissions,
  ] = await Promise.all([
    prisma.user.count({ where: { role: "USER", isActive: true } }),
    prisma.hotel.count({ where: { status: "ACTIVE" } }),
    prisma.booking.aggregate({
      where: {
        status: { notIn: ["CANCELLED", "REFUNDED"] },
        createdAt: { gte: thirtyDaysAgo },
      },
      _sum: { totalAmount: true, commissionAmount: true },
      _count: true,
    }),
    prisma.booking.aggregate({
      where: {
        status: { notIn: ["CANCELLED", "REFUNDED"] },
        createdAt: { gte: sixtyDaysAgo, lt: thirtyDaysAgo },
      },
      _sum: { totalAmount: true },
      _count: true,
    }),
    prisma.commission.aggregate({
      _sum: { amount: true },
    }),
  ]);

  const totalRevenue = Number(currentPeriod._sum.totalAmount ?? 0);
  const prevRevenue = Number(previousPeriod._sum.totalAmount ?? 0);
  const totalBookings = currentPeriod._count;
  const prevBookings = previousPeriod._count;

  const stats: DashboardStats = {
    totalRevenue,
    totalBookings,
    totalGuests: totalBookings,
    totalHotels,
    totalUsers,
    totalCommissions: Number(totalCommissions._sum.amount ?? 0),
    revenueChange: prevRevenue > 0 ? ((totalRevenue - prevRevenue) / prevRevenue) * 100 : 0,
    bookingsChange: prevBookings > 0 ? ((totalBookings - prevBookings) / prevBookings) * 100 : 0,
  };

  await cacheSet(cacheKey, stats, CACHE_TTL.SHORT);
  return stats;
}

export async function getHotelStats(hotelId: string): Promise<DashboardStats> {
  const cacheKey = CACHE_KEYS.hotelAnalytics(hotelId, "30d");
  const cached = await cacheGet<DashboardStats>(cacheKey);
  if (cached) return cached;

  const thirtyDaysAgo = subDays(new Date(), 30);

  const [bookingAgg, hotel, totalRooms] = await Promise.all([
    prisma.booking.aggregate({
      where: {
        hotelId,
        status: { notIn: ["CANCELLED", "REFUNDED"] },
        createdAt: { gte: thirtyDaysAgo },
      },
      _sum: { totalAmount: true, hotelEarnings: true },
      _count: true,
      _avg: {},
    }),
    prisma.hotel.findUnique({
      where: { id: hotelId },
      select: { ratingAvg: true, ratingCount: true },
    }),
    prisma.room.aggregate({
      where: { hotelId },
      _sum: { totalRooms: true },
    }),
  ]);

  const stats: DashboardStats = {
    totalRevenue: Number(bookingAgg._sum.hotelEarnings ?? 0),
    totalBookings: bookingAgg._count,
    totalGuests: bookingAgg._count,
    avgRating: hotel?.ratingAvg ?? 0,
  };

  await cacheSet(cacheKey, stats, CACHE_TTL.SHORT);
  return stats;
}

export async function getRevenueChart(
  days: number,
  hotelId?: string
): Promise<RevenueDataPoint[]> {
  const cacheKey = hotelId
    ? `analytics:revenue:hotel:${hotelId}:${days}d`
    : `analytics:revenue:platform:${days}d`;

  const cached = await cacheGet<RevenueDataPoint[]>(cacheKey);
  if (cached) return cached;

  const now = new Date();
  const points: RevenueDataPoint[] = [];

  for (let i = days - 1; i >= 0; i--) {
    const date = subDays(now, i);
    const from = startOfDay(date);
    const to = endOfDay(date);

    const agg = await prisma.booking.aggregate({
      where: {
        ...(hotelId ? { hotelId } : {}),
        status: { notIn: ["CANCELLED", "REFUNDED"] },
        createdAt: { gte: from, lte: to },
      },
      _sum: { totalAmount: true, commissionAmount: true },
      _count: true,
    });

    points.push({
      date: format(date, "MMM dd"),
      revenue: Number(agg._sum.totalAmount ?? 0),
      bookings: agg._count,
      commissions: Number(agg._sum.commissionAmount ?? 0),
    });
  }

  await cacheSet(cacheKey, points, CACHE_TTL.MEDIUM);
  return points;
}

export async function getTopHotels(limit = 5) {
  return prisma.hotel.findMany({
    where: { status: "ACTIVE" },
    orderBy: { ratingAvg: "desc" },
    take: limit,
    select: {
      id: true,
      name: true,
      city: true,
      country: true,
      ratingAvg: true,
      ratingCount: true,
      coverImage: true,
      _count: { select: { bookings: true } },
    },
  });
}

export async function getCommissionSummary(page: number, pageSize: number) {
  const [total, commissions] = await Promise.all([
    prisma.commission.count(),
    prisma.commission.findMany({
      include: {
        hotel: { select: { id: true, name: true } },
        booking: {
          select: {
            id: true,
            bookingRef: true,
            totalAmount: true,
            createdAt: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  const totals = await prisma.commission.aggregate({
    _sum: { amount: true },
    where: { status: "PAID" },
  });

  return {
    data: commissions,
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
      hasNext: page * pageSize < total,
      hasPrev: page > 1,
    },
    totalPaid: Number(totals._sum.amount ?? 0),
  };
}
