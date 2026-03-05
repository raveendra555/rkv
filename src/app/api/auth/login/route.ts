import { NextRequest } from "next/server";
import { loginUser } from "@/services/user.service";
import { setSessionCookie, AuthError } from "@/lib/auth";
import { apiSuccess, apiError } from "@/lib/utils";
import { z } from "zod";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return apiError("Validation failed", 422, parsed.error.flatten());
    }
    const { email, password } = parsed.data;
    const { user, token } = await loginUser(email, password);
    await setSessionCookie(token);
    return apiSuccess({ user });
  } catch (err) {
    if (err instanceof AuthError) return apiError(err.message, err.status);
    return apiError("Login failed", 400);
  }
}
