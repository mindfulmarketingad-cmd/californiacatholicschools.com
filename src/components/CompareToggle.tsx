"use client";

import { useEffect, useState } from "react";

export const COMPARE_KEY = "ccs:compare";
export const COMPARE_EVENT = "ccs:compare";
export const COMPARE_MAX = 3;

export function readCompare(): string[] {
  try {
    const value = JSON.parse(window.localStorage.getItem(COMPARE_KEY) || "[]");
    return Array.isArray(value) ? value.filter((v) => typeof v === "string").slice(0, COMPARE_MAX) : [];
  } catch {
    return [];
  }
}

export function writeCompare(slugs: string[]) {
  try {
    window.localStorage.setItem(COMPARE_KEY, JSON.stringify(slugs.slice(0, COMPARE_MAX)));
  } catch {
    // Storage off: the comparer still works for this page view.
  }
  window.dispatchEvent(new CustomEvent(COMPARE_EVENT, { detail: slugs.slice(0, COMPARE_MAX) }));
}

export function CompareToggle({ slug, name }: { slug: string; name: string }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const sync = () => setOn(readCompare().includes(slug));
    sync();
    window.addEventListener(COMPARE_EVENT, sync);
    return () => window.removeEventListener(COMPARE_EVENT, sync);
  }, [slug]);
  return (
    <button
      type="button"
      className="btn"
      aria-pressed={on}
      aria-label={on ? `Remove ${name} from compare` : `Add ${name} to compare`}
      onClick={() => {
        const current = readCompare();
        if (current.includes(slug)) writeCompare(current.filter((s) => s !== slug));
        else writeCompare([...current.filter((s) => s !== slug), slug].slice(-COMPARE_MAX));
        if (!current.includes(slug)) document.getElementById("compare")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }}
    >
      {on ? "✓ Comparing" : "+ Compare"}
    </button>
  );
}
