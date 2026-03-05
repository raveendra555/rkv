"use client";

import { useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { HotelCard } from "@/components/hotels/hotel-card";
import { Pagination } from "@/components/ui/pagination";
import { Button } from "@/components/ui/button";
import { SlidersHorizontal, Star } from "lucide-react";
import type { PaginatedResponse, HotelFilters } from "@/types";
import type { Hotel, Room } from "@prisma/client";

interface Props {
  initialData: PaginatedResponse<Hotel & { rooms: Room[] }>;
  initialFilters: HotelFilters;
}

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "rating", label: "Top Rated" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
];

export function HotelsClient({ initialData, initialFilters }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(false);
  const [sortBy, setSortBy] = useState(initialFilters.sortBy || "newest");
  const [minRating, setMinRating] = useState(initialFilters.minRating || 0);
  const [showFilters, setShowFilters] = useState(false);

  const fetchHotels = useCallback(async (page: number, overrides: Partial<HotelFilters> = {}) => {
    setLoading(true);
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(page));
    params.set("sortBy", overrides.sortBy || sortBy);
    if (overrides.minRating !== undefined) params.set("minRating", String(overrides.minRating));
    else if (minRating > 0) params.set("minRating", String(minRating));

    try {
      const res = await fetch(`/api/hotels?${params.toString()}`);
      const json = await res.json();
      if (json.success) setData(json.data);
    } finally {
      setLoading(false);
    }
    router.push(`/hotels?${params.toString()}`, { scroll: false });
  }, [sortBy, minRating, searchParams, router]);

  function handleSortChange(value: string) {
    setSortBy(value as HotelFilters["sortBy"]);
    fetchHotels(1, { sortBy: value as HotelFilters["sortBy"] });
  }

  function handleRatingFilter(r: number) {
    const next = minRating === r ? 0 : r;
    setMinRating(next);
    fetchHotels(1, { minRating: next });
  }

  return (
    <div>
      {/* Filter Bar */}
      <div className="mb-6 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </Button>
          {[4, 4.5].map((r) => (
            <button
              key={r}
              onClick={() => handleRatingFilter(r)}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium border transition-colors
                ${minRating === r
                  ? "bg-luxury-red-700 text-white border-luxury-red-700"
                  : "bg-white text-gray-700 border-gray-200 hover:border-luxury-red-300"}`}
            >
              <Star className="h-3.5 w-3.5 fill-current" />
              {r}+
            </button>
          ))}
        </div>

        <select
          value={sortBy}
          onChange={(e) => handleSortChange(e.target.value)}
          className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-luxury-red-200"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      {/* Hotels Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-2xl overflow-hidden">
              <div className="h-52 shimmer" />
              <div className="p-4 space-y-3">
                <div className="h-4 w-3/4 shimmer rounded" />
                <div className="h-3 w-1/2 shimmer rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : data.data.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-xl font-semibold text-gray-500">No hotels found</p>
          <p className="text-gray-400 mt-2">Try adjusting your search criteria</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.data.map((hotel) => (
              <HotelCard key={hotel.id} hotel={hotel} />
            ))}
          </div>
          <div className="mt-10">
            <Pagination
              pagination={data.pagination}
              onPageChange={(p) => fetchHotels(p)}
            />
          </div>
        </>
      )}
    </div>
  );
}
