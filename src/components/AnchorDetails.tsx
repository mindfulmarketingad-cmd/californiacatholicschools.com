"use client";

import { useEffect } from "react";

export function AnchorDetails() {
  useEffect(() => {
    const openTarget = () => {
      const id = window.location.hash.slice(1);
      if (!id.startsWith("city-grade-")) return;
      const target = document.getElementById(id);
      if (target instanceof HTMLDetailsElement) {
        target.open = true;
        target.scrollIntoView({ block: "start" });
      }
    };
    openTarget();
    window.addEventListener("hashchange", openTarget);
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('a[href^="#city-grade-"]');
      if (!link) return;
      const target = document.getElementById((link.getAttribute("href") || "").slice(1));
      if (target instanceof HTMLDetailsElement) target.open = true;
    };
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("hashchange", openTarget);
      document.removeEventListener("click", onClick);
    };
  }, []);
  return null;
}
