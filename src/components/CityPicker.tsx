"use client";

import { useSyncExternalStore } from "react";

export const CITY_KEY = "warda-city";
const subs = new Set<() => void>();
const read = () => {
  try {
    return localStorage.getItem(CITY_KEY) || "cairo";
  } catch {
    return "cairo";
  }
};
export function setCity(v: string) {
  try {
    localStorage.setItem(CITY_KEY, v);
  } catch {}
  subs.forEach((f) => f());
}
export function useCity() {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    read,
    () => "cairo",
  );
}

// Where the visitor wants delivery; checkout starts with that city's areas.
export default function CityPicker({ labels }: { labels: { label: string; cairo: string; giza: string } }) {
  const city = useCity();
  return (
    <label className="flex items-center gap-1.5">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z" /><circle cx="12" cy="9" r="2.5" /></svg>
      <span className="sr-only">{labels.label}</span>
      <select value={city} onChange={(e) => setCity(e.target.value)} className="cursor-pointer bg-transparent font-bold outline-none [&>option]:text-ink">
        <option value="cairo">{labels.cairo}</option>
        <option value="giza">{labels.giza}</option>
      </select>
    </label>
  );
}
