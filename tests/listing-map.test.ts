import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { listingAddress, listingMapEmbedSrc, listingMapLabel, listingMapTarget } from "../src/lib/listing-map";

const base = {
  address: "4224 Normandie Ave, Los Angeles, CA 90037",
  street: "4224 Normandie Ave",
  city: "Los Angeles",
  zip: "90037",
};

describe("listingMapTarget", () => {
  it("uses the listing's real coordinates when they exist", () => {
    const target = listingMapTarget({ ...base, latitude: 34.006828, longitude: -118.3000515 });
    assert.deepEqual(target, { kind: "coords", lat: 34.006828, lng: -118.3000515, query: "34.006828,-118.3000515" });
  });

  it("falls back to the real address when coordinates are missing", () => {
    const target = listingMapTarget({ ...base, latitude: null, longitude: null });
    assert.deepEqual(target, { kind: "address", query: base.address });
  });

  it("builds an address from street, city, and ZIP when the full address is blank", () => {
    assert.equal(listingAddress({ address: "  ", street: "100 Main St", city: "Fresno", zip: "93721" }), "100 Main St, Fresno, CA 93721");
  });

  it("skips the map when there are no coordinates and no address", () => {
    assert.equal(listingMapTarget({ address: "", street: "", city: "", zip: "", latitude: null, longitude: null }), null);
  });

  it("does not treat a missing longitude as a usable coordinate pair", () => {
    const target = listingMapTarget({ ...base, latitude: 34.006828, longitude: null });
    assert.equal(target?.kind, "address");
  });
});

describe("listing map labels and embed URLs", () => {
  it("names the map after the school and city", () => {
    assert.equal(listingMapLabel("St Cecilia Catholic Elementary School", "Los Angeles"), "Map of St Cecilia Catholic Elementary School in Los Angeles, CA");
  });

  it("builds a lazy Google Maps embed URL from the query", () => {
    assert.equal(
      listingMapEmbedSrc("34.006828,-118.3000515"),
      "https://www.google.com/maps?q=34.006828%2C-118.3000515&z=15&output=embed",
    );
  });
});
