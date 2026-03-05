import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { getPlatformStats, getRevenueChart, getTopHotels } from "@/services/analytics.service";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { StatCard } from "@/components/ui/stat-card";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StarRating } from "@/components/ui/star-rating";
import { DollarSign, Hotel, Users, Calendar, TrendingUp, Star } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export default async function SuperAdminDashboard() {
  let user;
  try {
    user = await requireRole("SUPER_ADMIN");
  } catch {
    redirect("/login");
  }

  const [stats, chartData, topHotels] = await Promise.all([
    getPlatformStats(),
    getRevenueChart(30),
    getTopHotels(5),
  ]);

  return (
    <DashboardShell user={user}>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Platform Overview</h1>
          <p className="text-gray-500 mt-1">Real-time metrics across all hotels</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            title="Platform Revenue"
            value={stats.totalRevenue}
            isCurrency
            change={stats.revenueChange}
            icon={<DollarSign className="h-5 w-5" />}
          />
          <StatCard
            title="Total Bookings"
            value={stats.totalBookings}
            change={stats.bookingsChange}
            icon={<Calendar className="h-5 w-5" />}
          />
          <StatCard
            title="Active Hotels"
            value={stats.totalHotels || 0}
            icon={<Hotel className="h-5 w-5" />}
          />
          <StatCard
            title="Registered Users"
            value={stats.totalUsers || 0}
            icon={<Users className="h-5 w-5" />}
          />
        </div>

        {/* Commission card */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <StatCard
            title="Total Commissions"
            value={stats.totalCommissions || 0}
            isCurrency
            icon={<TrendingUp className="h-5 w-5" />}
            className="border-l-4 border-luxury-red-600"
          />
        </div>

        {/* Revenue Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Revenue & Commissions (30 Days)</CardTitle>
          </CardHeader>
          <CardContent>
            <RevenueChart data={chartData} showCommissions />
          </CardContent>
        </Card>

        {/* Top Hotels */}
        <Card>
          <CardHeader>
            <CardTitle>Top Rated Hotels</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topHotels.map((hotel, index) => (
                <div key={hotel.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <span className="w-6 text-center text-sm font-bold text-gray-400">
                      {index + 1}
                    </span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-luxury-red-50 text-luxury-red-700 font-bold text-sm">
                      {hotel.name[0]}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{hotel.name}</p>
                      <p className="text-xs text-gray-400">{hotel.city}, {hotel.country}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right hidden sm:block">
                      <p className="text-xs text-gray-400">{hotel._count.bookings} bookings</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                      <span className="font-semibold text-gray-900">{hotel.ratingAvg.toFixed(1)}</span>
                      <span className="text-xs text-gray-400">({hotel.ratingCount})</span>
                    </div>
                  </div>
                </div>
              ))}
              {topHotels.length === 0 && (
                <p className="text-center text-gray-400 py-4">No rated hotels yet</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}
