"use client";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { useState } from "react";
import { Star } from "lucide-react";
import { testimonialSchema } from "@/lib/validation/schemas";
import { postJson } from "@/hooks/useJsonSubmit";
import { CheckField, FormAlert, Honeypot, SelectField, SubmitButton, TextArea, TextField } from "./fields";

type In = z.input<typeof testimonialSchema>;
type Out = z.output<typeof testimonialSchema>;

export function TestimonialForm({ services }: { services: string[] }) {
  const [result, setResult] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const { register, handleSubmit, setValue, control, setError, reset, formState: { errors, isSubmitting } } = useForm<In, unknown, Out>({
    resolver: zodResolver(testimonialSchema),
    defaultValues: { name: "", email: "", service: "", content: "" },
  });
  const rating = Number(useWatch({ control, name: "rating" }) ?? 0);

  const onSubmit = async (values: Out) => {
    setResult(null);
    const res = await postJson("/api/testimonials", values);
    if (!res.ok) {
      Object.entries(res.fields ?? {}).forEach(([k, m]) => setError(k as keyof In, { message: m }));
      setResult({ type: "error", message: res.error });
      return;
    }
    reset();
    setResult({ type: "success", message: "Thank you for sharing your experience. Your testimonial will be reviewed before it appears on the website." });
  };

  if (result?.type === "success") return <FormAlert type="success"><p className="font-semibold">Feedback received</p><p className="mt-1">{result.message}</p></FormAlert>;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="relative grid gap-5 sm:grid-cols-2">
      <Honeypot {...register("website")} />
      <TextField label="Name" hint="Shown publicly. You may use your first name and last initial." autoComplete="name" error={errors.name?.message} {...register("name")} />
      <TextField label="Email" type="email" hint="Never displayed publicly." autoComplete="email" error={errors.email?.message} {...register("email")} />
      <SelectField label="Service" optional error={errors.service?.message} {...register("service")}>
        <option value="">Select a service</option>
        {services.map((s) => (<option key={s} value={s}>{s}</option>))}
      </SelectField>
      <fieldset>
        <legend className="field-label">Rating <span className="font-normal text-body">(optional)</span></legend>
        <div className="flex gap-1" role="radiogroup" aria-label="Rating out of 5">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? "s" : ""}`}
              onClick={() => setValue("rating", rating === n ? undefined : n, { shouldValidate: true })}
              className="grid size-11 place-items-center rounded-lg transition hover:bg-mist">
              <Star className={`size-7 transition ${n <= rating ? "fill-aqua text-aqua" : "text-charcoal/25"}`} />
            </button>
          ))}
        </div>
      </fieldset>
      <div className="sm:col-span-2">
        <TextArea label="Your feedback" rows={5} hint="Please avoid sharing health or medical details." error={errors.content?.message} {...register("content")} />
      </div>
      <div className="sm:col-span-2">
        <CheckField label="I consent to Trusted Hands Medical Services publishing my name and feedback on its website. I understand submissions are reviewed before publication." error={errors.consent?.message} {...register("consent")} />
      </div>
      {result?.type === "error" && <div className="sm:col-span-2"><FormAlert type="error">{result.message}</FormAlert></div>}
      <div className="sm:col-span-2"><SubmitButton loading={isSubmitting}>Submit Testimonial</SubmitButton></div>
    </form>
  );
}
