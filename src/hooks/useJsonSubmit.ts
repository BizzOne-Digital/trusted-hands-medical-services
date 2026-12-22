"use client";
import { useState } from "react";

export type SubmitResult<T = Record<string, unknown>> = { ok: true; data: T } | { ok: false; error: string; fields?: Record<string, string> };

export async function postJson<T = Record<string, unknown>>(url: string, body: unknown, init?: { method?: string; headers?: Record<string, string> }): Promise<SubmitResult<T>> {
  try {
    const res = await fetch(url, {
      method: init?.method ?? "POST",
      headers: { "Content-Type": "application/json", ...init?.headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || json.success === false) return { ok: false, error: json.error || "Something went wrong. Please try again.", fields: json.fields };
    return { ok: true, data: json as T };
  } catch {
    return { ok: false, error: "Network error. Check your connection and try again." };
  }
}

export function useStatus() {
  const [status, setStatus] = useState<{ type: "idle" | "success" | "error"; message?: string }>({ type: "idle" });
  return { status, setStatus };
}
