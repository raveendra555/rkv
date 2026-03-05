import { NextRequest } from "next/server";
import { getAllUsers, updateUserStatus } from "@/services/user.service";
import { requireRole } from "@/lib/auth";
import { apiSuccess, apiError, parsePaginationParams } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    await requireRole("SUPER_ADMIN");
    const sp = req.nextUrl.searchParams;
    const { page, pageSize } = parsePaginationParams(sp);
    const search = sp.get("search") || undefined;
    const result = await getAllUsers(page, pageSize, search);
    return apiSuccess(result);
  } catch (err) {
    const status = (err as { status?: number }).status || 500;
    return apiError("Failed to fetch users", status);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requireRole("SUPER_ADMIN");
    const body = await req.json();
    const { userId, isActive } = body;
    if (!userId || typeof isActive !== "boolean") {
      return apiError("Invalid request body", 400);
    }
    const user = await updateUserStatus(userId, isActive);
    return apiSuccess(user);
  } catch (err) {
    const status = (err as { status?: number }).status || 400;
    return apiError("Failed to update user", status);
  }
}
