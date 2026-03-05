import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { NextResponse } from "next/server";

// ─── Tailwind ─────────────────────────────────────────────────────────────────

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ─── API Response ─────────────────────────────────────────────────────────────

export function apiSuccess<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function apiError(message: string, status = 400, errors?: unknown) {
  return NextResponse.json(
    { success: false, message, ...(errors ? { errors } : {}) },
    { status }
  );
}

// ─── Pagination ───────────────────────────────────────────────────────────────

export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export function buildPagination(
  total: number,
  page: number,
  pageSize: number
): PaginationMeta {
  const totalPages = Math.ceil(total / pageSize);
  return {
    page,
    pageSize,
    total,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };
}

export function parsePaginationParams(searchParams: URLSearchParams) {
  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const pageSize = Math.min(100, Math.max(1, Number(searchParams.get("pageSize") || 12)));
  const skip = (page - 1) * pageSize;
  return { page, pageSize, skip };
}

// ─── Slug ─────────────────────────────────────────────────────────────────────

export function slugify(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s]+/g, "-")
    .replace(/-+/g, "-");
}

export function uniqueSlug(base: string): string {
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${slugify(base)}-${suffix}`;
}

// ─── Date ─────────────────────────────────────────────────────────────────────

export function calcNights(checkIn: Date, checkOut: Date): number {
  const ms = checkOut.getTime() - checkIn.getTime();
  return Math.ceil(ms / (1000 * 60 * 60 * 24));
}

export function formatCurrency(amount: number | string, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(Number(amount));
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(date));
}

// ─── Rating ───────────────────────────────────────────────────────────────────

/**
 * Compute new running average after adding a review.
 * Uses stored sum for O(1) updates instead of recalculating.
 */
export function updateRatingAvg(
  currentSum: number,
  currentCount: number,
  newRating: number
): { newSum: number; newCount: number; newAvg: number } {
  const newSum = currentSum + newRating;
  const newCount = currentCount + 1;
  const newAvg = newSum / newCount;
  return { newSum, newCount, newAvg: Math.round(newAvg * 10) / 10 };
}

export function removeFromRatingAvg(
  currentSum: number,
  currentCount: number,
  removedRating: number
): { newSum: number; newCount: number; newAvg: number } {
  const newSum = Math.max(0, currentSum - removedRating);
  const newCount = Math.max(0, currentCount - 1);
  const newAvg = newCount > 0 ? newSum / newCount : 0;
  return { newSum, newCount, newAvg: Math.round(newAvg * 10) / 10 };
}

// ─── Commission ───────────────────────────────────────────────────────────────

export function calcCommission(
  subtotal: number,
  rate: number
): { commissionAmount: number; hotelEarnings: number } {
  const commissionAmount = Math.round(subtotal * rate * 100) / 100;
  const hotelEarnings = Math.round((subtotal - commissionAmount) * 100) / 100;
  return { commissionAmount, hotelEarnings };
}

// ─── Validation helpers ───────────────────────────────────────────────────────

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function sanitizeString(str: string): string {
  return str.trim().slice(0, 10000);
}
