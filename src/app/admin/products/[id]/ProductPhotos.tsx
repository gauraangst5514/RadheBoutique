"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { ProductImage } from "@/lib/types";
import { ProductImg } from "@/components/ProductImg";
import { PhotoEditor } from "@/components/admin/PhotoEditor";
import { deleteUploads, uploadPhoto } from "@/lib/photo-client";
import { CameraIcon, TrashIcon } from "@/components/icons";

const MAX = 12;

/** Photos of a published product. Every change is saved straight away, after a confirm. */
export function ProductPhotos({ id, name, initial }: { id: string; name: string; initial: ProductImage[] }) {
  const router = useRouter();
  const [images, setImages] = useState(initial);
  const [queue, setQueue] = useState<{ files: File[]; index: number } | null>(null);
  const [pending, setPending] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const latest = useRef(initial);
  const saving = useRef<Promise<unknown>>(Promise.resolve());

  /** Saves run one after another, each from the newest list, so quick uploads don't overwrite each other. */
  function save(change: (list: ProductImage[]) => ProductImage[], done: string) {
    const run = saving.current.then(async () => {
      const next = change(latest.current).slice(0, MAX);
      const r = await fetch(`/api/admin/products/${id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ images: next }) });
      if (!r.ok) throw new Error("save failed");
      latest.current = next;
      setImages(next);
      setMsg(done);
      router.refresh();
    });
    saving.current = run.catch(() => undefined);
    return run;
  }

  async function add(blob: Blob) {
    setPending((n) => n + 1);
    setMsg(null);
    let uploaded: ProductImage[] = [];
    try {
      uploaded = await uploadPhoto(blob);
      await save((list) => [...list, ...uploaded.map((i) => ({ ...i, alt: name }))], "Photo added");
    } catch {
      deleteUploads(uploaded);
      setMsg("Couldn't add the photo. Please try again.");
    }
    setPending((n) => n - 1);
  }

  const fail = () => setMsg("Couldn't save. Please try again.");
  const nextInQueue = () => setQueue((q) => (q && q.index + 1 < q.files.length ? { ...q, index: q.index + 1 } : null));

  return (
    <section className="flex flex-col gap-2">
      <h2 className="m-0 text-base font-bold">Photos</h2>
      <div className="grid grid-cols-3 gap-2">
        {images.map((im, k) => (
          <div key={im.url} className="flex flex-col gap-1">
            <div className="relative aspect-square overflow-hidden rounded-xl bg-[#F3E7DF]">
              <ProductImg p={{ images, name }} img={im} className="size-full object-cover" />
              {k === 0 && <span className="absolute left-1 top-1 rounded-full bg-ink px-2 py-0.5 text-[10px] font-bold text-white">Cover</span>}
              <button
                aria-label={`Remove photo ${k + 1}`}
                onClick={() => window.confirm("Remove this photo from the website?") && save((list) => list.filter((x) => x.url !== im.url), "Photo removed").catch(fail)}
                className="absolute right-1 top-1 flex size-8 items-center justify-center rounded-full border-0 bg-white/90 text-ink"
              >
                <TrashIcon size={14} />
              </button>
            </div>
            {k > 0 && (
              <button onClick={() => save((list) => [im, ...list.filter((x) => x.url !== im.url)], "Cover changed").catch(fail)} className="min-h-8 cursor-pointer border-0 bg-transparent text-[12px] font-bold text-maroon underline">
                Make cover
              </button>
            )}
          </div>
        ))}
        {images.length + pending < MAX && (
          <button onClick={() => fileRef.current?.click()} className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-[#C9A3B2] bg-paper text-[11px] font-bold text-[#8A4A62]">
            <CameraIcon /> Add
          </button>
        )}
      </div>
      {pending > 0 && <p role="status" className="m-0 text-sm font-bold">Uploading…</p>}
      {msg && <p role="status" className="m-0 text-sm font-bold">{msg}</p>}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []).slice(0, MAX - images.length);
          if (files.length) setQueue({ files, index: 0 });
          e.target.value = "";
        }}
      />
      {queue && (
        <PhotoEditor
          key={queue.index}
          file={queue.files[queue.index]}
          position={{ index: queue.index + 1, total: queue.files.length }}
          onConfirm={(blob) => {
            add(blob);
            nextInQueue();
          }}
          onSkip={nextInQueue}
          onCancel={() => setQueue(null)}
        />
      )}
    </section>
  );
}
