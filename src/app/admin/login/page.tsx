import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth/session";
import { LogoMark } from "@/components/shared/LogoMark";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata = { title: "Sign in" };

async function AlreadySignedIn() {
  if (await getAdmin()) redirect("/admin");
  return null;
}

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-charcoal px-4 py-12">
      <Suspense fallback={null}><AlreadySignedIn /></Suspense>
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center text-center">
          <LogoMark className="size-16" handColor="#fff" />
          <h1 className="mt-5 text-2xl font-extrabold text-white">Admin Sign In</h1>
          <p className="mt-1 text-sm text-white/60">Trusted Hands Medical Services</p>
        </div>
        <div className="mt-8 rounded-2xl bg-white p-6 shadow-2xl sm:p-8"><LoginForm /></div>
      </div>
    </main>
  );
}
