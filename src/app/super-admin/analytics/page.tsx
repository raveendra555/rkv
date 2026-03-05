import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { getPlatformStats, getRevenueChart, getCommissionSummary } from "@/services/analytics.service";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { StatCard } from "@/components/ui/stat-card";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DollarSign, Hotel, Users, Calendar, TrendingUp } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function SuperAdminAnalyticsPage() {
  let user;
  try {
    user = await requireRole("SUPER_ADMIN");
  } catch {
    redirect("/login");
  }

  const [stats, chartData30, chartData7, commissionsData] = await Promise.all([
    getPlatformStats(),
    getRevenueChart(30),
    getRevenueChart(7),
    getCommissionSummary(1, 10),
  ]);

  return (
    <DashboardShell user={user}>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Platform Analytics</h1>
          <p className="text-gray-500 mt-1">Comprehensive performance overview</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          <StatCard title="30-Day Revenue" value={stats.totalRevenue} isCurrency change={stats.revenueChange} icon={<DollarSign className="h-5 w-5" />} />
          <StatCard title="30-Day Bookings" value={stats.totalBookings} change={stats.bookingsChange} icon={<Calendar className="h-5 w-5" />} />
          <StatCard title="Platform Commissions" value={stats.totalCommissions || 0} isCurrency icon={<TrendingUp className="h-5 w-5" />} />
          <StatCard title="Active Hotels" value={stats.totalHotels || 0} icon={<Hotel className="h-5 w-5" />} />
          <StatCard title="Total Users" value={stats.totalUsers || 0} icon={<Users className="h-5 w-5" />} />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Revenue (30 Days)</CardTitle>
            </CardHeader>
            <CardContent>
              <RevenueChart data={chartData30} showCommissions />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Revenue (Last 7 Days)</CardTitle>
            </CardHeader>
            <CardContent>
              <RevenueChart data={chartData7} showCommissions />
            </CardContent>
          </Card>
        </div>

        {/* Commissions Table */}
        <Card>
          <CardHeader>
            <CardTitle>
              Recent Commissions
              <span className="ml-2 text-sm font-normal text-gray-500">
                Total paid: {formatCurrency(commissionsData.totalPaid)}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    {["Booking Ref", "Hotel", "Amount", "Rate", "Status", "Date"].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {commissionsData.data.map((c: any) => (
                    <tr key={c.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-mono text-xs text-gray-500">{c.booking?.bookingRef?.slice(0, 12)}…</td>
                      <td className="px-4 py-3 font-medium text-gray-900">{c.hotel?.name}</td>
                      <td className="px-4 py-3 font-semibold text-luxury-red-700">{formatCurrency(Number(c.amount))}</td>
                      <td className="px-4 py-3 text-gray-500">{(c.rate * 100).toFixed(0)}%</td>
                      <td className="px-4 py-3">
                        <Badge variant={c.status === "PAID" ? "success" : c.status === "DISPUTED" ? "danger" : "warning"}>
                          {c.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-gray-400">{formatDate(c.createdAt)}</td>
                    </tr>
                  ))}
                  {commissionsData.data.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-gray-400">No commissions yet</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}
