import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { getHotelsByOwner } from "@/services/hotel.service";
import { getHotelStats, getRevenueChart } from "@/services/analytics.service";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { StatCard } from "@/components/ui/stat-card";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, Calendar, Star, TrendingUp } from "lucide-react";

export default async function AdminAnalyticsPage() {
  let user;
  try {
    user = await requireRole("ADMIN");
  } catch {
    redirect("/login");
  }

  const { data: hotels } = await getHotelsByOwner(user.id, 1, 1);
  const firstHotel = hotels[0];

  if (!firstHotel) {
    return (
      <DashboardShell user={user}>
        <p className="text-gray-500">No hotels found. Add a hotel first.</p>
      </DashboardShell>
    );
  }

  const [stats, chartData] = await Promise.all([
    getHotelStats(firstHotel.id),
    getRevenueChart(30, firstHotel.id),
  ]);

  return (
    <DashboardShell user={user}>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
          <p className="text-gray-500 mt-1">Performance metrics for the last 30 days</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard title="Total Revenue" value={stats.totalRevenue} isCurrency icon={<DollarSign className="h-5 w-5" />} />
          <StatCard title="Total Bookings" value={stats.totalBookings} icon={<Calendar className="h-5 w-5" />} />
          <StatCard title="Total Guests" value={stats.totalGuests} icon={<TrendingUp className="h-5 w-5" />} />
          <StatCard title="Avg. Rating" value={stats.avgRating?.toFixed(1) || "—"} icon={<Star className="h-5 w-5" />} />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Revenue Over Time</CardTitle>
          </CardHeader>
          <CardContent>
            <RevenueChart data={chartData} />
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}
