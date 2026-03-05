"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, MapPin, Calendar, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

export function SearchBar() {
  const router = useRouter();
  const [city, setCity] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(2);

  function handleSearch() {
    const params = new URLSearchParams();
    if (city) params.set("city", city);
    if (checkIn) params.set("checkIn", checkIn);
    if (checkOut) params.set("checkOut", checkOut);
    if (guests > 1) params.set("guests", String(guests));
    router.push(`/hotels?${params.toString()}`);
  }

  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="w-full max-w-4xl">
      <div className="flex flex-col md:flex-row gap-0 rounded-2xl bg-white shadow-[0_8px_48px_rgba(0,0,0,0.16)] overflow-hidden border border-gray-100">
        {/* Destination */}
        <div className="flex-1 flex items-center gap-3 px-5 py-4 border-b md:border-b-0 md:border-r border-gray-100">
          <MapPin className="h-5 w-5 text-luxury-red-700 shrink-0" />
          <div className="flex-1">
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400">Destination</label>
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="City, country..."
              className="w-full mt-0.5 text-sm text-gray-900 placeholder-gray-400 bg-transparent focus:outline-none"
            />
          </div>
        </div>

        {/* Check In */}
        <div className="flex-1 flex items-center gap-3 px-5 py-4 border-b md:border-b-0 md:border-r border-gray-100">
          <Calendar className="h-5 w-5 text-luxury-red-700 shrink-0" />
          <div className="flex-1">
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400">Check In</label>
            <input
              type="date"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              min={today}
              className="w-full mt-0.5 text-sm text-gray-900 bg-transparent focus:outline-none"
            />
          </div>
        </div>

        {/* Check Out */}
        <div className="flex-1 flex items-center gap-3 px-5 py-4 border-b md:border-b-0 md:border-r border-gray-100">
          <Calendar className="h-5 w-5 text-luxury-red-700 shrink-0" />
          <div className="flex-1">
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400">Check Out</label>
            <input
              type="date"
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              min={checkIn || today}
              className="w-full mt-0.5 text-sm text-gray-900 bg-transparent focus:outline-none"
            />
          </div>
        </div>

        {/* Guests */}
        <div className="flex items-center gap-3 px-5 py-4 border-b md:border-b-0 md:border-r border-gray-100">
          <Users className="h-5 w-5 text-luxury-red-700 shrink-0" />
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400">Guests</label>
            <div className="flex items-center gap-2 mt-0.5">
              <button onClick={() => setGuests(Math.max(1, guests - 1))} className="text-gray-500 hover:text-gray-800 text-lg leading-none">−</button>
              <span className="text-sm font-medium text-gray-900 w-4 text-center">{guests}</span>
              <button onClick={() => setGuests(Math.min(10, guests + 1))} className="text-gray-500 hover:text-gray-800 text-lg leading-none">+</button>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="px-4 py-3 flex items-center">
          <Button onClick={handleSearch} size="lg" className="w-full md:w-auto gap-2 px-8">
            <Search className="h-4 w-4" />
            Search
          </Button>
        </div>
      </div>
    </div>
  );
}
