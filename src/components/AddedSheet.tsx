"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { img, isPhoto } from "@/lib/format";
import type { Lang } from "@/i18n/config";
import { getDict } from "@/i18n/dict";

// Confirms an add-to-cart without leaving the page: a bottom sheet on phones, a centred dialog on wider screens.
export default function AddedSheet({ lang, open, onClose, name, image }: { lang: Lang; open: boolean; onClose: () => void; name: string; image: string }) {
  const t = getDict(lang).cart;
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
    // Next.js keeps the previous page mounted (hidden) after navigating; a modal left open there
    // would make the new page inert, so close it whenever this page is hidden or unmounted.
    return () => {
      if (d.open) d.close();
    };
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="fixed inset-x-0 bottom-0 top-auto m-0 w-full max-w-none rounded-t-3xl bg-white p-0 text-ink backdrop:bg-black/40 sm:inset-0 sm:m-auto sm:max-w-md sm:rounded-3xl"
    >
      <div className="p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center gap-4">
          <span className="relative size-16 shrink-0 overflow-hidden rounded-2xl bg-tile">
            <Image src={img(image)} alt="" fill sizes="64px" className={isPhoto(image) ? "object-cover" : "object-contain p-1"} />
          </span>
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 font-bold text-good">
              <svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              {t.added}
            </p>
            <p className="truncate text-mute">{name}</p>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button type="button" onClick={onClose} className="min-h-12 rounded-full border border-line font-semibold">
            {t.keepShopping}
          </button>
          <Link href={`/${lang}/cart`} onClick={onClose} className="inline-flex min-h-12 items-center justify-center rounded-full bg-primary font-bold text-white">
            {t.viewCart}
          </Link>
        </div>
      </div>
    </dialog>
  );
}
