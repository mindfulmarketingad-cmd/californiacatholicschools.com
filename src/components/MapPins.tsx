"use client";

import { useEffect, useRef, useState } from "react";

export type Pin = { slug: string; name: string; lat: number; lng: number; line: string; n?: number };

const STYLE = "https://tiles.openfreemap.org/styles/liberty";

function afterLoadIdle(start: () => void): () => void {
  let idleId = 0;
  let timeoutId = 0;
  const run = () => {
    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(start, { timeout: 1800 });
    } else {
      timeoutId = window.setTimeout(start, 200);
    }
  };
  if (document.readyState === "complete") run();
  else window.addEventListener("load", run, { once: true });
  return () => {
    window.removeEventListener("load", run);
    if (idleId && "cancelIdleCallback" in window) window.cancelIdleCallback(idleId);
    if (timeoutId) window.clearTimeout(timeoutId);
  };
}

/** MapLibre map with numbered pink pins. Hides itself if the browser cannot draw maps. */
export function MapPins({ pins, className = "pack-map", zoom }: { pins: Pin[]; className?: string; zoom?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el || !pins.length) return;
    let cancelIdle: (() => void) | undefined;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        io.disconnect();
        cancelIdle = afterLoadIdle(() => setReady(true));
      },
      { rootMargin: "80px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelIdle?.();
    };
  }, [pins.length]);

  useEffect(() => {
    if (!ready || !box.current || !pins.length) return;
    let map: import("maplibre-gl").Map | null = null;
    let cancelled = false;
    Promise.all([import("maplibre-gl"), import("maplibre-gl/dist/maplibre-gl.css")])
      .then(async ([mod]) => {
        const maplibre = ((mod as unknown as { default?: typeof mod }).default ?? mod) as typeof mod;
        if (cancelled || !box.current) return;
        map = new maplibre.Map({
          container: box.current,
          style: STYLE,
          center: [pins[0].lng, pins[0].lat],
          zoom: zoom ?? 11,
          attributionControl: { compact: true },
          cooperativeGestures: true,
        });
        map.addControl(new maplibre.NavigationControl({ showCompass: false }), "top-right");
        const bounds = new maplibre.LngLatBounds();
        pins.forEach((pin, i) => {
          const el = document.createElement("div");
          el.style.cssText =
            "width:26px;height:26px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:#ff0066;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.3);display:grid;place-items:center;cursor:pointer";
          const label = document.createElement("span");
          label.textContent = String(pin.n ?? i + 1);
          label.style.cssText = "transform:rotate(45deg);color:#fff;font:800 11px system-ui";
          el.appendChild(label);
          const pop = document.createElement("div");
          pop.className = "pin-pop";
          const a = document.createElement("a");
          a.href = `/listings/${pin.slug}`;
          a.textContent = pin.name;
          const p = document.createElement("p");
          p.textContent = pin.line;
          pop.append(a, p);
          new maplibre.Marker({ element: el, anchor: "bottom" })
            .setLngLat([pin.lng, pin.lat])
            .setPopup(new maplibre.Popup({ offset: 18 }).setDOMContent(pop))
            .addTo(map as import("maplibre-gl").Map);
          bounds.extend([pin.lng, pin.lat]);
        });
        if (pins.length > 1) map.fitBounds(bounds, { padding: 40, maxZoom: 13, duration: 0 });
        map.on("error", () => undefined);
      })
      .catch(() => setFailed(true));
    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [pins, zoom, ready]);

  if (failed || !pins.length) return null;
  return <div ref={box} className={className} role="img" aria-label="Map of schools" />;
}
