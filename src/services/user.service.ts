import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword, signToken, AuthError } from "@/lib/auth";
import { buildPagination } from "@/lib/utils";

// ─── User Service ─────────────────────────────────────────────────────────────

export async function registerUser(
  name: string,
  email: string,
  password: string,
  role: "USER" | "ADMIN" = "USER"
) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new Error("Email already registered");

  if (password.length < 8) throw new Error("Password must be at least 8 characters");

  const hashedPassword = await hashPassword(password);
  const user = await prisma.user.create({
    data: { name, email, password: hashedPassword, role },
    select: {
      id: true, email: true, name: true, role: true,
      avatar: true, phone: true, isEmailVerified: true, createdAt: true,
    },
  });

  const token = await signToken({
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });

  return { user, token };
}

export async function loginUser(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new AuthError("Invalid credentials", 401);
  if (!user.isActive) throw new AuthError("Account is suspended", 403);

  const valid = await verifyPassword(password, user.password);
  if (!valid) throw new AuthError("Invalid credentials", 401);

  const token = await signToken({
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });

  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      avatar: user.avatar,
    },
    token,
  };
}

export async function getAllUsers(page: number, pageSize: number, search?: string) {
  const where = search
    ? {
        OR: [
          { name: { contains: search, mode: "insensitive" as const } },
          { email: { contains: search, mode: "insensitive" as const } },
        ],
      }
    : {};

  const [total, users] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        _count: { select: { bookings: true, hotels: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return { data: users, pagination: buildPagination(total, page, pageSize) };
}

export async function updateUserStatus(userId: string, isActive: boolean) {
  return prisma.user.update({
    where: { id: userId },
    data: { isActive },
    select: { id: true, name: true, email: true, isActive: true },
  });
}

export async function updateProfile(
  userId: string,
  data: { name?: string; phone?: string; avatar?: string }
) {
  return prisma.user.update({
    where: { id: userId },
    data,
    select: {
      id: true, email: true, name: true, role: true,
      avatar: true, phone: true, isEmailVerified: true,
    },
  });
}
