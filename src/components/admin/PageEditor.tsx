"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ExternalLink, Save } from "lucide-react";
import type { PageContent, PageField } from "@/lib/content/page-fields";
import { useAdmin } from "./AdminProvider";
import { ImageUpload } from "./ImageUpload";

const PATH: Record<string, string> = { home: "/", about: "/about", services: "/services", testimonials: "/testimonials", contact: "/contact" };

export function PageEditor({ slug, label, fields, initial }: { slug: string; label: string; fields: PageField[]; initial: { seoTitle: string; seoDescription: string; content: PageContent } }) {
  const router = useRouter();
  const { api, toast } = useAdmin();
  const [busy, setBusy] = useState(false);
  const [seo, setSeo] = useState({ seoTitle: initial.seoTitle, seoDescription: initial.seoDescription });
  const [content, setContent] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.map((f) => { const v = initial.content[f.key]; return [f.key, Array.isArray(v) ? v.join("\n") : (v ?? "")]; })),
  );
  const groups = [...new Set(fields.map((f) => f.group))];

  const save = async () => {
    setBusy(true);
    const payload = Object.fromEntries(fields.map((f) => [f.key, f.type === "list" ? content[f.key].split("\n").map((s) => s.trim()).filter(Boolean) : content[f.key]]));
    const res = await api("PUT", `/api/admin/pages/${slug}`, { ...seo, content: payload });
    setBusy(false);
    if (!res.ok) return toast("error", res.error);
    toast("success", `${label} page saved. Changes are live.`);
    router.refresh();
  };

  return (
    <div className="space-y-6 pb-24">
      {groups.map((g) => (
        <section key={g} className="rounded-2xl bg-white p-5 shadow-(--shadow-card) sm:p-6">
          <h2 className="mb-4 text-lg font-bold">{g}</h2>
          <div className="grid gap-5 lg:grid-cols-2">
            {fields.filter((f) => f.group === g).map((f) => {
              const id = `f-${f.key}`;
              if (f.type === "image") return <div key={f.key} className="lg:col-span-2"><ImageUpload label={f.label} folder="pages" value={content[f.key]} onChange={(v) => setContent((c) => ({ ...c, [f.key]: v }))} help="Leave empty to use the built-in default image." /></div>;
              return (
                <div key={f.key} className={f.type === "text" ? "" : "lg:col-span-2"}>
                  <label htmlFor={id} className="field-label">{f.label}</label>
                  {f.type === "text"
                    ? <input id={id} className="field" value={content[f.key]} onChange={(e) => setContent((c) => ({ ...c, [f.key]: e.target.value }))} />
                    : <textarea id={id} rows={f.type === "list" ? 5 : 4} className="field" value={content[f.key]} onChange={(e) => setContent((c) => ({ ...c, [f.key]: e.target.value }))} />}
                  {f.type === "list" && <p className="mt-1 text-xs">One item per line.{f.key === "steps" ? " Format: Title | description" : ""}</p>}
                </div>
              );
            })}
          </div>
        </section>
      ))}
      <section className="rounded-2xl bg-white p-5 shadow-(--shadow-card) sm:p-6">
        <h2 className="mb-4 text-lg font-bold">SEO</h2>
        <div className="grid gap-5">
          <div><label htmlFor="seoTitle" className="field-label">SEO title <span className="font-normal text-body">({seo.seoTitle.length}/60 recommended)</span></label><input id="seoTitle" className="field" maxLength={120} value={seo.seoTitle} onChange={(e) => setSeo({ ...seo, seoTitle: e.target.value })} /></div>
          <div><label htmlFor="seoDescription" className="field-label">Meta description <span className="font-normal text-body">({seo.seoDescription.length}/160 recommended)</span></label><textarea id="seoDescription" rows={3} maxLength={300} className="field" value={seo.seoDescription} onChange={(e) => setSeo({ ...seo, seoDescription: e.target.value })} /></div>
        </div>
      </section>
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-mist bg-white/95 backdrop-blur lg:left-64">
        <div className="mx-auto flex max-w-7xl items-center justify-end gap-3 px-4 py-3 sm:px-6 lg:px-10">
          <a href={PATH[slug]} target="_blank" rel="noopener" className="btn-outline min-h-10 px-4 text-sm"><ExternalLink className="size-4" />View page</a>
          <button type="button" onClick={save} disabled={busy} className="btn-primary min-h-10 px-5 text-sm"><Save className="size-4" />{busy ? "Saving..." : "Save page"}</button>
        </div>
      </div>
    </div>
  );
}
