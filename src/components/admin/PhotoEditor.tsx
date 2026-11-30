"use client";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * The "check before upload" screen: crop to a square (how the shop shows photos), zoom, rotate,
 * straighten and brighten. Nothing leaves the phone until "Upload" is pressed.
 * Only geometry and brightness change; the product is never redrawn.
 */
export interface PhotoEdit {
  zoom: number; // 1 = the photo fills the square
  x: number; // offset from centre, as a fraction of the square
  y: number;
  turns: number; // quarter turns clockwise
  tilt: number; // straighten, degrees
  flip: boolean;
  bright: number; // 1 = unchanged
}
export const NO_EDIT: PhotoEdit = { zoom: 1, x: 0, y: 0, turns: 0, tilt: 0, flip: false, bright: 1 };

const MAX_OUT = 1600;
const MIN_OUT = 600;
const PREVIEW = 800;

const sides = (bmp: ImageBitmap, turns: number) => (turns % 2 ? [bmp.height, bmp.width] : [bmp.width, bmp.height]);
const fitZoom = (bmp: ImageBitmap) => Math.min(bmp.width, bmp.height) / Math.max(bmp.width, bmp.height);

/** Keeps the photo from being dragged away: it either covers the square or stays inside it. */
function clamp(bmp: ImageBitmap, e: PhotoEdit): PhotoEdit {
  const zoom = Math.min(4, Math.max(fitZoom(bmp), e.zoom));
  const [w, h] = sides(bmp, e.turns);
  const k = zoom / Math.min(w, h);
  const lim = (len: number) => Math.abs(len * k - 1) / 2;
  const within = (v: number, m: number) => Math.min(m, Math.max(-m, v));
  return { ...e, zoom, x: within(e.x, lim(w)), y: within(e.y, lim(h)) };
}

/** One drawing routine for both the preview and the saved file, so they always match. */
function draw(ctx: CanvasRenderingContext2D, bmp: ImageBitmap, e: PhotoEdit, size: number) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, size, size);
  ctx.imageSmoothingQuality = "high";
  const s = (size * e.zoom) / Math.min(bmp.width, bmp.height);
  ctx.translate(size / 2 + e.x * size, size / 2 + e.y * size);
  ctx.rotate(((e.turns * 90 + e.tilt) * Math.PI) / 180);
  ctx.scale(e.flip ? -s : s, s);
  ctx.drawImage(bmp, -bmp.width / 2, -bmp.height / 2);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

async function render(bmp: ImageBitmap, e: PhotoEdit): Promise<Blob> {
  const size = Math.round(Math.min(MAX_OUT, Math.max(MIN_OUT, Math.min(bmp.width, bmp.height) / e.zoom)));
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  draw(ctx, bmp, e, size);
  if (e.bright !== 1) {
    // Done by hand because iPhone Safari ignores canvas filters.
    const data = ctx.getImageData(0, 0, size, size);
    for (let i = 0; i < data.data.length; i += 4) {
      data.data[i] *= e.bright;
      data.data[i + 1] *= e.bright;
      data.data[i + 2] *= e.bright;
    }
    ctx.putImageData(data, 0, 0);
  }
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("export failed"))), "image/jpeg", 0.9));
}

export function PhotoEditor({
  file,
  initial = NO_EDIT,
  position,
  hint,
  confirmLabel = "Upload photo",
  onConfirm,
  onSkip,
  onCancel,
}: {
  file: File;
  initial?: PhotoEdit;
  position?: { index: number; total: number };
  hint?: string;
  confirmLabel?: string;
  onConfirm: (blob: Blob, edit: PhotoEdit) => void;
  onSkip?: () => void;
  onCancel: () => void;
}) {
  const [bmp, setBmp] = useState<ImageBitmap | null>(null);
  const [failed, setFailed] = useState(false);
  const [edit, setEdit] = useState<PhotoEdit>(initial);
  const [saving, setSaving] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());

  useEffect(() => {
    let live = true;
    let made: ImageBitmap | null = null;
    createImageBitmap(file, { imageOrientation: "from-image" })
      .then((b) => {
        made = b;
        if (live) setBmp(b);
        else b.close();
      })
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
      made?.close();
    };
  }, [file]);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => void (document.body.style.overflow = "");
  }, []);

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (ctx && bmp) draw(ctx, bmp, edit, PREVIEW);
  }, [bmp, edit]);

  const change = useCallback((fn: (e: PhotoEdit) => PhotoEdit) => bmp && setEdit((e) => clamp(bmp, fn(e))), [bmp]);

  function move(ev: React.PointerEvent) {
    const prev = pointers.current.get(ev.pointerId);
    if (!prev) return;
    const now = { x: ev.clientX, y: ev.clientY };
    const other = [...pointers.current].find(([id]) => id !== ev.pointerId)?.[1];
    pointers.current.set(ev.pointerId, now);
    const width = ev.currentTarget.clientWidth;
    if (other) {
      const before = Math.hypot(prev.x - other.x, prev.y - other.y);
      const after = Math.hypot(now.x - other.x, now.y - other.y);
      if (before > 0) change((e) => ({ ...e, zoom: e.zoom * (after / before) }));
    } else {
      change((e) => ({ ...e, x: e.x + (now.x - prev.x) / width, y: e.y + (now.y - prev.y) / width }));
    }
  }
  const lift = (ev: React.PointerEvent) => pointers.current.delete(ev.pointerId);

  async function confirm() {
    if (!bmp) return;
    setSaving(true);
    try {
      onConfirm(await render(bmp, edit), edit);
    } catch {
      setFailed(true);
      setSaving(false);
    }
  }

  const small = bmp !== null && Math.min(bmp.width, bmp.height) / edit.zoom < 700;
  const tool = "min-h-11 cursor-pointer rounded-full border border-white/40 bg-transparent px-3 text-[13px] font-bold text-white";

  return (
    <div role="dialog" aria-modal="true" aria-label="Check photo before upload" className="fixed inset-0 z-[100] overflow-y-auto bg-ink text-white">
      <div className="mx-auto flex min-h-full max-w-[480px] flex-col gap-3 p-4">
        <div className="flex items-center justify-between">
          <button onClick={onCancel} className="min-h-11 cursor-pointer border-0 bg-transparent p-0 font-bold text-white">Cancel</button>
          <strong>{position && position.total > 1 ? `Photo ${position.index} of ${position.total}` : "Check photo"}</strong>
          <button onClick={() => setEdit(NO_EDIT)} className="min-h-11 cursor-pointer border-0 bg-transparent p-0 font-bold text-white">Reset</button>
        </div>

        {failed ? (
          <p role="alert" className="m-0 rounded-xl bg-white p-4 font-bold text-bad">This photo couldn&apos;t be opened. Use a JPG or PNG, or take it again with the camera.</p>
        ) : (
          <>
            <div className="relative mx-auto aspect-square w-full max-w-[min(100%,52vh)] overflow-hidden rounded-2xl bg-white">
              <canvas
                ref={canvas}
                width={PREVIEW}
                height={PREVIEW}
                aria-label="Photo preview. Drag to move, pinch to zoom."
                className="size-full cursor-grab touch-none"
                style={{ filter: `brightness(${edit.bright})` }}
                onPointerDown={(ev) => {
                  ev.currentTarget.setPointerCapture(ev.pointerId);
                  pointers.current.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
                }}
                onPointerMove={move}
                onPointerUp={lift}
                onPointerCancel={lift}
              />
              <div aria-hidden className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
                {Array.from({ length: 9 }, (_, k) => <span key={k} className="border border-black/10" />)}
              </div>
              {!bmp && <span className="absolute inset-0 flex items-center justify-center font-bold text-ink">Opening…</span>}
            </div>
            <p className="m-0 text-center text-xs text-white/70">{hint ?? "This square is what customers see. Drag to move, pinch to zoom."}</p>
            {small && <p role="status" className="m-0 rounded-xl bg-[#FFF1DC] p-2.5 text-center text-[13px] font-bold text-ink">This may look blurry. Zoom out or take a closer photo.</p>}

            <Slider label="Zoom" min={bmp ? fitZoom(bmp) : 1} max={4} value={edit.zoom} onChange={(zoom) => change((e) => ({ ...e, zoom }))} />
            <Slider label="Straighten" min={-15} max={15} value={edit.tilt} onChange={(tilt) => change((e) => ({ ...e, tilt }))} />
            <Slider label="Brightness" min={0.8} max={1.4} value={edit.bright} onChange={(bright) => change((e) => ({ ...e, bright }))} />

            <div className="grid grid-cols-4 gap-2">
              <button className={tool} onClick={() => change((e) => ({ ...e, turns: (e.turns + 1) % 4, x: 0, y: 0 }))}>Rotate</button>
              <button className={tool} onClick={() => change((e) => ({ ...e, flip: !e.flip }))}>Mirror</button>
              <button className={tool} onClick={() => change((e) => ({ ...e, zoom: 0, x: 0, y: 0 }))}>Fit all</button>
              <button className={tool} onClick={() => change((e) => ({ ...e, zoom: 1, x: 0, y: 0 }))}>Fill</button>
            </div>
          </>
        )}

        <div className="sticky bottom-0 mt-auto flex gap-2.5 bg-ink py-2">
          {onSkip && (
            <button onClick={onSkip} className="min-h-[52px] flex-1 cursor-pointer rounded-full border-2 border-white bg-transparent text-base font-bold text-white">Don&apos;t upload</button>
          )}
          <button onClick={confirm} disabled={!bmp || saving || failed} className="min-h-[52px] flex-[1.4] cursor-pointer rounded-full border-0 bg-pink text-base font-bold text-white disabled:opacity-60">
            {saving ? "Preparing…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

function Slider({ label, min, max, value, onChange }: { label: string; min: number; max: number; value: number; onChange: (v: number) => void }) {
  return (
    <label className="flex items-center gap-3 text-[13px] font-bold">
      <span className="w-20 shrink-0">{label}</span>
      <input type="range" min={min} max={max} step="any" value={value} onChange={(e) => onChange(Number(e.target.value))} className="h-8 flex-1 accent-pink" />
    </label>
  );
}
