import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import vm from "node:vm";
import { appleDirectionsUrl, directionsAddress, googleDirectionsUrl } from "../src/lib/directions";

const withCoords = {
  id: "st cecilia catholic elementary school-90037",
  name: "St Cecilia Catholic Elementary School",
  address: "4224 Normandie Ave, Los Angeles, CA 90037",
  street: "4224 Normandie Ave",
  city: "Los Angeles",
  zip: "90037",
  latitude: 34.006828,
  longitude: -118.3000515,
};

const addressOnly = {
  ...withCoords,
  latitude: null,
  longitude: null,
};

type FakeLink = {
  attrs: Record<string, string>;
  getAttribute: (key: string) => string | null;
  setAttribute: (key: string, value: string) => void;
  removeAttribute: (key: string) => void;
  closest: (selector: string) => FakeLink | null;
};

function fakeLink(attrs: Record<string, string>): FakeLink {
  const link: FakeLink = {
    attrs: { ...attrs },
    getAttribute(key) {
      return Object.prototype.hasOwnProperty.call(this.attrs, key) ? this.attrs[key] : null;
    },
    setAttribute(key, value) {
      this.attrs[key] = value;
    },
    removeAttribute(key) {
      delete this.attrs[key];
    },
    closest(selector) {
      return selector === "a[data-directions]" && this.attrs["data-directions"] != null ? this : null;
    },
  };
  return link;
}

function runDirectionsScript(options: {
  userAgent: string;
  platform: string;
  maxTouchPoints: number;
  links: FakeLink[];
}) {
  const listeners: Record<string, Array<(event?: { target: FakeLink }) => void>> = {};
  const context = {
    navigator: {
      userAgent: options.userAgent,
      platform: options.platform,
      maxTouchPoints: options.maxTouchPoints,
    },
    document: {
      readyState: "complete",
      querySelectorAll(selector: string) {
        return selector === "a[data-directions]" ? options.links : [];
      },
      addEventListener(type: string, handler: (event?: { target: FakeLink }) => void) {
        listeners[type] = listeners[type] || [];
        listeners[type].push(handler);
      },
    },
    encodeURIComponent,
  };
  vm.runInNewContext(readFileSync(new URL("../public/directions.js", import.meta.url), "utf8"), context);
  return {
    click(link: FakeLink) {
      for (const handler of listeners.click || []) handler({ target: link });
    },
  };
}

const googleHref = "https://www.google.com/maps/dir/?api=1&destination=34.006828%2C-118.3000515";

describe("directions URLs", () => {
  it("builds a universal Google Maps directions URL from real coordinates", () => {
    assert.equal(googleDirectionsUrl(withCoords), googleHref);
  });

  it("falls back to the real encoded address when coordinates are missing", () => {
    assert.equal(
      googleDirectionsUrl(addressOnly),
      "https://www.google.com/maps/dir/?api=1&destination=4224+Normandie+Ave%2C+Los+Angeles%2C+CA+90037",
    );
    assert.equal(directionsAddress(addressOnly), withCoords.address);
  });

  it("builds an Apple Maps directions URL with coordinates and the school name", () => {
    assert.equal(
      appleDirectionsUrl(withCoords),
      "https://maps.apple.com/?daddr=34.006828%2C-118.3000515&q=St+Cecilia+Catholic+Elementary+School",
    );
  });

  it("builds an Apple Maps directions URL from the real address when coordinates are missing", () => {
    assert.equal(
      appleDirectionsUrl(addressOnly),
      "https://maps.apple.com/?daddr=4224+Normandie+Ave%2C+Los+Angeles%2C+CA+90037&q=St+Cecilia+Catholic+Elementary+School",
    );
  });
});

describe("directions.js device handling", () => {
  const baseAttrs = {
    href: googleHref,
    target: "_blank",
    rel: "noopener",
    "data-directions": "",
    "data-lat": "34.006828",
    "data-lng": "-118.3000515",
    "data-address": withCoords.address,
    "data-name": withCoords.name,
  };

  it("rewrites iPhone links to Apple Maps and opens them in the same tab", () => {
    const link = fakeLink(baseAttrs);
    runDirectionsScript({
      userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)",
      platform: "iPhone",
      maxTouchPoints: 5,
      links: [link],
    });
    assert.equal(link.attrs.href, "https://maps.apple.com/?daddr=34.006828%2C-118.3000515&q=St%20Cecilia%20Catholic%20Elementary%20School");
    assert.equal(link.attrs.target, undefined);
  });

  it("treats iPadOS reporting as Mac with touch as Apple Maps", () => {
    const link = fakeLink(baseAttrs);
    runDirectionsScript({
      userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
      platform: "MacIntel",
      maxTouchPoints: 5,
      links: [link],
    });
    assert.match(link.attrs.href, /^https:\/\/maps\.apple\.com\/\?daddr=/);
    assert.equal(link.attrs.target, undefined);
  });

  it("keeps the Google Maps href on Android and opens it in the same tab", () => {
    const link = fakeLink(baseAttrs);
    runDirectionsScript({
      userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8)",
      platform: "Linux armv8l",
      maxTouchPoints: 5,
      links: [link],
    });
    assert.equal(link.attrs.href, googleHref);
    assert.equal(link.attrs.target, undefined);
  });

  it("keeps Google Maps in a new tab on desktop", () => {
    const link = fakeLink(baseAttrs);
    runDirectionsScript({
      userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
      platform: "MacIntel",
      maxTouchPoints: 0,
      links: [link],
    });
    assert.equal(link.attrs.href, googleHref);
    assert.equal(link.attrs.target, "_blank");
  });

  it("uses the encoded address on iOS when a listing has no coordinates", () => {
    const link = fakeLink({
      ...baseAttrs,
      href: "https://www.google.com/maps/dir/?api=1&destination=4224+Normandie+Ave%2C+Los+Angeles%2C+CA+90037",
      "data-lat": "",
      "data-lng": "",
    });
    runDirectionsScript({
      userAgent: "Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X)",
      platform: "iPad",
      maxTouchPoints: 5,
      links: [link],
    });
    assert.equal(
      link.attrs.href,
      "https://maps.apple.com/?daddr=4224%20Normandie%20Ave%2C%20Los%20Angeles%2C%20CA%2090037&q=St%20Cecilia%20Catholic%20Elementary%20School",
    );
  });
});
