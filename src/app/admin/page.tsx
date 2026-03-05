import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { getHotelsByOwner } from "@/services/hotel.service";
import { getHotelStats } from "@/services/analytics.service";
import { getHotelBookings } from "@/services/booking.service";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { StatCard } from "@/components/ui/stat-card";
import { BookingStatusBadge, HotelStatusBadge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Hotel, Calendar, DollarSign, Star } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function AdminDashboard() {
  let user;
  try {
    user = await requireRole("ADMIN");
  } catch {
    redirect("/login");
  }

  const { data: hotels } = await getHotelsByOwner(user.id, 1, 10);
  const firstHotel = hotels[0];

  const [stats, recentBookings] = await Promise.all([
    firstHotel ? getHotelStats(firstHotel.id) : null,
    firstHotel ? getHotelBookings(firstHotel.id, 1, 5) : null,
  ]);

  return (
    <DashboardShell user={user}>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Hotel Dashboard</h1>
            <p className="text-gray-500 mt-1">Manage your properties and bookings</p>
          </div>
          <Link href="/admin/hotels/new">
            <Button size="sm">+ Add Hotel</Button>
          </Link>
        </div>

        {stats && (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard
              title="Revenue (30 days)"
              value={stats.totalRevenue}
              isCurrency
              icon={<DollarSign className="h-5 w-5" />}
            />
            <StatCard
              title="Bookings (30 days)"
              value={stats.totalBookings}
              icon={<Calendar className="h-5 w-5" />}
            />
            <StatCard
              title="Active Hotels"
              value={hotels.filter((h) => h.status === "ACTIVE").length}
              icon={<Hotel className="h-5 w-5" />}
            />
            <StatCard
              title="Avg. Rating"
              value={stats.avgRating?.toFixed(1) || "—"}
              icon={<Star className="h-5 w-5" />}
            />
          </div>
        )}

        {/* Hotels */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">My Hotels</h2>
          {hotels.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-12 text-center">
              <Hotel className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">You haven&apos;t added any hotels yet.</p>
              <Link href="/admin/hotels/new">
                <Button>Add Your First Hotel</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {hotels.map((hotel: any) => (
                <div key={hotel.id} className="flex items-center justify-between rounded-xl border border-gray-100 bg-white p-4 shadow-card">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium text-gray-900">{hotel.name}</h3>
                      <HotelStatusBadge status={hotel.status} />
                    </div>
                    <p className="text-sm text-gray-500 mt-0.5">{hotel.city}, {hotel.country}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {hotel._count?.bookings || 0} bookings · {hotel.rooms?.length || 0} room types
                    </p>
                  </div>
                  <Link href={`/admin/hotels/${hotel.id}`}>
                    <Button variant="outline" size="sm">Manage</Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Bookings */}
        {recentBookings && recentBookings.data.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Bookings</h2>
            <div className="overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-card">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    {["Guest", "Room", "Check-in", "Check-out", "Amount", "Status"].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {recentBookings.data.map((b: any) => (
                    <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-900">{b.guestName}</td>
                      <td className="px-4 py-3 text-gray-500">{b.room?.name}</td>
                      <td className="px-4 py-3 text-gray-500">{formatDate(b.checkIn)}</td>
                      <td className="px-4 py-3 text-gray-500">{formatDate(b.checkOut)}</td>
                      <td className="px-4 py-3 font-semibold text-luxury-red-700">{formatCurrency(Number(b.totalAmount))}</td>
                      <td className="px-4 py-3"><BookingStatusBadge status={b.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
