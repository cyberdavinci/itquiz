import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schemas";
import { getSession, verifyPassword, hashPassword } from "@/lib/auth-session";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { sendEmail } from "@/lib/email";

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const OTP_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function buildVerificationEmail(otp: string) {
  const subject = "Your EduTrack verification code";
  const text = `Your EduTrack one-time verification code is: ${otp}\n\nThis code expires in 10 minutes.\n\n— EduTrack`;
  const html = `<p>Your EduTrack one-time verification code is:</p>
<p style="font-size:1.5rem; font-weight:bold; letter-spacing:0.1em; background:#f1f5f9; padding:0.75rem 1rem; border-radius:0.5rem; display:inline-block;">${otp}</p>
<p style="color:#64748b; font-size:0.875rem;">This code expires in 10 minutes.</p>
<p>— EduTrack</p>`;
  return { subject, text, html };
}

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const limit = rateLimit(`login:${ip}`, MAX_ATTEMPTS, WINDOW_MS);
    if (!limit.success) {
      return NextResponse.json(
        { error: "Too many login attempts. Please try again later." },
        { status: 429 }
      );
    }

    const { email, password } = (await req.json()) as { email?: string; password?: string };

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password required" }, { status: 400 });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const [user] = await db.select().from(users).where(eq(users.email, normalizedEmail)).limit(1);
    if (!user) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    if (!user.emailVerified) {
      const otp = generateOtp();
      const otpHash = await hashPassword(otp);
      const expiresAt = new Date(Date.now() + OTP_EXPIRY_MS);

      await db
        .update(users)
        .set({ emailOtpHash: otpHash, emailOtpExpiresAt: expiresAt })
        .where(eq(users.id, user.id));

      try {
        const emailContent = buildVerificationEmail(otp);
        await sendEmail({ to: user.email, ...emailContent });
      } catch (emailErr) {
        console.error("Failed to send verification email:", emailErr);
        return NextResponse.json(
          { error: "Could not send verification email. Please try again later." },
          { status: 500 }
        );
      }

      return NextResponse.json(
        { needsVerification: true, email: user.email },
        { status: 403 }
      );
    }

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
    console.error("Login error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
