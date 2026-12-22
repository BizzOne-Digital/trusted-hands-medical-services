"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ImagePlus, Library, Loader2, RefreshCw, Trash2, UploadCloud, X } from "lucide-react";
import { useAdmin } from "./AdminProvider";
import { ACCEPT, uploadImage } from "./upload-client";

type Item = { id: string; url: string; filename: string; originalName?: string };

/**
 * Reusable admin image field: drag & drop, select, preview, replace, remove, and pick from the media library.
 * Only the returned URL is stored by the parent form. The previous image is kept until the parent saves.
 */
export function ImageUpload({ value, onChange, folder = "pages", label, help }: { value: string; onChange: (url: string) => void; folder?: "pages" | "gallery" | "products" | "misc"; label: string; help?: string }) {
  const { csrf, toast } = useAdmin();
  const inputRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [broken, setBroken] = useState(false);
  const [picker, setPicker] = useState(false);

  const handleFile = useCallback(async (file?: File | null) => {
    if (!file) return;
    setProgress(0);
    const res = await uploadImage(file, folder, csrf, setProgress);
    setProgress(null);
    if (!res.ok) return toast("error", res.error);
    setBroken(false);
    onChange(res.url);
    toast("success", "Image uploaded. Save to apply the change.");
  }, [csrf, folder, onChange, toast]);

  return (
    <div>
      <p className="field-label">{label}</p>
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files?.[0]); }}
        className={`relative overflow-hidden rounded-xl border-2 border-dashed transition ${drag ? "border-aqua bg-aqua-50" : "border-charcoal/15 bg-mist/60"}`}
      >
        {value ? (
          <div className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
            <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-lg bg-white sm:w-48">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={broken ? "/images/placeholder.svg" : value} alt="" onError={() => setBroken(true)} className="size-full object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-mono text-xs text-body" title={value}>{value}</p>
              {broken && <p className="mt-1 text-xs font-semibold text-red-600">Image could not be loaded. Replace it.</p>}
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className="btn-outline min-h-9 px-3 text-sm" onClick={() => inputRef.current?.click()} disabled={progress !== null}><RefreshCw className="size-4" />Replace</button>
                <button type="button" className="btn-outline min-h-9 px-3 text-sm" onClick={() => setPicker(true)}><Library className="size-4" />Library</button>
                <button type="button" className="btn min-h-9 px-3 text-sm text-red-600 hover:bg-red-50" onClick={() => onChange("")}><Trash2 className="size-4" />Remove</button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
            <UploadCloud className="size-8 text-aqua-ink" />
            <p className="text-sm"><button type="button" className="font-semibold text-aqua-ink underline" onClick={() => inputRef.current?.click()}>Choose an image</button> or drag and drop</p>
            <p className="text-xs">JPG, PNG, WebP, GIF, or AVIF up to 8 MB</p>
            <button type="button" className="mt-1 text-xs font-semibold text-charcoal underline" onClick={() => setPicker(true)}>Pick from media library</button>
          </div>
        )}
        {progress !== null && (
          <div className="absolute inset-0 grid place-items-center bg-white/85" role="status">
            <div className="w-2/3 text-center">
              <Loader2 className="mx-auto size-6 animate-spin text-aqua-ink" />
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-mist"><div className="h-full bg-aqua transition-all" style={{ width: `${progress}%` }} /></div>
              <p className="mt-2 text-xs font-semibold">Uploading {progress}%</p>
            </div>
          </div>
        )}
        <input ref={inputRef} type="file" accept={ACCEPT} className="sr-only" tabIndex={-1} aria-label={`Upload ${label}`} onChange={(e) => { handleFile(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
      {help && <p className="mt-1.5 text-xs">{help}</p>}
      {picker && <MediaPicker onClose={() => setPicker(false)} onPick={(url) => { onChange(url); setBroken(false); setPicker(false); }} />}
    </div>
  );
}

function MediaPicker({ onPick, onClose }: { onPick: (url: string) => void; onClose: () => void }) {
  const { csrf } = useAdmin();
  const [q, setQ] = useState("");
  const [items, setItems] = useState<Item[] | null>(null);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  useEffect(() => {
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/admin/media?q=${encodeURIComponent(q)}`, { headers: { "x-csrf-token": csrf }, signal: ctrl.signal })
        .then((r) => r.json()).then((j) => setItems(j.items ?? [])).catch(() => {});
    }, 250);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [q, csrf]);
  return (
    <dialog ref={ref} onClose={onClose} className="m-auto w-[min(94vw,760px)] rounded-2xl p-0 shadow-2xl backdrop:bg-charcoal/60" aria-label="Media library">
      <div className="flex items-center justify-between border-b border-mist p-4">
        <h2 className="font-bold">Media library</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="grid size-9 place-items-center rounded-lg hover:bg-mist"><X className="size-5" /></button>
      </div>
      <div className="p-4">
        <input className="field" placeholder="Search by filename" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search media" />
        <div className="mt-4 grid max-h-[55vh] grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-4">
          {items === null && <p className="col-span-full text-sm">Loading...</p>}
          {items?.length === 0 && <p className="col-span-full flex items-center gap-2 text-sm"><ImagePlus className="size-4" />No uploaded images yet.</p>}
          {items?.map((m) => (
            <button key={m.id} type="button" onClick={() => onPick(m.url)} className="group overflow-hidden rounded-lg border border-mist text-left transition hover:border-aqua focus-visible:border-aqua">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.url} alt={m.originalName || m.filename} loading="lazy" className="aspect-square w-full object-cover" />
              <p className="truncate p-2 text-xs">{m.originalName || m.filename}</p>
            </button>
          ))}
        </div>
      </div>
    </dialog>
  );
}
