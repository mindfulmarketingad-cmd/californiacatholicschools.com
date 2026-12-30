import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { carouselPhoto, sizedPhoto, thumbPhoto } from "../src/lib/photo";

const lh = "https://lh3.googleusercontent.com/grass-cs/AL4_8WiZbxSAZ9NMGZlzyX0D_8z8fibap1XCEW1sRAvmiZ8_Hmr6ivRa739IOr85Z5ze98ylethg9xtMDGdydcOrkoKgm1N26FM7W61xUoFAbY_pX6EUxRHa9isK9oFG9_pzeBEISZUxvg=w800-h500-k-no";
const street = "https://streetviewpixels-pa.googleapis.com/v1/thumbnail?panoid=NChWq-xbLhdvWQG9qKv6JA&cb_client=search.gws-prod.grass&w=800&h=500&yaw=231.374&pitch=4.0146613&thumbfov=100";

describe("sizedPhoto", () => {
  it("rewrites Google user content size suffixes", () => {
    assert.equal(
      sizedPhoto(lh, 544, 256),
      lh.replace("=w800-h500-k-no", "=w544-h256-k-no"),
    );
  });

  it("rewrites Street View thumbnail query sizes", () => {
    const out = sizedPhoto(street, 544, 256);
    assert.match(out, /[?&]w=544(?:&|$)/);
    assert.match(out, /[?&]h=256(?:&|$)/);
    assert.match(out, /panoid=NChWq-xbLhdvWQG9qKv6JA/);
  });

  it("leaves unrelated URLs unchanged", () => {
    assert.equal(sizedPhoto("https://example.com/campus.jpg", 100, 100), "https://example.com/campus.jpg");
  });
});

describe("carouselPhoto", () => {
  it("serves a 2x carousel source with a 272px sizes hint", () => {
    const photo = carouselPhoto(lh);
    assert.equal(photo.sizes, "272px");
    assert.equal(photo.width, 272);
    assert.equal(photo.height, 128);
    assert.match(photo.src, /=w544-h256-k-no$/);
    assert.match(photo.srcSet, /272w/);
    assert.match(photo.srcSet, /544w/);
  });
});

describe("thumbPhoto", () => {
  it("serves list thumbnails at twice the CSS size", () => {
    const photo = thumbPhoto(street, 84);
    assert.equal(photo.sizes, "84px");
    assert.match(photo.src, /[?&]w=168(?:&|$)/);
    assert.match(photo.src, /[?&]h=168(?:&|$)/);
  });
});
