import { Resend } from "resend";
import { env } from "../config/env.js";

const resend = new Resend(env.RESEND_API_KEY);

export async function sendVerificationEmail(to: string, url: string) {
  await resend.emails.send({
    from: env.RESEND_FROM_EMAIL,
    to,
    subject: "Verify your ReviewHub email",
    html: `<p>Confirm your email address to finish setting up your ReviewHub account.</p>
           <p><a href="${url}">Verify email</a></p>`,
  });
}

export async function sendResetPasswordEmail(to: string, url: string) {
  await resend.emails.send({
    from: env.RESEND_FROM_EMAIL,
    to,
    subject: "Reset your ReviewHub password",
    html: `<p>We received a request to reset your ReviewHub password.</p>
           <p><a href="${url}">Reset password</a></p>
           <p>If you didn't request this, you can safely ignore this email.</p>`,
  });
}
