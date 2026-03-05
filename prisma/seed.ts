import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Clear existing data
  await prisma.commission.deleteMany();
  await prisma.review.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.room.deleteMany();
  await prisma.hotel.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();

  const hash = (pw: string) => bcrypt.hash(pw, 12);

  // ─── Users ───────────────────────────────────────────────────────────────────
  const [superAdmin, admin1, admin2, user1, user2] = await Promise.all([
    prisma.user.create({
      data: {
        name: "Super Admin",
        email: "superadmin@luxstay.com",
        password: await hash("admin123456"),
        role: "SUPER_ADMIN",
        isEmailVerified: true,
      },
    }),
    prisma.user.create({
      data: {
        name: "John Hotelier",
        email: "admin@luxstay.com",
        password: await hash("admin123456"),
        role: "ADMIN",
        isEmailVerified: true,
        phone: "+1-555-100-2000",
      },
    }),
    prisma.user.create({
      data: {
        name: "Sarah Properties",
        email: "sarah@luxstay.com",
        password: await hash("admin123456"),
        role: "ADMIN",
        isEmailVerified: true,
      },
    }),
    prisma.user.create({
      data: {
        name: "Alice Traveller",
        email: "user@luxstay.com",
        password: await hash("user123456"),
        role: "USER",
        isEmailVerified: true,
      },
    }),
    prisma.user.create({
      data: {
        name: "Bob Explorer",
        email: "bob@luxstay.com",
        password: await hash("user123456"),
        role: "USER",
        isEmailVerified: true,
      },
    }),
  ]);

  console.log("✅ Users created");

  // ─── Hotels ───────────────────────────────────────────────────────────────────
  const hotels = await Promise.all([
    prisma.hotel.create({
      data: {
        name: "Grand Palais Paris",
        slug: "grand-palais-paris",
        description: "An iconic luxury hotel nestled in the heart of Paris, steps from the Eiffel Tower. Experience world-class dining, a rejuvenating spa, and breathtaking views of the City of Lights.",
        status: "ACTIVE",
        ownerId: admin1.id,
        address: "10 Avenue Montaigne",
        city: "Paris",
        state: "Île-de-France",
        country: "France",
        zipCode: "75008",
        phone: "+33-1-55-67-89-00",
        email: "info@grandpalais.fr",
        website: "https://grandpalais.example.com",
        coverImage: "https://images.unsplash.com/photo-1549294413-26f195200c16?w=800",
        images: [
          "https://images.unsplash.com/photo-1549294413-26f195200c16?w=800",
          "https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800",
        ],
        amenities: ["WiFi", "Spa", "Pool", "Gym", "Restaurant", "Bar", "Concierge", "Parking"],
        checkInTime: "15:00",
        checkOutTime: "12:00",
        ratingAvg: 4.7,
        ratingCount: 3,
        ratingSum: 14.1,
        commissionRate: 0.1,
      },
    }),
    prisma.hotel.create({
      data: {
        name: "The Royal Mayfair",
        slug: "royal-mayfair-london",
        description: "London's most prestigious address, The Royal Mayfair combines British heritage with contemporary luxury. Each suite is a masterpiece of design, offering unparalleled comfort.",
        status: "ACTIVE",
        ownerId: admin1.id,
        address: "50 Park Lane",
        city: "London",
        state: "England",
        country: "United Kingdom",
        zipCode: "W1K 1PN",
        phone: "+44-20-7629-8888",
        email: "concierge@royalmayfair.co.uk",
        coverImage: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800",
        amenities: ["WiFi", "Spa", "Gym", "Restaurant", "Butler Service", "Valet"],
        checkInTime: "14:00",
        checkOutTime: "12:00",
        ratingAvg: 4.9,
        ratingCount: 2,
        ratingSum: 9.8,
        commissionRate: 0.12,
      },
    }),
    prisma.hotel.create({
      data: {
        name: "Santorini Blue Suites",
        slug: "santorini-blue-suites",
        description: "Perched on the caldera cliffs of Oia, our cave suites offer the most spectacular sunsets in Greece. Each room features a private infinity pool overlooking the Aegean Sea.",
        status: "ACTIVE",
        ownerId: admin2.id,
        address: "Oia Village",
        city: "Santorini",
        state: "South Aegean",
        country: "Greece",
        zipCode: "84702",
        phone: "+30-228-607-1234",
        email: "hello@santoriniblue.gr",
        coverImage: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800",
        amenities: ["WiFi", "Infinity Pool", "Spa", "Restaurant", "Concierge", "Airport Transfer"],
        checkInTime: "15:00",
        checkOutTime: "11:00",
        ratingAvg: 4.8,
        ratingCount: 2,
        ratingSum: 9.6,
        commissionRate: 0.1,
      },
    }),
    prisma.hotel.create({
      data: {
        name: "Burj Al Luxe",
        slug: "burj-al-luxe-dubai",
        description: "Dubai's most exclusive tower hotel, rising 600 meters above the city. An architectural wonder offering unrivaled luxury, Michelin-starred dining, and the world's highest infinity pool.",
        status: "ACTIVE",
        ownerId: admin2.id,
        address: "Sheikh Zayed Road",
        city: "Dubai",
        state: "Dubai",
        country: "UAE",
        zipCode: "00000",
        phone: "+971-4-888-0000",
        email: "luxury@burjalluxe.ae",
        coverImage: "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800",
        amenities: ["WiFi", "Private Pool", "Spa", "Multiple Restaurants", "Private Beach", "Helipad"],
        checkInTime: "14:00",
        checkOutTime: "12:00",
        ratingAvg: 5.0,
        ratingCount: 1,
        ratingSum: 5.0,
        commissionRate: 0.08,
      },
    }),
    prisma.hotel.create({
      data: {
        name: "Manhattan Skyline Hotel",
        slug: "manhattan-skyline-hotel",
        description: "Experience New York City from a new perspective. Our midtown Manhattan hotel offers stunning Central Park views, world-class amenities, and direct access to the city's finest experiences.",
        status: "PENDING_APPROVAL",
        ownerId: admin1.id,
        address: "767 Fifth Avenue",
        city: "New York",
        state: "New York",
        country: "USA",
        zipCode: "10153",
        phone: "+1-212-759-3000",
        email: "stay@manhattanskyline.com",
        coverImage: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800",
        amenities: ["WiFi", "Gym", "Rooftop Bar", "Restaurant", "Concierge"],
        ratingAvg: 0,
        ratingCount: 0,
        ratingSum: 0,
      },
    }),
  ]);

  console.log("✅ Hotels created");

  // ─── Rooms ────────────────────────────────────────────────────────────────────
  const [paris, london, santorini, dubai] = hotels;

  await Promise.all([
    // Paris rooms
    prisma.room.create({ data: { hotelId: paris.id, name: "Classic Room", type: "STANDARD", pricePerNight: 350, capacity: 2, bedCount: 1, bathCount: 1, size: 35, totalRooms: 20, amenities: ["WiFi", "Mini Bar", "Safe", "Air Conditioning"] } }),
    prisma.room.create({ data: { hotelId: paris.id, name: "Eiffel View Suite", type: "SUITE", pricePerNight: 850, capacity: 2, bedCount: 1, bathCount: 2, size: 75, totalRooms: 8, amenities: ["WiFi", "Mini Bar", "Balcony", "Lounge Area", "Safe"] } }),
    prisma.room.create({ data: { hotelId: paris.id, name: "Presidential Suite", type: "PRESIDENTIAL", pricePerNight: 2500, capacity: 4, bedCount: 2, bathCount: 3, size: 200, totalRooms: 2, amenities: ["WiFi", "Private Kitchen", "Butler", "Grand Piano", "Panoramic Views"] } }),
    // London rooms
    prisma.room.create({ data: { hotelId: london.id, name: "Deluxe King", type: "DELUXE", pricePerNight: 450, capacity: 2, bedCount: 1, bathCount: 1, size: 45, totalRooms: 30, amenities: ["WiFi", "Marble Bathroom", "Rain Shower", "Nespresso"] } }),
    prisma.room.create({ data: { hotelId: london.id, name: "Park Lane Suite", type: "SUITE", pricePerNight: 1200, capacity: 2, bedCount: 1, bathCount: 2, size: 90, totalRooms: 12, amenities: ["WiFi", "Living Room", "Dining Area", "Butler Service"] } }),
    // Santorini rooms
    prisma.room.create({ data: { hotelId: santorini.id, name: "Cave Suite", type: "SUITE", pricePerNight: 600, capacity: 2, bedCount: 1, bathCount: 1, size: 50, totalRooms: 8, amenities: ["WiFi", "Infinity Pool", "Caldera View", "Breakfast Included"] } }),
    prisma.room.create({ data: { hotelId: santorini.id, name: "Penthouse Caldera", type: "PENTHOUSE", pricePerNight: 1800, capacity: 2, bedCount: 1, bathCount: 2, size: 120, totalRooms: 2, amenities: ["WiFi", "Private Infinity Pool", "Panoramic Caldera View", "Personal Chef"] } }),
    // Dubai rooms
    prisma.room.create({ data: { hotelId: dubai.id, name: "Cloud Suite", type: "SUITE", pricePerNight: 2000, capacity: 2, bedCount: 1, bathCount: 2, size: 150, totalRooms: 20, amenities: ["WiFi", "City View", "Marble Bathroom", "Butler"] } }),
    prisma.room.create({ data: { hotelId: dubai.id, name: "Royal Penthouse", type: "PENTHOUSE", pricePerNight: 8000, capacity: 4, bedCount: 2, bathCount: 4, size: 500, totalRooms: 1, amenities: ["WiFi", "Private Pool", "Private Elevator", "Full Staff", "Helicopter Access"] } }),
  ]);

  console.log("✅ Rooms created");
  console.log("\n🎉 Seed complete!");
  console.log("\nDemo Credentials:");
  console.log("  Super Admin: superadmin@luxstay.com / admin123456");
  console.log("  Hotel Admin: admin@luxstay.com / admin123456");
  console.log("  User:        user@luxstay.com / user123456");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
