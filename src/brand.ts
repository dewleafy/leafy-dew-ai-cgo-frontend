import { useEffect, useState } from "react";

export type Brand = "BOTH" | "LEAFY_DEW" | "ZIRO_KART";
export const BRANDS: Array<{ id: Brand; label: string }> = [
  { id: "BOTH", label: "Both brands" },
  { id: "LEAFY_DEW", label: "Leafy Dew" },
  { id: "ZIRO_KART", label: "Ziro Kart" }
];

const KEY = "ld-brand";
const EVENT = "ld-brand-change";

function read(): Brand {
  try {
    const v = window.localStorage.getItem(KEY);
    return v === "LEAFY_DEW" || v === "ZIRO_KART" ? v : "BOTH";
  } catch {
    return "BOTH";
  }
}

/** One brand choice for the whole app. Every screen that uses this hook follows the top-bar switch. */
export function useBrand(): [Brand, (b: Brand) => void] {
  const [brand, setLocal] = useState<Brand>(read());
  useEffect(() => {
    const onChange = () => setLocal(read());
    window.addEventListener(EVENT, onChange);
    return () => window.removeEventListener(EVENT, onChange);
  }, []);
  const set = (b: Brand) => {
    try { window.localStorage.setItem(KEY, b); } catch { /* storage can be unavailable */ }
    window.dispatchEvent(new Event(EVENT));
    setLocal(b);
  };
  return [brand, set];
}

export function brandLabel(b: Brand): string {
  return BRANDS.find((x) => x.id === b)?.label ?? "Both brands";
}
