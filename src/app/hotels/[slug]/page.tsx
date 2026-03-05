import { notFound } from "next/navigation";
import Image from "next/image";
import { getCurrentUser } from "@/lib/auth";
import { getHotelBySlug } from "@/services/hotel.service";
import { Navbar } from "@/components/layout/navbar";
import { StarRating } from "@/components/ui/star-rating";
import { Badge } from "@/components/ui/badge";
import { RoomCard } from "./room-card";
import { ReviewsList } from "./reviews-list";
import { MapPin, Phone, Mail, Globe, Clock, Wifi, Dumbbell, CheckCircle2 } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface Props { params: { slug: string } }

export default async function HotelDetailPage({ params }: Props) {
  const [user, hotel] = await Promise.all([
    getCurrentUser(),
    getHotelBySlug(params.slug),
  ]);

  if (!hotel || hotel.status !== "ACTIVE") notFound();

  return (
    <div className="min-h-screen bg-white">
      <Navbar user={user} />

      {/* Hero Gallery */}
      <div className="relative h-[400px] md:h-[500px] bg-gray-900 overflow-hidden">
        {hotel.coverImage ? (
          <Image
            src={hotel.coverImage}
            alt={hotel.name}
            fill
            priority
            className="object-cover opacity-90"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-gray-800 to-gray-900">
            <span className="text-8xl font-bold text-gray-600">{hotel.name[0]}</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <div className="absolute bottom-6 left-6 right-6">
          <div className="flex items-end justify-between">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">{hotel.name}</h1>
              <div className="flex items-center gap-2 text-white/80">
                <MapPin className="h-4 w-4" />
                <span className="text-sm">{hotel.address}, {hotel.city}, {hotel.country}</span>
              </div>
            </div>
            {hotel.ratingCount > 0 && (
              <div className="hidden md:flex flex-col items-end">
                <div className="flex items-center gap-2">
                  <StarRating rating={hotel.ratingAvg} size="lg" />
                  <span className="text-2xl font-bold text-white">{hotel.ratingAvg.toFixed(1)}</span>
                </div>
                <span className="text-sm text-white/70">{hotel.ratingCount} reviews</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-10">
            {/* About */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-4">About this hotel</h2>
              <p className="text-gray-600 leading-relaxed">{hotel.description}</p>
            </section>

            {/* Amenities */}
            {hotel.amenities.length > 0 && (
              <section>
                <h2 className="text-xl font-bold text-gray-900 mb-4">Amenities</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {hotel.amenities.map((amenity) => (
                    <div key={amenity} className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle2 className="h-4 w-4 text-luxury-red-600 shrink-0" />
                      {amenity}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Rooms */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-4">Available Rooms</h2>
              {hotel.rooms.length === 0 ? (
                <p className="text-gray-500">No rooms available at this time.</p>
              ) : (
                <div className="space-y-4">
                  {hotel.rooms.map((room) => (
                    <RoomCard key={room.id} room={room} hotelId={hotel.id} userId={user?.id} />
                  ))}
                </div>
              )}
            </section>

            {/* Reviews */}
            <section>
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Guest Reviews
                {hotel.ratingCount > 0 && (
                  <span className="ml-2 text-base font-normal text-gray-500">
                    ({hotel.ratingCount})
                  </span>
                )}
              </h2>
              <ReviewsList
                reviews={hotel.reviews as any}
                hotelId={hotel.id}
                ratingAvg={hotel.ratingAvg}
                ratingCount={hotel.ratingCount}
              />
            </section>
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            {/* Contact Info */}
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-card">
              <h3 className="font-semibold text-gray-900 mb-4">Hotel Information</h3>
              <div className="space-y-3 text-sm">
                {hotel.phone && (
                  <div className="flex items-center gap-3 text-gray-600">
                    <Phone className="h-4 w-4 text-luxury-red-600 shrink-0" />
                    {hotel.phone}
                  </div>
                )}
                {hotel.email && (
                  <div className="flex items-center gap-3 text-gray-600">
                    <Mail className="h-4 w-4 text-luxury-red-600 shrink-0" />
                    {hotel.email}
                  </div>
                )}
                {hotel.website && (
                  <div className="flex items-center gap-3 text-gray-600">
                    <Globe className="h-4 w-4 text-luxury-red-600 shrink-0" />
                    <a href={hotel.website} target="_blank" rel="noopener noreferrer" className="hover:text-luxury-red-700 truncate">
                      Visit website
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Policies */}
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-card">
              <h3 className="font-semibold text-gray-900 mb-4">Policies</h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-gray-500">
                    <Clock className="h-4 w-4" /> Check-in
                  </div>
                  <span className="font-medium text-gray-900">{hotel.checkInTime}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-gray-500">
                    <Clock className="h-4 w-4" /> Check-out
                  </div>
                  <span className="font-medium text-gray-900">{hotel.checkOutTime}</span>
                </div>
              </div>
              {hotel.policies && (
                <p className="mt-4 text-xs text-gray-500 leading-relaxed">{hotel.policies}</p>
              )}
            </div>

            {/* Rating summary */}
            {hotel.ratingCount > 0 && (
              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-card">
                <h3 className="font-semibold text-gray-900 mb-3">Guest Rating</h3>
                <div className="flex items-center gap-3">
                  <div className="text-4xl font-bold text-luxury-red-700">
                    {hotel.ratingAvg.toFixed(1)}
                  </div>
                  <div>
                    <StarRating rating={hotel.ratingAvg} size="md" />
                    <p className="text-xs text-gray-500 mt-1">{hotel.ratingCount} verified reviews</p>
                  </div>
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
