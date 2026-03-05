import { NextRequest } from "next/server";
import { registerUser } from "@/services/user.service";
import { setSessionCookie } from "@/lib/auth";
import { apiSuccess, apiError } from "@/lib/utils";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(["USER", "ADMIN"]).optional().default("USER"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return apiError("Validation failed", 422, parsed.error.flatten());
    }
    const { name, email, password, role } = parsed.data;
    const { user, token } = await registerUser(name, email, password, role);
    await setSessionCookie(token);
    return apiSuccess({ user }, 201);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Registration failed";
    return apiError(msg, 400);
  }
}
