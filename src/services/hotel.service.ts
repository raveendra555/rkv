import { prisma } from "@/lib/prisma";
import { cacheGet, cacheSet, cacheDel, cacheDelPattern, CACHE_KEYS, CACHE_TTL } from "@/lib/redis";
import { uniqueSlug, buildPagination } from "@/lib/utils";
import type { HotelFilters, CreateHotelInput, CreateRoomInput, PaginatedResponse } from "@/types";
import type { Hotel, Room, Prisma } from "@prisma/client";

// ─── Hotel Service ────────────────────────────────────────────────────────────

export async function listHotels(
  page: number,
  pageSize: number,
  filters: HotelFilters = {}
): Promise<PaginatedResponse<Hotel & { rooms: Room[] }>> {
  const filterKey = JSON.stringify(filters);
  const cacheKey = CACHE_KEYS.hotels(page, filterKey);

  const cached = await cacheGet<PaginatedResponse<Hotel & { rooms: Room[] }>>(cacheKey);
  if (cached) return cached;

  const where: Prisma.HotelWhereInput = {
    status: "ACTIVE",
    ...(filters.city ? { city: { contains: filters.city, mode: "insensitive" } } : {}),
    ...(filters.country ? { country: { contains: filters.country, mode: "insensitive" } } : {}),
    ...(filters.minRating ? { ratingAvg: { gte: filters.minRating } } : {}),
    ...(filters.amenities?.length
      ? { amenities: { hasSome: filters.amenities } }
      : {}),
    ...(filters.minPrice || filters.maxPrice
      ? {
          rooms: {
            some: {
              pricePerNight: {
                ...(filters.minPrice ? { gte: filters.minPrice } : {}),
                ...(filters.maxPrice ? { lte: filters.maxPrice } : {}),
              },
              isAvailable: true,
            },
          },
        }
      : {}),
  };

  const orderBy: Prisma.HotelOrderByWithRelationInput =
    filters.sortBy === "price_asc"
      ? { rooms: { _count: "asc" } }
      : filters.sortBy === "price_desc"
      ? { rooms: { _count: "desc" } }
      : filters.sortBy === "rating"
      ? { ratingAvg: "desc" }
      : { createdAt: "desc" };

  const [total, hotels] = await Promise.all([
    prisma.hotel.count({ where }),
    prisma.hotel.findMany({
      where,
      include: {
        rooms: {
          where: { isAvailable: true },
          orderBy: { pricePerNight: "asc" },
          take: 3,
        },
      },
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  const result = { data: hotels, pagination: buildPagination(total, page, pageSize) };
  await cacheSet(cacheKey, result, CACHE_TTL.MEDIUM);
  return result;
}

export async function getHotelById(id: string) {
  const cacheKey = CACHE_KEYS.hotel(id);
  const cached = await cacheGet<Hotel>(cacheKey);
  if (cached) return cached;

  const hotel = await prisma.hotel.findUnique({
    where: { id },
    include: {
      rooms: { orderBy: { pricePerNight: "asc" } },
      owner: { select: { id: true, name: true, email: true, avatar: true } },
      reviews: {
        where: { isApproved: true, isPublic: true },
        include: { user: { select: { id: true, name: true, avatar: true } } },
        orderBy: { createdAt: "desc" },
        take: 10,
      },
    },
  });

  if (hotel) await cacheSet(cacheKey, hotel, CACHE_TTL.LONG);
  return hotel;
}

export async function getHotelBySlug(slug: string) {
  const hotel = await prisma.hotel.findUnique({
    where: { slug },
    include: {
      rooms: { orderBy: { pricePerNight: "asc" } },
      owner: { select: { id: true, name: true, email: true, avatar: true } },
      reviews: {
        where: { isApproved: true, isPublic: true },
        include: { user: { select: { id: true, name: true, avatar: true } } },
        orderBy: { createdAt: "desc" },
        take: 10,
      },
    },
  });
  return hotel;
}

export async function getHotelsByOwner(ownerId: string, page: number, pageSize: number) {
  const [total, hotels] = await Promise.all([
    prisma.hotel.count({ where: { ownerId } }),
    prisma.hotel.findMany({
      where: { ownerId },
      include: {
        rooms: { select: { id: true, pricePerNight: true, type: true } },
        _count: { select: { bookings: true, reviews: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);
  return { data: hotels, pagination: buildPagination(total, page, pageSize) };
}

export async function createHotel(ownerId: string, input: CreateHotelInput) {
  const slug = uniqueSlug(input.name);
  const hotel = await prisma.hotel.create({
    data: { ...input, ownerId, slug, status: "PENDING_APPROVAL" },
  });
  await cacheDelPattern("hotels:list:*");
  return hotel;
}

export async function updateHotel(id: string, data: Partial<CreateHotelInput>) {
  const hotel = await prisma.hotel.update({ where: { id }, data });
  await Promise.all([
    cacheDel(CACHE_KEYS.hotel(id)),
    cacheDelPattern("hotels:list:*"),
  ]);
  return hotel;
}

export async function approveHotel(id: string) {
  const hotel = await prisma.hotel.update({
    where: { id },
    data: { status: "ACTIVE" },
  });
  await cacheDel(CACHE_KEYS.hotel(id));
  await cacheDelPattern("hotels:list:*");
  return hotel;
}

export async function suspendHotel(id: string) {
  const hotel = await prisma.hotel.update({
    where: { id },
    data: { status: "SUSPENDED" },
  });
  await cacheDel(CACHE_KEYS.hotel(id));
  await cacheDelPattern("hotels:list:*");
  return hotel;
}

// ─── Room Service ─────────────────────────────────────────────────────────────

export async function createRoom(input: CreateRoomInput) {
  const room = await prisma.room.create({ data: input });
  await cacheDel(CACHE_KEYS.hotel(input.hotelId));
  return room;
}

export async function updateRoom(id: string, hotelId: string, data: Partial<CreateRoomInput>) {
  const room = await prisma.room.update({ where: { id }, data });
  await cacheDel(CACHE_KEYS.hotel(hotelId));
  return room;
}

export async function deleteRoom(id: string, hotelId: string) {
  await prisma.room.delete({ where: { id } });
  await cacheDel(CACHE_KEYS.hotel(hotelId));
}

export async function checkRoomAvailability(
  roomId: string,
  checkIn: Date,
  checkOut: Date
): Promise<boolean> {
  const overlapping = await prisma.booking.count({
    where: {
      roomId,
      status: { notIn: ["CANCELLED", "REFUNDED"] },
      AND: [
        { checkIn: { lt: checkOut } },
        { checkOut: { gt: checkIn } },
      ],
    },
  });
  return overlapping === 0;
}
