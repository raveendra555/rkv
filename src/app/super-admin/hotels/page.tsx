import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { HotelStatusBadge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { HotelActionsClient } from "./hotel-actions-client";
import { formatDate } from "@/lib/utils";
import { Hotel } from "lucide-react";

export default async function SuperAdminHotelsPage() {
  let user;
  try {
    user = await requireRole("SUPER_ADMIN");
  } catch {
    redirect("/login");
  }

  const hotels = await prisma.hotel.findMany({
    include: {
      owner: { select: { id: true, name: true, email: true } },
      _count: { select: { bookings: true, rooms: true, reviews: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <DashboardShell user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">All Hotels</h1>
          <p className="text-gray-500 mt-1">{hotels.length} properties registered</p>
        </div>

        <div className="space-y-3">
          {hotels.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-16 text-center">
              <Hotel className="h-12 w-12 text-gray-200 mx-auto mb-4" />
              <p className="text-gray-500">No hotels registered yet.</p>
            </div>
          ) : (
            hotels.map((hotel) => (
              <Card key={hotel.id}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h3 className="font-semibold text-gray-900">{hotel.name}</h3>
                        <HotelStatusBadge status={hotel.status} />
                      </div>
                      <p className="text-sm text-gray-500">{hotel.city}, {hotel.country}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        Owner: {hotel.owner.name} ({hotel.owner.email})
                      </p>
                      <div className="flex gap-4 mt-2 text-xs text-gray-400">
                        <span>{hotel._count.rooms} rooms</span>
                        <span>{hotel._count.bookings} bookings</span>
                        <span>{hotel._count.reviews} reviews</span>
                        <span>Added {formatDate(hotel.createdAt)}</span>
                      </div>
                    </div>
                    <HotelActionsClient hotelId={hotel.id} status={hotel.status} />
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
