import { redirect } from "next/navigation";
import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { getHotelsByOwner } from "@/services/hotel.service";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { HotelStatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Hotel, Plus, Star } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export default async function AdminHotelsPage() {
  let user;
  try {
    user = await requireRole("ADMIN");
  } catch {
    redirect("/login");
  }

  const { data: hotels, pagination } = await getHotelsByOwner(user.id, 1, 20);

  return (
    <DashboardShell user={user}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Hotels</h1>
            <p className="text-gray-500 mt-1">{pagination.total} propert{pagination.total !== 1 ? "ies" : "y"}</p>
          </div>
          <Link href="/admin/hotels/new">
            <Button>
              <Plus className="h-4 w-4" /> Add Hotel
            </Button>
          </Link>
        </div>

        {hotels.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-16 text-center">
            <Hotel className="h-16 w-16 text-gray-200 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-700 mb-2">No hotels yet</h3>
            <p className="text-gray-400 mb-6">Add your first property to start receiving bookings.</p>
            <Link href="/admin/hotels/new">
              <Button>Add Hotel</Button>
            </Link>
          </div>
        ) : (
          <div className="grid gap-4">
            {hotels.map((hotel: any) => (
              <div key={hotel.id} className="flex items-center justify-between rounded-2xl border border-gray-100 bg-white p-5 shadow-card">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-luxury-red-50 text-luxury-red-700 font-bold text-lg shrink-0">
                    {hotel.name[0]}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-gray-900">{hotel.name}</h3>
                      <HotelStatusBadge status={hotel.status} />
                    </div>
                    <p className="text-sm text-gray-500 mt-0.5">{hotel.city}, {hotel.country}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                      <span>{hotel._count?.bookings || 0} bookings</span>
                      <span>{hotel.rooms?.length || 0} room types</span>
                      {hotel.ratingCount > 0 && (
                        <span className="flex items-center gap-1">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                          {hotel.ratingAvg?.toFixed(1)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Link href={`/hotels/${hotel.slug}`} target="_blank">
                    <Button variant="ghost" size="sm">Preview</Button>
                  </Link>
                  <Link href={`/admin/hotels/${hotel.id}`}>
                    <Button variant="outline" size="sm">Manage</Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
