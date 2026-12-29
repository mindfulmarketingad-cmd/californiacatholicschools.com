import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getSchool, getSchools, hasStreetAddress, isListingIndexable, listingContentFacts } from "../src/lib/data";

describe("listing indexability", () => {
  it("indexes school pages that have substantial sourced content", () => {
    const school = getSchool("st-cecilia-catholic-elementary-school-los-angeles");
    assert.ok(school);
    assert.equal(hasStreetAddress(school), true);
    assert.ok(listingContentFacts(school) >= 2);
    assert.equal(isListingIndexable(school.slug), true);
  });

  it("keeps listings with almost no real data out of the index", () => {
    const thin = getSchools().filter((school) => listingContentFacts(school) < 2);
    assert.ok(thin.length >= 1);
    for (const school of thin) {
      assert.equal(isListingIndexable(school.slug), false);
    }
    assert.equal(isListingIndexable("villa-cabrini-academy-burbank"), false);
  });

  it("treats a city-only address as missing a street", () => {
    const school = getSchool("villa-cabrini-academy-burbank");
    assert.ok(school);
    assert.equal(hasStreetAddress(school), false);
  });
});
