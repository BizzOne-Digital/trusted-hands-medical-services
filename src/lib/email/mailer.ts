import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { escapeHtml } from "@/lib/validation/sanitize";

let transporter: Transporter | null = null;

export function emailConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS && process.env.SMTP_FROM);
}

function getTransport() {
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT) || 587;
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    });
  }
  return transporter;
}

export type EmailResult = "sent" | "failed" | "skipped";

/** Never throws: returns the true delivery outcome so callers can record it honestly. */
export async function sendEmail(opts: { to: string; subject: string; html: string; text: string; replyTo?: string }): Promise<EmailResult> {
  if (!emailConfigured() || !opts.to) return "skipped";
  try {
    await getTransport().sendMail({ from: process.env.SMTP_FROM, ...opts });
    return "sent";
  } catch (err) {
    const e = err as { code?: string; responseCode?: number };
    console.error("[email] delivery failed", { code: e?.code, responseCode: e?.responseCode });
    return "failed";
  }
}

export function businessEmail(fallback?: string) {
  return process.env.BUSINESS_EMAIL || fallback || "";
}

export function renderEmail(title: string, intro: string, rows: [string, string][] = [], outro = "") {
  const tableRows = rows
    .filter(([, v]) => v)
    .map(
      ([k, v]) =>
        `<tr><td style="padding:8px 12px;color:#526065;font-size:14px;vertical-align:top;width:170px">${escapeHtml(k)}</td><td style="padding:8px 12px;color:#101719;font-size:14px;white-space:pre-wrap">${escapeHtml(v)}</td></tr>`,
    )
    .join("");
  const html = `<!doctype html><html><body style="margin:0;background:#eef1f4;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff;border-radius:16px;overflow:hidden">
<tr><td style="background:#101719;padding:22px 28px;border-bottom:4px solid #00BDB8;color:#fff;font-size:18px;font-weight:bold">Trusted Hands Medical Services</td></tr>
<tr><td style="padding:28px"><h1 style="margin:0 0 12px;font-size:20px;color:#101719">${escapeHtml(title)}</h1>
<p style="margin:0 0 18px;color:#526065;font-size:15px;line-height:1.6">${escapeHtml(intro)}</p>
${tableRows ? `<table role="presentation" width="100%" style="border-collapse:collapse;background:#f7f9fa;border-radius:10px">${tableRows}</table>` : ""}
${outro ? `<p style="margin:18px 0 0;color:#526065;font-size:14px;line-height:1.6">${escapeHtml(outro)}</p>` : ""}
</td></tr></table></td></tr></table></body></html>`;
  const text = [title, "", intro, "", ...rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`), "", outro].join("\n");
  return { html, text };
}
