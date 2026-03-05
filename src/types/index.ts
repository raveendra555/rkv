import { Role, BookingStatus, PaymentStatus, HotelStatus, RoomType, CommissionStatus } from "@prisma/client";

export type { Role, BookingStatus, PaymentStatus, HotelStatus, RoomType, CommissionStatus };

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface HotelFilters {
  city?: string;
  country?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  amenities?: string[];
  checkIn?: string;
  checkOut?: string;
  guests?: number;
  sortBy?: "price_asc" | "price_desc" | "rating" | "newest";
}

export interface CreateBookingInput {
  hotelId: string;
  roomId: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children?: number;
  guestName: string;
  guestEmail: string;
  guestPhone?: string;
  specialRequests?: string;
}

export interface CreateReviewInput {
  bookingId: string;
  rating: number;
  title?: string;
  comment: string;
  cleanlinessRating?: number;
  serviceRating?: number;
  locationRating?: number;
  valueRating?: number;
}

export interface CreateHotelInput {
  name: string;
  description: string;
  address: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
  phone?: string;
  email?: string;
  website?: string;
  amenities?: string[];
  checkInTime?: string;
  checkOutTime?: string;
  policies?: string;
  coverImage?: string;
  images?: string[];
}

export interface CreateRoomInput {
  hotelId: string;
  name: string;
  type: RoomType;
  description?: string;
  pricePerNight: number;
  capacity: number;
  bedCount?: number;
  bathCount?: number;
  size?: number;
  amenities?: string[];
  images?: string[];
  totalRooms?: number;
}

export interface AnalyticsPeriod {
  from: Date;
  to: Date;
  label: string;
}

export interface DashboardStats {
  totalRevenue: number;
  totalBookings: number;
  totalGuests: number;
  totalHotels?: number;
  totalUsers?: number;
  totalCommissions?: number;
  avgRating?: number;
  occupancyRate?: number;
  revenueChange?: number;
  bookingsChange?: number;
}

export interface RevenueDataPoint {
  date: string;
  revenue: number;
  bookings: number;
  commissions?: number;
}

export interface SafeUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  avatar: string | null;
  phone: string | null;
  isEmailVerified: boolean;
  createdAt: Date;
}
