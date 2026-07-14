import "server-only";
import nodemailer from "nodemailer";

export interface EmailMessage {
  to: string;
  subject: string;
  text?: string;
  html?: string;
}

export function getTransporter() {
  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT ?? "587", 10);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    throw new Error("SMTP_HOST, SMTP_USER and SMTP_PASS must be set in environment");
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

export async function sendEmail(message: EmailMessage) {
  const transporter = getTransporter();
  const from = process.env.SMTP_FROM ?? process.env.SMTP_USER;
  return transporter.sendMail({
    from,
    to: message.to,
    subject: message.subject,
    text: message.text,
    html: message.html,
  });
}

export function buildInviteEmail({ email, code, role, appUrl }: { email: string; code: string; role: string; appUrl: string }) {
  const signupUrl = `${appUrl}/signup?code=${encodeURIComponent(code)}`;
  const subject = `You're invited to join EduTrack as ${role}`;
  const text = `Hi there,

You have been invited to join EduTrack as a ${role}. Use the invite code below to create your account:

Code: ${code}

Or sign up directly at:
${signupUrl}

If you did not expect this invitation, you can safely ignore this email.

— EduTrack`;
  const html = `<p>Hi there,</p>
<p>You have been invited to join EduTrack as a <strong>${role}</strong>.</p>
<p>Your invite code is:</p>
<p style="font-size:1.25rem; font-weight:bold; letter-spacing:0.05em; background:#f1f5f9; padding:0.75rem 1rem; border-radius:0.5rem; display:inline-block;">${code}</p>
<p><a href="${signupUrl}" style="color:#0d9488; text-decoration:underline;">Sign up now</a></p>
<p style="color:#64748b; font-size:0.875rem;">If you did not expect this invitation, you can safely ignore this email.</p>
<p>— EduTrack</p>`;

  return { subject, text, html };
}
