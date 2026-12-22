"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Copy, Info, Loader2, RefreshCw, Trash2, UploadCloud } from "lucide-react";
import { useAdmin } from "./AdminProvider";
import { ACCEPT, uploadImage } from "./upload-client";
import { fmtDateTime } from "./ui";

export type MediaItem = { id: string; url: string; folder: string; filename: string; originalName: string; mimeType: string; size: number; width?: number; height?: number; createdAt: string; inUse: boolean };
const kb = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`);

export function MediaLibrary({ items }: { items: MediaItem[] }) {
  const router = useRouter();
  const { csrf, toast } = useAdmin();
  const [folder, setFolder] = useState("gallery");
  const [progress, setProgress] = useState<number | null>(null);
  const [drag, setDrag] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    for (const file of Array.from(files)) {
      setProgress(0);
      const res = await uploadImage(file, folder, csrf, setProgress);
      if (!res.ok) toast("error", `${file.name}: ${res.error}`);
      else toast("success", `${file.name} uploaded.`);
    }
    setProgress(null);
    router.refresh();
  };

  return (
    <>
      <div onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={(e) => { e.preventDefault(); setDrag(false); upload(e.dataTransfer.files); }}
        className={`relative mb-6 flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed p-8 text-center transition ${drag ? "border-aqua bg-aqua-50" : "border-charcoal/15 bg-white"}`}>
        <UploadCloud className="size-9 text-aqua-ink" />
        <p className="text-[15px]"><button type="button" className="font-semibold text-aqua-ink underline" onClick={() => input.current?.click()}>Select images</button> or drag and drop. JPG, PNG, WebP, GIF, AVIF, up to 8 MB each.</p>
        <label className="flex items-center gap-2 text-sm">Folder
          <select value={folder} onChange={(e) => setFolder(e.target.value)} className="rounded-lg border border-charcoal/15 px-2 py-1">{["gallery", "pages", "products", "misc"].map((f) => <option key={f}>{f}</option>)}</select>
        </label>
        <input ref={input} type="file" multiple accept={ACCEPT} className="sr-only" aria-label="Upload images" onChange={(e) => { upload(e.target.files); e.target.value = ""; }} />
        {progress !== null && <div className="absolute inset-0 grid place-items-center rounded-2xl bg-white/90" role="status"><span className="flex items-center gap-2 font-semibold"><Loader2 className="size-5 animate-spin text-aqua-ink" />Uploading {progress}%</span></div>}
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((m) => <MediaCard key={m.id} item={m} />)}
      </ul>
    </>
  );
}

function MediaCard({ item: m }: { item: MediaItem }) {
  const router = useRouter();
  const { api, csrf, toast, confirm } = useAdmin();
  const [busy, setBusy] = useState(false);
  const [info, setInfo] = useState(false);
  const replaceInput = useRef<HTMLInputElement>(null);

  const copy = async () => {
    try { await navigator.clipboard.writeText(m.url); toast("success", "Image URL copied."); } catch { toast("error", "Could not copy. Select the URL manually."); }
  };
  const remove = async () => {
    if (!(await confirm({ title: "Delete image?", message: `Delete ${m.originalName || m.filename}? This cannot be undone.`, confirmLabel: "Delete", danger: true }))) return;
    const res = await api<{ references?: { label: string }[] }>("DELETE", `/api/admin/media/${m.id}`);
    if (!res.ok) return toast("error", res.error);
    toast("success", "Image deleted.");
    router.refresh();
  };
  // Upload replacement first; references switch over only after it succeeds.
  const replace = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    const up = await uploadImage(file, m.folder, csrf);
    if (!up.ok) { setBusy(false); return toast("error", up.error); }
    const res = await api<{ updated: number }>("POST", `/api/admin/media/${m.id}/replace`, { newUrl: up.url });
    setBusy(false);
    if (!res.ok) return toast("error", `${res.error} The original image was kept.`);
    toast("success", res.data.updated ? "Image replaced everywhere it was used." : "Image replaced.");
    router.refresh();
  };

  return (
    <li className="overflow-hidden rounded-2xl bg-white shadow-(--shadow-card)">
      <div className="relative aspect-[4/3] bg-mist">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={m.url} alt={m.originalName || m.filename} loading="lazy" className="size-full object-cover" onError={(e) => { e.currentTarget.src = "/images/placeholder.svg"; }} />
        <span className={`absolute top-2 left-2 rounded-full px-2 py-0.5 text-xs font-bold ${m.inUse ? "bg-aqua text-charcoal" : "bg-white/90 text-body"}`}>{m.inUse ? "In use" : "Unused"}</span>
        {busy && <div className="absolute inset-0 grid place-items-center bg-white/80"><Loader2 className="size-6 animate-spin text-aqua-ink" /></div>}
      </div>
      <div className="p-3">
        <p className="truncate text-sm font-semibold text-charcoal" title={m.originalName || m.filename}>{m.originalName || m.filename}</p>
        <p className="text-xs">{m.folder} · {kb(m.size)}{m.width ? ` · ${m.width}×${m.height}` : ""}</p>
        {info && (
          <dl className="mt-2 space-y-1 rounded-lg bg-mist p-2 text-xs break-all">
            <div><dt className="inline font-semibold">URL: </dt><dd className="inline font-mono">{m.url}</dd></div>
            <div><dt className="inline font-semibold">Type: </dt><dd className="inline">{m.mimeType}</dd></div>
            <div><dt className="inline font-semibold">Uploaded: </dt><dd className="inline">{fmtDateTime(m.createdAt)}</dd></div>
          </dl>
        )}
        <div className="mt-3 flex flex-wrap gap-1">
          <button type="button" onClick={copy} className="btn min-h-8 px-2 text-xs hover:bg-mist" title="Copy URL"><Copy className="size-3.5" />Copy</button>
          <button type="button" onClick={() => setInfo((v) => !v)} className="btn min-h-8 px-2 text-xs hover:bg-mist" aria-expanded={info}><Info className="size-3.5" />Info</button>
          <button type="button" onClick={() => replaceInput.current?.click()} className="btn min-h-8 px-2 text-xs hover:bg-mist"><RefreshCw className="size-3.5" />Replace</button>
          <button type="button" onClick={remove} disabled={m.inUse} title={m.inUse ? "In use: replace it in your content first" : "Delete"} className="btn min-h-8 px-2 text-xs text-red-600 hover:bg-red-50"><Trash2 className="size-3.5" />Delete</button>
        </div>
        <input ref={replaceInput} type="file" accept={ACCEPT} className="sr-only" aria-label={`Replace ${m.filename}`} onChange={(e) => { replace(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
    </li>
  );
}
