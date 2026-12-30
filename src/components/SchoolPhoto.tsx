"use client";

import { useState } from "react";
import { thumbPhoto } from "@/lib/photo";

/** School photo that disappears on load failure so the fallback tile stays clean. */
export function SchoolPhoto({ src }: { src: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  const photo = thumbPhoto(src, 120);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={photo.src}
      srcSet={photo.srcSet || undefined}
      sizes="(max-width: 640px) 100vw, 120px"
      width={photo.width}
      height={photo.height}
      alt=""
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}
