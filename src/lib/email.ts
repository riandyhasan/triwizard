// Email sender. Uses SMTP when configured; otherwise logs the message (and
// any action link) to the server console so local dev works without SMTP.
import nodemailer from 'nodemailer'

type SendArgs = { to: string; subject: string; text: string; html?: string }

const host = process.env.SMTP_HOST
const from = process.env.EMAIL_FROM ?? 'Job Tracker <no-reply@jobtracker.local>'

const transporter = host
  ? nodemailer.createTransport({
      host,
      port: Number(process.env.SMTP_PORT ?? 587),
      secure: process.env.SMTP_SECURE === 'true',
      auth:
        process.env.SMTP_USER && process.env.SMTP_PASS
          ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
          : undefined,
    })
  : null

export async function sendEmail({ to, subject, text, html }: SendArgs) {
  if (!transporter) {
    console.info(
      `\n──────── EMAIL (console transport — set SMTP_* to send for real) ────────\n` +
        `To:      ${to}\n` +
        `Subject: ${subject}\n` +
        `${text}\n` +
        `────────────────────────────────────────────────────────────────────────\n`,
    )
    return
  }
  await transporter.sendMail({ from, to, subject, text, html })
}
