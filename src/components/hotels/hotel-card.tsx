import Link from "next/link";
import Image from "next/image";
import { MapPin, Star, Wifi, Dumbbell, Pool } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import type { Hotel, Room } from "@prisma/client";

interface HotelCardProps {
  hotel: Hotel & { rooms: Room[] };
}

const AMENITY_ICONS: Record<string, React.ReactNode> = {
  wifi: <Wifi className="h-3.5 w-3.5" />,
  gym: <Dumbbell className="h-3.5 w-3.5" />,
  pool: <Pool className="h-3.5 w-3.5" />,
};

export function HotelCard({ hotel }: HotelCardProps) {
  const minPrice = hotel.rooms.length > 0
    ? Math.min(...hotel.rooms.map((r) => Number(r.pricePerNight)))
    : 0;

  return (
    <Link href={`/hotels/${hotel.slug}`} className="group block">
      <div className="overflow-hidden rounded-2xl bg-white border border-gray-100 shadow-card transition-shadow duration-300 group-hover:shadow-card-hover">
        {/* Image */}
        <div className="relative h-52 w-full overflow-hidden bg-gray-100">
          {hotel.coverImage ? (
            <Image
              src={hotel.coverImage}
              alt={hotel.name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-gray-200 to-gray-300">
              <span className="text-4xl font-bold text-gray-400">{hotel.name[0]}</span>
            </div>
          )}
          {/* Status overlay */}
          <div className="absolute top-3 right-3">
            <span className="rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-luxury-red-700 backdrop-blur-sm shadow-sm">
              From {formatCurrency(minPrice)}/night
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-gray-900 line-clamp-1 group-hover:text-luxury-red-700 transition-colors">
              {hotel.name}
            </h3>
            {hotel.ratingCount > 0 && (
              <div className="flex items-center gap-1 shrink-0">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                <span className="text-sm font-semibold text-gray-800">{hotel.ratingAvg.toFixed(1)}</span>
                <span className="text-xs text-gray-400">({hotel.ratingCount})</span>
              </div>
            )}
          </div>

          <div className="mt-1.5 flex items-center gap-1 text-xs text-gray-500">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="line-clamp-1">{hotel.city}, {hotel.country}</span>
          </div>

          {hotel.amenities.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {hotel.amenities.slice(0, 4).map((amenity) => (
                <span
                  key={amenity}
                  className="flex items-center gap-1 rounded-md bg-gray-50 px-2 py-0.5 text-xs text-gray-600"
                >
                  {AMENITY_ICONS[amenity.toLowerCase()] || null}
                  {amenity}
                </span>
              ))}
            </div>
          )}

          <div className="mt-4 flex items-center justify-between">
            <div className="text-xs text-gray-500">
              {hotel.rooms.length} room type{hotel.rooms.length !== 1 ? "s" : ""}
            </div>
            <span className="text-sm font-bold text-luxury-red-700">
              {minPrice > 0 ? formatCurrency(minPrice) : "Inquire"}<span className="text-xs font-normal text-gray-400">/night</span>
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
