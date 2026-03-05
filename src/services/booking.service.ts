import { prisma } from "@/lib/prisma";
import { cacheGet, cacheSet, cacheDel, CACHE_KEYS, CACHE_TTL } from "@/lib/redis";
import { calcNights, calcCommission, buildPagination } from "@/lib/utils";
import { checkRoomAvailability } from "./hotel.service";
import { createPaymentIntent, toStripeAmount, PLATFORM_COMMISSION_RATE } from "@/lib/stripe";
import type { CreateBookingInput, PaginatedResponse } from "@/types";
import type { Booking, BookingStatus } from "@prisma/client";

// ─── Booking Service ──────────────────────────────────────────────────────────

export async function createBooking(userId: string, input: CreateBookingInput) {
  const checkIn = new Date(input.checkIn);
  const checkOut = new Date(input.checkOut);

  if (checkIn >= checkOut) throw new Error("Check-out must be after check-in");
  if (checkIn < new Date()) throw new Error("Check-in cannot be in the past");

  // Verify room & availability
  const room = await prisma.room.findUnique({
    where: { id: input.roomId, hotelId: input.hotelId, isAvailable: true },
    include: { hotel: { select: { commissionRate: true, status: true } } },
  });

  if (!room) throw new Error("Room not found or unavailable");
  if (room.hotel.status !== "ACTIVE") throw new Error("Hotel is not accepting bookings");

  const available = await checkRoomAvailability(input.roomId, checkIn, checkOut);
  if (!available) throw new Error("Room is not available for selected dates");

  // Calculate pricing
  const nights = calcNights(checkIn, checkOut);
  const pricePerNight = Number(room.pricePerNight);
  const subtotal = pricePerNight * nights;
  const taxRate = 0.1; // 10% tax
  const taxAmount = Math.round(subtotal * taxRate * 100) / 100;
  const totalAmount = subtotal + taxAmount;

  const commissionRate = room.hotel.commissionRate ?? PLATFORM_COMMISSION_RATE;
  const { commissionAmount, hotelEarnings } = calcCommission(subtotal, commissionRate);

  // Create Stripe PaymentIntent
  const paymentIntent = await createPaymentIntent({
    amount: toStripeAmount(totalAmount),
    metadata: {
      userId,
      hotelId: input.hotelId,
      roomId: input.roomId,
      checkIn: input.checkIn,
      checkOut: input.checkOut,
    },
  });

  // Create booking in transaction
  const booking = await prisma.$transaction(async (tx) => {
    const booking = await tx.booking.create({
      data: {
        userId,
        hotelId: input.hotelId,
        roomId: input.roomId,
        checkIn,
        checkOut,
        nights,
        adults: input.adults,
        children: input.children ?? 0,
        pricePerNight,
        subtotal,
        taxAmount,
        totalAmount,
        commissionRate,
        commissionAmount,
        hotelEarnings,
        guestName: input.guestName,
        guestEmail: input.guestEmail,
        guestPhone: input.guestPhone,
        specialRequests: input.specialRequests,
        stripePaymentIntentId: paymentIntent.id,
        status: "PENDING",
        paymentStatus: "PENDING",
      },
    });

    await tx.commission.create({
      data: {
        bookingId: booking.id,
        hotelId: input.hotelId,
        amount: commissionAmount,
        rate: commissionRate,
        status: "PENDING",
      },
    });

    return booking;
  });

  await cacheDel(CACHE_KEYS.userBookings(userId, 1));
  return { booking, clientSecret: paymentIntent.client_secret };
}

export async function confirmBookingPayment(
  paymentIntentId: string,
  stripeChargeId: string
) {
  return prisma.$transaction(async (tx) => {
    const booking = await tx.booking.update({
      where: { stripePaymentIntentId: paymentIntentId },
      data: {
        status: "CONFIRMED",
        paymentStatus: "PAID",
        stripeChargeId,
      },
    });
    await cacheDel(CACHE_KEYS.userBookings(booking.userId, 1));
    return booking;
  });
}

export async function cancelBooking(bookingId: string, userId: string) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
  });

  if (!booking) throw new Error("Booking not found");
  if (booking.userId !== userId) throw new Error("Unauthorized");
  if (!["PENDING", "CONFIRMED"].includes(booking.status)) {
    throw new Error("Booking cannot be cancelled");
  }

  const updated = await prisma.booking.update({
    where: { id: bookingId },
    data: { status: "CANCELLED" },
  });

  await cacheDel(CACHE_KEYS.userBookings(userId, 1));
  return updated;
}

export async function getUserBookings(
  userId: string,
  page: number,
  pageSize: number
): Promise<PaginatedResponse<Booking>> {
  const cacheKey = CACHE_KEYS.userBookings(userId, page);
  const cached = await cacheGet<PaginatedResponse<Booking>>(cacheKey);
  if (cached) return cached;

  const [total, bookings] = await Promise.all([
    prisma.booking.count({ where: { userId } }),
    prisma.booking.findMany({
      where: { userId },
      include: {
        hotel: { select: { id: true, name: true, city: true, coverImage: true } },
        room: { select: { id: true, name: true, type: true } },
        review: { select: { id: true, rating: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  const result = { data: bookings, pagination: buildPagination(total, page, pageSize) };
  await cacheSet(cacheKey, result, CACHE_TTL.SHORT);
  return result;
}

export async function getHotelBookings(
  hotelId: string,
  page: number,
  pageSize: number,
  status?: BookingStatus
) {
  const where = { hotelId, ...(status ? { status } : {}) };
  const [total, bookings] = await Promise.all([
    prisma.booking.count({ where }),
    prisma.booking.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, email: true, avatar: true } },
        room: { select: { id: true, name: true, type: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);
  return { data: bookings, pagination: buildPagination(total, page, pageSize) };
}

export async function getAllBookings(
  page: number,
  pageSize: number,
  status?: BookingStatus
) {
  const where = status ? { status } : {};
  const [total, bookings] = await Promise.all([
    prisma.booking.count({ where }),
    prisma.booking.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, email: true } },
        hotel: { select: { id: true, name: true, city: true } },
        room: { select: { id: true, name: true, type: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);
  return { data: bookings, pagination: buildPagination(total, page, pageSize) };
}
