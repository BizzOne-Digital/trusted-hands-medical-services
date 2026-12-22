"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogIn } from "lucide-react";
import { postJson } from "@/hooks/useJsonSubmit";
import { FormAlert } from "@/components/forms/fields";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  return (
    <form
      className="space-y-5"
      onSubmit={async (e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        setLoading(true);
        setError("");
        const res = await postJson("/api/auth/login", { email: fd.get("email"), password: fd.get("password") });
        if (!res.ok) { setLoading(false); setError(res.error); return; }
        router.replace("/admin");
        router.refresh();
      }}
    >
      <div>
        <label htmlFor="email" className="field-label">Email</label>
        <input id="email" name="email" type="email" required autoComplete="username" className="field" />
      </div>
      <div>
        <label htmlFor="password" className="field-label">Password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="field" />
      </div>
      {error && <FormAlert type="error">{error}</FormAlert>}
      <button type="submit" className="btn-primary w-full" disabled={loading} aria-busy={loading}>
        <LogIn className="size-4" />{loading ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
