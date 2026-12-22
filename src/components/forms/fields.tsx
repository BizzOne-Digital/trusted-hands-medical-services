"use client";
import { forwardRef, useEffect, useId, useState, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";

type Base = { label: string; error?: string; hint?: string; optional?: boolean };

function Wrap({ id, label, error, hint, optional, children }: Base & { id: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label} {optional ? <span className="font-normal text-body">(optional)</span> : <span className="text-aqua-ink" aria-hidden="true">*</span>}
      </label>
      {children}
      {hint && !error && <p id={`${id}-hint`} className="mt-1.5 text-sm text-body">{hint}</p>}
      {error && <p id={`${id}-error`} className="field-error" role="alert">{error}</p>}
    </div>
  );
}

const describedBy = (id: string, error?: string, hint?: string) => (error ? `${id}-error` : hint ? `${id}-hint` : undefined);

export const TextField = forwardRef<HTMLInputElement, Base & InputHTMLAttributes<HTMLInputElement>>(function TextField({ label, error, hint, optional, ...props }, ref) {
  const id = useId();
  return (
    <Wrap id={id} label={label} error={error} hint={hint} optional={optional}>
      <input ref={ref} id={id} className="field" aria-invalid={!!error} aria-required={!optional} aria-describedby={describedBy(id, error, hint)} {...props} />
    </Wrap>
  );
});

export const TextArea = forwardRef<HTMLTextAreaElement, Base & TextareaHTMLAttributes<HTMLTextAreaElement>>(function TextArea({ label, error, hint, optional, ...props }, ref) {
  const id = useId();
  return (
    <Wrap id={id} label={label} error={error} hint={hint} optional={optional}>
      <textarea ref={ref} id={id} rows={4} className="field resize-y" aria-invalid={!!error} aria-required={!optional} aria-describedby={describedBy(id, error, hint)} {...props} />
    </Wrap>
  );
});

export const SelectField = forwardRef<HTMLSelectElement, Base & SelectHTMLAttributes<HTMLSelectElement> & { children: ReactNode }>(function SelectField({ label, error, hint, optional, children, ...props }, ref) {
  const id = useId();
  return (
    <Wrap id={id} label={label} error={error} hint={hint} optional={optional}>
      <select ref={ref} id={id} className="field appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23526065%22 stroke-width=%222%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[length:20px] bg-[right_14px_center] bg-no-repeat pr-11" aria-invalid={!!error} aria-required={!optional} aria-describedby={describedBy(id, error, hint)} {...props}>
        {children}
      </select>
    </Wrap>
  );
});

export const CheckField = forwardRef<HTMLInputElement, { label: ReactNode; error?: string } & InputHTMLAttributes<HTMLInputElement>>(function CheckField({ label, error, ...props }, ref) {
  const id = useId();
  return (
    <div>
      <div className="flex items-start gap-3">
        <input ref={ref} id={id} type="checkbox" className="mt-0.5 size-5 shrink-0 cursor-pointer rounded accent-aqua-dark" aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} {...props} />
        <label htmlFor={id} className="cursor-pointer text-sm leading-relaxed">{label}</label>
      </div>
      {error && <p id={`${id}-error`} className="field-error" role="alert">{error}</p>}
    </div>
  );
});

/** Hidden from people; bots that fill it are quietly ignored by the API. */
export function Honeypot(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>Website<input type="text" tabIndex={-1} autoComplete="off" {...props} /></label>
    </div>
  );
}

export function FormAlert({ type, children }: { type: "success" | "error"; children: ReactNode }) {
  const Icon = type === "success" ? CheckCircle2 : AlertCircle;
  return (
    <div role={type === "error" ? "alert" : "status"} className={`flex items-start gap-3 rounded-xl border p-4 text-[15px] animate-fade-in ${type === "success" ? "border-aqua/40 bg-aqua-50 text-charcoal" : "border-red-200 bg-red-50 text-red-800"}`}>
      <Icon className={`mt-0.5 size-5 shrink-0 ${type === "success" ? "text-aqua-ink" : "text-red-600"}`} />
      <div>{children}</div>
    </div>
  );
}

export function SubmitButton({ loading, children, className = "btn-primary w-full sm:w-auto" }: { loading: boolean; children: ReactNode; className?: string }) {
  return (
    <button type="submit" className={className} disabled={loading} aria-busy={loading}>
      {loading && <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />}
      {loading ? "Sending..." : children}
    </button>
  );
}

/** Today in the visitor's local time; resolved after mount so prerendered HTML never contains a stale date. */
export function useTodayISO() {
  const [today, setToday] = useState<string>();
  useEffect(() => {
    const d = new Date();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setToday(new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10));
  }, []);
  return today;
}
