/** Resize Google-hosted school photos to the pixels the layout actually paints. */

const LH_SIZE = /=((?:w|h|s|p)\d+)(?:-[wh]\d+)*(?:-[a-z0-9]+)*$/i;

export type SizedPhoto = {
  src: string;
  srcSet: string;
  sizes: string;
  width: number;
  height: number;
};

function replaceLhSize(url: string, width: number, height: number): string {
  const sized = `=w${width}-h${height}-k-no`;
  if (LH_SIZE.test(url)) return url.replace(LH_SIZE, sized);
  return `${url}${sized}`;
}

function replaceQuerySize(url: string, width: number, height: number): string {
  try {
    const parsed = new URL(url);
    parsed.searchParams.set("w", String(width));
    parsed.searchParams.set("h", String(height));
    return parsed.toString();
  } catch {
    return url;
  }
}

/** Return a smaller Google photo URL when the host supports size parameters. */
export function sizedPhoto(url: string, width: number, height: number): string {
  if (!url) return url;
  if (url.includes("lh3.googleusercontent.com") || url.includes("lh4.googleusercontent.com") || url.includes("lh5.googleusercontent.com") || url.includes("lh6.googleusercontent.com")) {
    return replaceLhSize(url, width, height);
  }
  if (url.includes("streetviewpixels-pa.googleapis.com") || url.includes("maps.googleapis.com")) {
    return replaceQuerySize(url, width, height);
  }
  return url;
}

export function photoSrcSet(url: string, width: number, height: number, density = 2): string {
  const one = sizedPhoto(url, width, height);
  const two = sizedPhoto(url, width * density, height * density);
  if (one === url && two === url) return "";
  return `${one} ${width}w, ${two} ${width * density}w`;
}

export function carouselPhoto(url: string): SizedPhoto {
  const width = 272;
  const height = 128;
  return {
    src: sizedPhoto(url, width * 2, height * 2),
    srcSet: photoSrcSet(url, width, height),
    sizes: "272px",
    width,
    height,
  };
}

export function thumbPhoto(url: string, size = 84): SizedPhoto {
  return {
    src: sizedPhoto(url, size * 2, size * 2),
    srcSet: photoSrcSet(url, size, size),
    sizes: `${size}px`,
    width: size,
    height: size,
  };
}
