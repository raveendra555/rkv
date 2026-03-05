import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { getHotelsByOwner } from "@/services/hotel.service";
import { getHotelBookings } from "@/services/booking.service";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { BookingStatusBadge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Calendar } from "lucide-react";

export default async function AdminBookingsPage() {
  let user;
  try {
    user = await requireRole("ADMIN");
  } catch {
    redirect("/login");
  }

  const { data: hotels } = await getHotelsByOwner(user.id, 1, 1);
  const firstHotel = hotels[0];

  const bookings = firstHotel
    ? await getHotelBookings(firstHotel.id, 1, 25)
    : { data: [], pagination: { total: 0 } };

  return (
    <DashboardShell user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Bookings</h1>
          <p className="text-gray-500 mt-1">
            {(bookings as any).pagination.total} total bookings
            {firstHotel && ` for ${firstHotel.name}`}
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-card">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                {["Guest", "Room", "Check-in", "Check-out", "Nights", "Revenue", "Status"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {(bookings as any).data.map((b: any) => (
                <tr key={b.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{b.guestName}</p>
                    <p className="text-xs text-gray-400">{b.guestEmail}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{b.room?.name}</td>
                  <td className="px-4 py-3 text-gray-500">{formatDate(b.checkIn)}</td>
                  <td className="px-4 py-3 text-gray-500">{formatDate(b.checkOut)}</td>
                  <td className="px-4 py-3 text-gray-500">{b.nights}</td>
                  <td className="px-4 py-3 font-semibold text-luxury-red-700">
                    {formatCurrency(Number(b.hotelEarnings))}
                  </td>
                  <td className="px-4 py-3"><BookingStatusBadge status={b.status} /></td>
                </tr>
              ))}
              {(bookings as any).data.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-gray-400">
                    <Calendar className="h-8 w-8 mx-auto mb-2 text-gray-200" />
                    No bookings yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
}
