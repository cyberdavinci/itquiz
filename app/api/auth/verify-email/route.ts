import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schemas";
import { getSession, verifyPassword } from "@/lib/auth-session";

const OTP_EXPIRY_MS = 10 * 60 * 1000;

export async function POST(req: NextRequest) {
  try {
    const { email, otp } = (await req.json()) as { email?: string; otp?: string };

    if (!email || !otp) {
      return NextResponse.json({ error: "Email and OTP are required" }, { status: 400 });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const [user] = await db.select().from(users).where(eq(users.email, normalizedEmail)).limit(1);

    if (!user || !user.emailOtpHash || !user.emailOtpExpiresAt) {
      return NextResponse.json({ error: "Invalid or expired verification code" }, { status: 400 });
    }

    if (new Date(user.emailOtpExpiresAt).getTime() < Date.now()) {
      return NextResponse.json({ error: "Verification code has expired" }, { status: 400 });
    }

    const valid = await verifyPassword(otp, user.emailOtpHash);
    if (!valid) {
      return NextResponse.json({ error: "Invalid verification code" }, { status: 400 });
    }

    await db
      .update(users)
      .set({ emailVerified: true, emailOtpHash: null, emailOtpExpiresAt: null })
      .where(eq(users.id, user.id));

    const session = await getSession();
    session.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      roles: user.roles,
    };
    await session.save();

    return NextResponse.json({ user: session.user });
  } catch (err) {
    console.error("Verify email error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
