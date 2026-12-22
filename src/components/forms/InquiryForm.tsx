"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSearchParams } from "next/navigation";
import type { z } from "zod";
import { useState } from "react";
import { INQUIRY_SERVICE_OPTIONS, inquirySchema } from "@/lib/validation/schemas";
import { postJson } from "@/hooks/useJsonSubmit";
import { CheckField, FormAlert, Honeypot, SelectField, SubmitButton, TextArea, TextField, useTodayISO } from "./fields";

type In = z.input<typeof inquirySchema>;
type Out = z.output<typeof inquirySchema>;

const SERVICE_PARAM: Record<string, (typeof INQUIRY_SERVICE_OPTIONS)[number]> = {
  "shared-living-housing": "Shared Living Residential Housing",
  "medical-courier": "Medical Courier",
  "non-medical-home-care": "Non-Medical Home Care — Information Only",
  general: "General Inquiry",
};

export function InquiryForm() {
  const params = useSearchParams();
  const preset = SERVICE_PARAM[params.get("service") ?? ""];
  const type = params.get("type") === "quote" ? "quote" : "service_request";
  const today = useTodayISO();
  const [result, setResult] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const { register, handleSubmit, setError, reset, formState: { errors, isSubmitting } } = useForm<In, unknown, Out>({
    resolver: zodResolver(inquirySchema),
    values: { type, service: preset ?? ("" as In["service"]), fullName: "", email: "", phone: "", preferredDate: "", preferredTime: "", location: "", message: "", privacyAck: false as unknown as true },
    resetOptions: { keepDirtyValues: true },
  });

  const onSubmit = async (values: Out) => {
    setResult(null);
    const res = await postJson("/api/inquiries", values);
    if (!res.ok) {
      Object.entries(res.fields ?? {}).forEach(([k, m]) => setError(k as keyof In, { message: m }));
      setResult({ type: "error", message: res.error });
      return;
    }
    reset();
    setResult({ type: "success", message: "Thank you for contacting Trusted Hands Medical Services. Your request has been received and our team will contact you soon." });
  };

  if (result?.type === "success") {
    return (
      <div className="space-y-5">
        <FormAlert type="success"><p className="font-semibold">Request sent</p><p className="mt-1">{result.message}</p></FormAlert>
        <button type="button" className="btn-outline" onClick={() => setResult(null)}>Send another request</button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="relative grid gap-5 sm:grid-cols-2">
      <Honeypot {...register("website")} />
      <input type="hidden" {...register("type")} />
      <TextField label="Full name" autoComplete="name" error={errors.fullName?.message} {...register("fullName")} />
      <TextField label="Email address" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
      <TextField label="Phone number" type="tel" autoComplete="tel" error={errors.phone?.message} {...register("phone")} />
      <SelectField label="Required service" error={errors.service?.message} {...register("service")}>
        <option value="">Select a service</option>
        {INQUIRY_SERVICE_OPTIONS.map((s) => (<option key={s} value={s}>{s}</option>))}
      </SelectField>
      <TextField label="Preferred date" type="date" optional min={today} error={errors.preferredDate?.message} {...register("preferredDate")} />
      <TextField label="Preferred time" type="time" optional step={900} error={errors.preferredTime?.message} {...register("preferredTime")} />
      <div className="sm:col-span-2">
        <TextField label="City or service location" autoComplete="address-level2" error={errors.location?.message} {...register("location")} />
      </div>
      <div className="sm:col-span-2">
        <TextArea label="Message" optional rows={5} hint="Please do not include patient names, medical records, health histories, specimen details, or other sensitive medical information." error={errors.message?.message} {...register("message")} />
      </div>
      <div className="sm:col-span-2">
        <CheckField label="I agree to be contacted about this request and confirm I have not included sensitive medical information. My details will only be used to respond to my request." error={errors.privacyAck?.message} {...register("privacyAck")} />
      </div>
      {result?.type === "error" && <div className="sm:col-span-2"><FormAlert type="error">{result.message}</FormAlert></div>}
      <div className="sm:col-span-2"><SubmitButton loading={isSubmitting}>{type === "quote" ? "Request a Quote" : "Send Request"}</SubmitButton></div>
    </form>
  );
}
