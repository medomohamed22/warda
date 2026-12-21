"use client";

import { createClient } from "@supabase/supabase-js";
import { useRef, useState } from "react";
import { confirmProof } from "@/app/[lang]/pay/actions";
import { money, type Lang } from "@/i18n/config";
import { getDict } from "@/i18n/dict";
import type { PaymentInfo } from "@/lib/catalog";

type State = "idle" | "uploading" | "done" | "error";

/** Storage path inside the order's folder; the folder name is what the upload policy checks. */
const proofPath = (orderNo: string, ext: string) => `${orderNo}/${crypto.randomUUID()}.${ext}`;

/** Shrinks a phone photo to a ~1600px JPEG so uploads stay small on mobile data. Falls back to the original file. */
async function shrink(file: File): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.82));
    return blob ?? file;
  } catch {
    return file;
  }
}

export default function PayBox({ lang, orderNo, phone, total, info, hasProof = false }: { lang: Lang; orderNo: string; phone: string; total: number; info: PaymentInfo; hasProof?: boolean }) {
  const t = getDict(lang).pay;
  const input = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<State>(hasProof ? "done" : "idle");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(info.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) return fail(t.errType);
    if (file.size > 15 * 1024 * 1024) return fail(t.errSize);
    setState("uploading");
    setError("");
    const blob = await shrink(file);
    if (blob.size > 5 * 1024 * 1024) return fail(t.errSize);
    const type = blob.type || file.type;
    const ext = type === "image/jpeg" ? "jpg" : type.split("/")[1] ?? "jpg";
    const path = proofPath(orderNo, ext);
    const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
    const up = await db.storage.from("payment-proofs").upload(path, blob, { contentType: type, upsert: false });
    if (up.error) return fail(t.errGeneric);
    const res = await confirmProof(orderNo, phone, path).catch(() => ({ ok: false }));
    if (!res.ok) return fail(t.errGeneric);
    setPreview(URL.createObjectURL(blob));
    setState("done");
  }

  function fail(msg: string) {
    setError(msg);
    setState("error");
  }

  return (
    <section className="rounded-3xl border-2 border-primary/20 bg-blush/50 p-5 text-start">
      <h2 className="text-xl font-bold">{t.title}</h2>
      <p className="mt-1 text-sm leading-6 text-mute">{t.lead}</p>

      <dl className="mt-4 grid gap-3 rounded-2xl bg-white p-4">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-mute">{t.amount}</dt>
          <dd className="text-xl font-extrabold text-primary">{money(lang, total)}</dd>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-line pt-3">
          <dt className="shrink-0 text-mute">{t.to}</dt>
          <dd className="flex min-w-0 items-center gap-2">
            <b className="truncate" dir="ltr">{info.address}</b>
            <button type="button" onClick={copy} className="shrink-0 rounded-full border border-line px-3 py-1 text-sm font-semibold">
              {copied ? `✓ ${t.copied}` : t.copy}
            </button>
          </dd>
        </div>
        {info.name && (
          <div className="flex items-center justify-between gap-3 border-t border-line pt-3">
            <dt className="text-mute">{t.accountName}</dt>
            <dd className="font-semibold">{info.name}</dd>
          </div>
        )}
      </dl>

      {info.link && (
        <a href={info.link} target="_blank" rel="noreferrer" className="mt-3 flex min-h-12 items-center justify-center rounded-full border border-primary bg-white font-bold text-primary">
          {t.open}
        </a>
      )}

      <input ref={input} type="file" accept="image/*" onChange={onFile} className="hidden" />
      {state === "done" ? (
        <div className="mt-4 rounded-2xl bg-good/10 p-4 text-good" role="status">
          <p className="flex items-start gap-2 font-semibold leading-6">
            <svg width="20" height="20" viewBox="0 0 16 16" aria-hidden="true" className="mt-0.5 shrink-0"><path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            {preview || !hasProof ? t.done : t.already}
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
          {preview && <img src={preview} alt="" className="mt-3 max-h-48 rounded-xl border border-line" />}
          <button type="button" onClick={() => input.current?.click()} className="mt-3 text-sm font-semibold text-ink underline underline-offset-4">
            {t.another}
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled={state === "uploading"}
          onClick={() => input.current?.click()}
          className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-primary font-bold text-white hover:bg-primary-hover disabled:opacity-60"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4m0 0l-5 5m5-5l5 5M4 20h16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          {state === "uploading" ? t.uploading : t.upload}
        </button>
      )}
      {error && <p role="alert" className="mt-2 text-sm font-semibold text-primary">{error}</p>}
      <p className="mt-3 text-xs leading-5 text-mute">{t.later}</p>
    </section>
  );
}
