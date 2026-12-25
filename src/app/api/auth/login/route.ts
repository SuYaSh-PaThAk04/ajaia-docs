import bcrypt from "bcryptjs";
import { connectDb } from "@/lib/db";
import { setSessionCookie } from "@/lib/auth";
import { isValidEmail, jsonError } from "@/lib/http";
import { User } from "@/models/User";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; password?: string };
    const email = body.email?.trim().toLowerCase() ?? "";
    const password = body.password ?? "";

    if (!isValidEmail(email) || !password) {
      return jsonError("Enter a valid email and password.", 400);
    }

    await connectDb();
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return jsonError("Invalid email or password.", 401);
    }

    const sessionUser = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
    };
    await setSessionCookie(sessionUser);
    return Response.json({ user: sessionUser });
  } catch (error) {
    console.error(error);
    return jsonError("Unable to sign in right now.", 500);
  }
}
