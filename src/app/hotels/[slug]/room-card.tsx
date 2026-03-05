"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Room } from "@prisma/client";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, BedDouble, Bath, Maximize2 } from "lucide-react";

interface RoomCardProps {
  room: Room;
  hotelId: string;
  userId?: string;
}

export function RoomCard({ room, hotelId, userId }: RoomCardProps) {
  const router = useRouter();
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [loading, setLoading] = useState(false);
  const [showBooking, setShowBooking] = useState(false);
  const [error, setError] = useState("");

  const today = new Date().toISOString().split("T")[0];

  async function handleBook() {
    if (!userId) { router.push("/login"); return; }
    if (!checkIn || !checkOut) { setError("Please select check-in and check-out dates"); return; }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hotelId,
          roomId: room.id,
          checkIn,
          checkOut,
          adults: 1,
          guestName: "Guest",
          guestEmail: "guest@example.com",
        }),
      });
      const json = await res.json();
      if (!res.ok) { setError(json.message || "Booking failed"); return; }
      router.push("/dashboard");
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  }

  const TYPE_LABELS: Record<string, string> = {
    STANDARD: "Standard",
    DELUXE: "Deluxe",
    SUITE: "Suite",
    PRESIDENTIAL: "Presidential",
    PENTHOUSE: "Penthouse",
  };

  return (
    <div className="rounded-2xl border border-gray-100 bg-white shadow-card overflow-hidden">
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="font-semibold text-gray-900">{room.name}</h3>
              <Badge variant="info">{TYPE_LABELS[room.type] || room.type}</Badge>
            </div>
            {room.description && (
              <p className="text-sm text-gray-500 mb-3 line-clamp-2">{room.description}</p>
            )}
            <div className="flex flex-wrap gap-4 text-sm text-gray-500">
              <span className="flex items-center gap-1.5">
                <Users className="h-4 w-4" /> {room.capacity} guests
              </span>
              <span className="flex items-center gap-1.5">
                <BedDouble className="h-4 w-4" /> {room.bedCount} bed{room.bedCount !== 1 ? "s" : ""}
              </span>
              <span className="flex items-center gap-1.5">
                <Bath className="h-4 w-4" /> {room.bathCount} bath
              </span>
              {room.size && (
                <span className="flex items-center gap-1.5">
                  <Maximize2 className="h-4 w-4" /> {room.size} m²
                </span>
              )}
            </div>
          </div>
          <div className="text-right shrink-0">
            <p className="text-2xl font-bold text-luxury-red-700">
              {formatCurrency(Number(room.pricePerNight))}
            </p>
            <p className="text-xs text-gray-400">per night</p>
          </div>
        </div>

        {/* Amenities */}
        {room.amenities.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {room.amenities.slice(0, 5).map((a) => (
              <span key={a} className="rounded-md bg-gray-50 px-2 py-0.5 text-xs text-gray-600">{a}</span>
            ))}
          </div>
        )}

        {/* Booking Panel */}
        {showBooking ? (
          <div className="mt-4 border-t border-gray-100 pt-4">
            {error && (
              <div className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
            )}
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Check-in</label>
                <input
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  min={today}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-luxury-red-200"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Check-out</label>
                <input
                  type="date"
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  min={checkIn || today}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-luxury-red-200"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleBook} loading={loading} className="flex-1">
                Confirm Booking
              </Button>
              <Button variant="ghost" onClick={() => setShowBooking(false)}>Cancel</Button>
            </div>
          </div>
        ) : (
          <div className="mt-4 flex justify-end">
            <Button
              onClick={() => setShowBooking(true)}
              disabled={!room.isAvailable}
            >
              {room.isAvailable ? "Book Now" : "Unavailable"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
