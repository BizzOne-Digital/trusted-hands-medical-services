"use client";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { AlertTriangle, CheckCircle2, X } from "lucide-react";
import { postJson, type SubmitResult } from "@/hooks/useJsonSubmit";

type Toast = { id: number; type: "success" | "error"; message: string };
type Ctx = {
  csrf: string;
  api: <T = Record<string, unknown>>(method: "POST" | "PUT" | "PATCH" | "DELETE", url: string, body?: unknown) => Promise<SubmitResult<T>>;
  toast: (type: Toast["type"], message: string) => void;
  confirm: (opts: { title: string; message: string; confirmLabel?: string; danger?: boolean }) => Promise<boolean>;
};
const AdminContext = createContext<Ctx | null>(null);
export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used inside AdminProvider");
  return ctx;
}

export function AdminProvider({ csrf, children }: { csrf: string; children: ReactNode }) {
  const router = useRouter();
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [dialog, setDialog] = useState<{ title: string; message: string; confirmLabel?: string; danger?: boolean } | null>(null);
  const resolver = useRef<(v: boolean) => void>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const toast = useCallback((type: Toast["type"], message: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, type, message }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 5000);
  }, []);

  const api = useCallback<Ctx["api"]>((method, url, body) => {
    return postJson(url, body, { method, headers: { "x-csrf-token": csrf } }).then((res) => {
      if (!res.ok && res.error === "Authentication required") router.replace("/admin/login");
      return res;
    }) as never;
  }, [csrf, router]);

  const confirm = useCallback<Ctx["confirm"]>((opts) => {
    setDialog(opts);
    requestAnimationFrame(() => dialogRef.current?.showModal());
    return new Promise<boolean>((resolve) => { resolver.current = resolve; });
  }, []);
  const settle = (v: boolean) => { resolver.current?.(v); resolver.current = null; dialogRef.current?.close(); setDialog(null); };

  return (
    <AdminContext.Provider value={{ csrf, api, toast, confirm }}>
      {children}
      <div className="pointer-events-none fixed right-4 bottom-4 z-[60] flex w-[min(92vw,380px)] flex-col gap-2" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} role={t.type === "error" ? "alert" : "status"} className={`pointer-events-auto flex animate-scale-in items-start gap-3 rounded-xl p-4 text-sm shadow-lg ${t.type === "success" ? "bg-charcoal text-white" : "bg-red-600 text-white"}`}>
            {t.type === "success" ? <CheckCircle2 className="size-5 shrink-0 text-aqua" /> : <AlertTriangle className="size-5 shrink-0" />}
            <p className="flex-1">{t.message}</p>
            <button onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))} aria-label="Dismiss"><X className="size-4" /></button>
          </div>
        ))}
      </div>
      <dialog ref={dialogRef} onCancel={(e) => { e.preventDefault(); settle(false); }} aria-labelledby="confirm-title" className="m-auto w-[min(92vw,440px)] rounded-2xl p-0 shadow-2xl backdrop:bg-charcoal/60 open:animate-scale-in">
        {dialog && (
          <div className="p-6">
            <h2 id="confirm-title" className="text-lg font-bold">{dialog.title}</h2>
            <p className="mt-2 text-sm">{dialog.message}</p>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" className="btn-outline min-h-10 px-4 text-sm" onClick={() => settle(false)} autoFocus>Cancel</button>
              <button type="button" className={`btn min-h-10 px-4 text-sm text-white ${dialog.danger ? "bg-red-600 hover:bg-red-700" : "bg-charcoal hover:bg-graphite"}`} onClick={() => settle(true)}>{dialog.confirmLabel ?? "Confirm"}</button>
            </div>
          </div>
        )}
      </dialog>
    </AdminContext.Provider>
  );
}
