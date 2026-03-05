import { redirect } from "next/navigation";
import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { getUserBookings } from "@/services/booking.service";
import { Sidebar } from "@/components/layout/sidebar";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { BookingStatusBadge } from "@/components/ui/badge";
import { formatDate, formatCurrency } from "@/lib/utils";
import { Calendar, MapPin, LogOut } from "lucide-react";

export default async function UserDashboard() {
  let user;
  try {
    user = await requireRole("USER");
  } catch {
    redirect("/login");
  }

  const { data: bookings, pagination } = await getUserBookings(user.id, 1, 10);

  return (
    <DashboardShell user={user}>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Trips</h1>
          <p className="text-gray-500 mt-1">Manage your hotel bookings and reservations</p>
        </div>

        {/* Bookings */}
        {bookings.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-12 text-center">
            <Calendar className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-700 mb-2">No bookings yet</h3>
            <p className="text-gray-400 mb-6">Start exploring hotels and make your first booking.</p>
            <Link
              href="/hotels"
              className="inline-flex items-center gap-2 rounded-lg bg-luxury-red-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-luxury-red-800"
            >
              Browse Hotels
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking: any) => (
              <div key={booking.id} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-card">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="font-semibold text-gray-900">{booking.hotel?.name}</h3>
                      <BookingStatusBadge status={booking.status} />
                    </div>
                    <div className="flex items-center gap-1.5 text-sm text-gray-500">
                      <MapPin className="h-3.5 w-3.5" />
                      {booking.hotel?.city}
                    </div>
                    <div className="mt-2 text-sm text-gray-500">
                      <span className="font-medium text-gray-700">{booking.room?.name}</span>
                      {" · "}{formatDate(booking.checkIn)} → {formatDate(booking.checkOut)}
                      {" · "}{booking.nights} night{booking.nights !== 1 ? "s" : ""}
                    </div>
                    <div className="mt-1 text-xs text-gray-400">Ref: {booking.bookingRef}</div>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-luxury-red-700">{formatCurrency(Number(booking.totalAmount))}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{booking.paymentStatus}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
