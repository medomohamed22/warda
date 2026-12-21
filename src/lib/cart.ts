"use client";

import { useSyncExternalStore } from "react";

export type CartCard = { design: string; to: string; from: string; message: string; anon: boolean };
export type CartFlower = { flower: string; color: string; qty: number };
export type CartItem = {
  key: string;
  kind: "product" | "custom";
  slug?: string;
  size?: string;
  container?: string;
  paper?: string;
  flowers?: CartFlower[];
  note?: string;
  card: CartCard;
  addons: string[];
  qty: number;
  // shown in the cart; the server re-prices everything when the order is placed
  name_ar: string;
  name_en: string;
  image: string;
  unit: number;
  lines_ar: string[];
  lines_en: string[];
};

const KEY = "warda-cart-v1";
const EMPTY: CartItem[] = [];
let items: CartItem[] = EMPTY;
let loaded = false;
const subs = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) items = parsed;
  } catch {
    items = EMPTY;
  }
}

function save(next: CartItem[]) {
  items = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // private mode or full storage: the cart still works for this visit
  }
  subs.forEach((f) => f());
}

function subscribe(f: () => void) {
  subs.add(f);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      loaded = false;
      load();
      f();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    subs.delete(f);
    window.removeEventListener("storage", onStorage);
  };
}

const snapshot = () => {
  load();
  return items;
};

export function useCart() {
  const list = useSyncExternalStore(subscribe, snapshot, () => EMPTY);
  return {
    items: list,
    count: list.reduce((a, i) => a + i.qty, 0),
    subtotal: list.reduce((a, i) => a + i.unit * i.qty, 0),
  };
}

export const cart = {
  add(item: Omit<CartItem, "key">) {
    load();
    save([...items, { ...item, key: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}` }]);
  },
  setQty(key: string, qty: number) {
    load();
    save(items.map((i) => (i.key === key ? { ...i, qty: Math.max(1, Math.min(10, qty)) } : i)));
  },
  remove(key: string) {
    load();
    save(items.filter((i) => i.key !== key));
  },
  clear() {
    save([]);
  },
};
