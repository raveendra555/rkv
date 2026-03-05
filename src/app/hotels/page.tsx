import { Suspense } from "react";
import { Navbar } from "@/components/layout/navbar";
import { HotelCard } from "@/components/hotels/hotel-card";
import { getCurrentUser } from "@/lib/auth";
import { listHotels } from "@/services/hotel.service";
import { parsePaginationParams } from "@/lib/utils";
import { HotelsClient } from "./hotels-client";

interface PageProps {
  searchParams: Record<string, string | undefined>;
}

export default async function HotelsPage({ searchParams }: PageProps) {
  const sp = new URLSearchParams(
    Object.entries(searchParams).filter(([, v]) => v !== undefined) as [string, string][]
  );
  const { page, pageSize } = parsePaginationParams(sp);

  const filters = {
    city: searchParams.city,
    country: searchParams.country,
    minPrice: searchParams.minPrice ? Number(searchParams.minPrice) : undefined,
    maxPrice: searchParams.maxPrice ? Number(searchParams.maxPrice) : undefined,
    minRating: searchParams.minRating ? Number(searchParams.minRating) : undefined,
    sortBy: (searchParams.sortBy as "price_asc" | "price_desc" | "rating" | "newest") || "newest",
  };

  const [user, result] = await Promise.all([
    getCurrentUser(),
    listHotels(page, pageSize, filters),
  ]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} />
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            {searchParams.city ? `Hotels in ${searchParams.city}` : "All Hotels"}
          </h1>
          <p className="mt-1 text-gray-500">{result.pagination.total} properties found</p>
        </div>

        <HotelsClient initialData={result} initialFilters={filters} />
      </main>
    </div>
  );
}
