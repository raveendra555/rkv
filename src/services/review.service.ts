import { prisma } from "@/lib/prisma";
import { updateRatingAvg, buildPagination } from "@/lib/utils";
import { cacheDel, CACHE_KEYS } from "@/lib/redis";
import type { CreateReviewInput, PaginatedResponse } from "@/types";
import type { Review } from "@prisma/client";

// ─── Review Service ───────────────────────────────────────────────────────────

export async function createReview(userId: string, input: CreateReviewInput) {
  // Verify booking belongs to user and is completed
  const booking = await prisma.booking.findUnique({
    where: { id: input.bookingId },
    include: { review: { select: { id: true } } },
  });

  if (!booking) throw new Error("Booking not found");
  if (booking.userId !== userId) throw new Error("Unauthorized");
  if (!["CHECKED_OUT", "CONFIRMED"].includes(booking.status)) {
    throw new Error("You can only review completed bookings");
  }
  if (booking.review) throw new Error("You have already reviewed this booking");

  if (input.rating < 1 || input.rating > 5) {
    throw new Error("Rating must be between 1 and 5");
  }

  const review = await prisma.$transaction(async (tx) => {
    // Create review
    const review = await tx.review.create({
      data: {
        userId,
        hotelId: booking.hotelId,
        bookingId: input.bookingId,
        rating: input.rating,
        title: input.title,
        comment: input.comment,
        cleanlinessRating: input.cleanlinessRating,
        serviceRating: input.serviceRating,
        locationRating: input.locationRating,
        valueRating: input.valueRating,
        isApproved: false, // pending moderation
      },
    });

    return review;
  });

  return review;
}

export async function approveReview(reviewId: string) {
  const review = await prisma.$transaction(async (tx) => {
    const review = await tx.review.update({
      where: { id: reviewId },
      data: { isApproved: true },
    });

    // Update hotel rating using O(1) running average
    const hotel = await tx.hotel.findUnique({
      where: { id: review.hotelId },
      select: { ratingSum: true, ratingCount: true },
    });

    if (!hotel) return review;

    const { newSum, newCount, newAvg } = updateRatingAvg(
      hotel.ratingSum,
      hotel.ratingCount,
      review.rating
    );

    await tx.hotel.update({
      where: { id: review.hotelId },
      data: { ratingSum: newSum, ratingCount: newCount, ratingAvg: newAvg },
    });

    return review;
  });

  // Invalidate hotel cache after rating update
  await cacheDel(CACHE_KEYS.hotel(review.hotelId));
  return review;
}

export async function rejectReview(reviewId: string, adminNote?: string) {
  return prisma.review.update({
    where: { id: reviewId },
    data: { isApproved: false, adminNote, isPublic: false },
  });
}

export async function getHotelReviews(
  hotelId: string,
  page: number,
  pageSize: number
): Promise<PaginatedResponse<Review>> {
  const [total, reviews] = await Promise.all([
    prisma.review.count({ where: { hotelId, isApproved: true, isPublic: true } }),
    prisma.review.findMany({
      where: { hotelId, isApproved: true, isPublic: true },
      include: {
        user: { select: { id: true, name: true, avatar: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);
  return { data: reviews, pagination: buildPagination(total, page, pageSize) };
}

export async function getPendingReviews(page: number, pageSize: number) {
  const [total, reviews] = await Promise.all([
    prisma.review.count({ where: { isApproved: false } }),
    prisma.review.findMany({
      where: { isApproved: false },
      include: {
        user: { select: { id: true, name: true, email: true } },
        hotel: { select: { id: true, name: true } },
        booking: { select: { id: true, checkIn: true, checkOut: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);
  return { data: reviews, pagination: buildPagination(total, page, pageSize) };
}
