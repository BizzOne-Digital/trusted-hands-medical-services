"use client";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { useState } from "react";
import { bookingSchema } from "@/lib/validation/schemas";
import { postJson } from "@/hooks/useJsonSubmit";
import type { BookableService } from "@/types";
import { CheckField, FormAlert, Honeypot, SelectField, SubmitButton, TextArea, TextField, useTodayISO } from "./fields";

type In = z.input<typeof bookingSchema>;
type Out = z.output<typeof bookingSchema>;

export function BookingForm({ services, defaultService, bookingEnabled, bookingNotice, onDone }: { services: BookableService[]; defaultService?: string; bookingEnabled: boolean; bookingNotice?: string; onDone?: () => void }) {
  const bookable = services.filter((s) => s.bookable);
  const unavailable = services.filter((s) => !s.bookable);
  const initial = bookable.some((s) => s.slug === defaultService) ? defaultService : bookable.length === 1 ? bookable[0].slug : "";
  const today = useTodayISO();
  const [result, setResult] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const { register, handleSubmit, setError, reset, formState: { errors, isSubmitting } } = useForm<In, unknown, Out>({
    resolver: zodResolver(bookingSchema),
    defaultValues: { serviceSlug: initial ?? "", fullName: "", email: "", phone: "", preferredDate: "", preferredTime: "", location: "", message: "" },
  });

  if (!bookingEnabled || bookable.length === 0) {
    return (
      <FormAlert type="error">
        {bookingNotice || "Online booking is not available right now."} Please <Link href="/contact#request" className="font-semibold underline" onClick={onDone}>send a service request</Link> or call us instead.
      </FormAlert>
    );
  }

  const onSubmit = async (values: Out) => {
    setResult(null);
    const res = await postJson<{ reference: string }>("/api/bookings", values);
    if (!res.ok) {
      Object.entries(res.fields ?? {}).forEach(([k, m]) => setError(k as keyof In, { message: m }));
      setResult({ type: "error", message: res.error });
      return;
    }
    reset();
    setResult({ type: "success", message: `Thank you. Your booking request was received (reference ${res.data.reference}). It is not confirmed yet — our team will contact you to confirm the details.` });
  };

  if (result?.type === "success") {
    return (
      <div className="space-y-5">
        <FormAlert type="success"><p className="font-semibold">Booking request sent</p><p className="mt-1">{result.message}</p></FormAlert>
        <button type="button" className="btn-outline" onClick={() => setResult(null)}>Submit another request</button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="relative grid gap-5 sm:grid-cols-2">
      <Honeypot {...register("website")} />
      <div className="sm:col-span-2">
        <SelectField label="Service" error={errors.serviceSlug?.message} {...register("serviceSlug")}>
          <option value="">Select a service</option>
          {bookable.map((s) => (<option key={s.slug} value={s.slug}>{s.title}</option>))}
          {unavailable.map((s) => (<option key={s.slug} value={s.slug} disabled>{s.title}{s.licensingStatus === "pending" ? " (licensing pending, information only)" : " (unavailable)"}</option>))}
        </SelectField>
        {unavailable.some((s) => s.licensingStatus === "pending") && (
          <p className="mt-2 text-sm">Non-Medical Home Care cannot be booked while licensing is pending. <Link href="/contact#request" className="font-semibold text-aqua-ink underline" onClick={onDone}>Request information</Link>.</p>
        )}
      </div>
      <TextField label="Full name" autoComplete="name" error={errors.fullName?.message} {...register("fullName")} />
      <TextField label="Email address" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
      <TextField label="Phone number" type="tel" autoComplete="tel" error={errors.phone?.message} {...register("phone")} />
      <TextField label="City or service location" autoComplete="address-level2" error={errors.location?.message} {...register("location")} />
      <TextField label="Preferred date" type="date" min={today} error={errors.preferredDate?.message} {...register("preferredDate")} />
      <TextField label="Preferred time" type="time" step={900} error={errors.preferredTime?.message} {...register("preferredTime")} />
      <div className="sm:col-span-2">
        <TextArea label="Additional details" optional hint="Please do not include medical records, health histories, specimen details, or other sensitive medical information." error={errors.message?.message} {...register("message")} />
      </div>
      <div className="sm:col-span-2">
        <CheckField label="I understand this is a booking request, not a confirmed appointment, and I agree to be contacted about my request. I have not included sensitive medical information." error={errors.privacyAck?.message} {...register("privacyAck")} />
      </div>
      {result?.type === "error" && <div className="sm:col-span-2"><FormAlert type="error">{result.message}</FormAlert></div>}
      <div className="sm:col-span-2"><SubmitButton loading={isSubmitting}>Submit Booking Request</SubmitButton></div>
    </form>
  );
}
