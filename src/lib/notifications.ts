import "server-only";
import { businessEmail, renderEmail, sendEmail, type EmailResult } from "@/lib/email/mailer";
import { BUSINESS } from "@/lib/content/defaults";

const fmtDate = (d?: Date | null) =>
  d ? new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(d) : "";
const fmtTime = (t?: string) => {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  return new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).format(Date.UTC(2000, 0, 1, h, m));
};

type BookingLike = {
  reference: string; fullName: string; email: string; phone: string; serviceTitle: string;
  preferredDate?: Date | null; preferredTime?: string | null; location?: string | null; message?: string | null;
};
type InquiryLike = {
  type?: string | null; fullName: string; email: string; phone: string; service: string;
  preferredDate?: Date | null; preferredTime?: string | null; location?: string | null; message?: string | null;
};

export async function notifyNewBooking(b: BookingLike): Promise<{ notification: EmailResult; acknowledgement: EmailResult }> {
  const rows: [string, string][] = [
    ["Reference", b.reference], ["Service", b.serviceTitle], ["Name", b.fullName], ["Email", b.email], ["Phone", b.phone],
    ["Preferred date", fmtDate(b.preferredDate)], ["Preferred time", fmtTime(b.preferredTime ?? "")], ["Location", b.location ?? ""], ["Message", b.message ?? ""],
  ];
  const admin = renderEmail("New booking request", "A new booking request was submitted on the website. It is pending until you confirm it in the admin dashboard.", rows);
  const ack = renderEmail(
    "We received your booking request",
    `Hi ${b.fullName}, thank you for contacting ${BUSINESS.name}. Your request has been received and is pending review. It is not yet confirmed. Our team will contact you to confirm the details.`,
    rows.filter(([k]) => ["Reference", "Service", "Preferred date", "Preferred time"].includes(k)),
    `Questions? Call ${BUSINESS.phone} or reply to this email.`,
  );
  const [notification, acknowledgement] = await Promise.all([
    sendEmail({ to: businessEmail(BUSINESS.email), subject: `New booking request ${b.reference} - ${b.serviceTitle}`, replyTo: b.email, ...admin }),
    sendEmail({ to: b.email, subject: `Booking request received (${b.reference})`, replyTo: businessEmail(BUSINESS.email), ...ack }),
  ]);
  return { notification, acknowledgement };
}

export async function notifyBookingConfirmed(b: BookingLike): Promise<EmailResult> {
  const msg = renderEmail(
    "Your booking is confirmed",
    `Hi ${b.fullName}, your booking with ${BUSINESS.name} has been confirmed.`,
    [["Reference", b.reference], ["Service", b.serviceTitle], ["Date", fmtDate(b.preferredDate)], ["Time", fmtTime(b.preferredTime ?? "")]],
    `If you need to make a change, call ${BUSINESS.phone} or reply to this email.`,
  );
  return sendEmail({ to: b.email, subject: `Booking confirmed (${b.reference})`, replyTo: businessEmail(BUSINESS.email), ...msg });
}

export async function notifyNewInquiry(i: InquiryLike) {
  const label = i.type === "quote" ? "quote request" : i.type === "information" ? "information request" : "service request";
  const rows: [string, string][] = [
    ["Type", label], ["Service", i.service], ["Name", i.fullName], ["Email", i.email], ["Phone", i.phone],
    ["Preferred date", fmtDate(i.preferredDate)], ["Preferred time", fmtTime(i.preferredTime ?? "")], ["Location", i.location ?? ""], ["Message", i.message ?? ""],
  ];
  const admin = renderEmail(`New ${label}`, "A new submission was received on the website.", rows);
  const ack = renderEmail(
    "Thank you for reaching out",
    `Hi ${i.fullName}, thank you for contacting ${BUSINESS.name}. We received your ${label} and our team will contact you soon.`,
    [["Service", i.service]],
    `Questions? Call ${BUSINESS.phone} or reply to this email.`,
  );
  const [notification, acknowledgement] = await Promise.all([
    sendEmail({ to: businessEmail(BUSINESS.email), subject: `New ${label} - ${i.service}`, replyTo: i.email, ...admin }),
    sendEmail({ to: i.email, subject: `We received your ${label}`, replyTo: businessEmail(BUSINESS.email), ...ack }),
  ]);
  return { notification, acknowledgement };
}
