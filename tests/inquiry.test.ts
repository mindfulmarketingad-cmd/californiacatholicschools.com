import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { honeypotFilled, validateInquiry } from "../src/lib/inquiry";

describe("validateInquiry", () => {
  it("accepts a complete partnership inquiry", () => {
    const result = validateInquiry({
      kind: "partnership",
      schoolName: "St. Mary School",
      city: "Los Angeles",
      contactName: "Ada Lopez",
      email: "Admissions@StMary.example",
      phone: "(213) 555-0100",
      interests: ["verified-listing"],
      notes: "Please send the verified listing details.",
    });
    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(result.data.kind, "partnership");
      if (result.data.kind === "partnership") assert.equal(result.data.email, "admissions@stmary.example");
    }
  });

  it("rejects a partnership inquiry without interests or a valid email", () => {
    const result = validateInquiry({
      kind: "partnership",
      schoolName: "St. Mary School",
      city: "Los Angeles",
      contactName: "Ada Lopez",
      email: "not-an-email",
      interests: [],
    });
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.ok(result.errors.email);
      assert.ok(result.errors.interests);
    }
  });

  it("accepts a contact message and rejects a short one", () => {
    const good = validateInquiry({
      kind: "contact",
      name: "Jordan Hale",
      email: "jordan@example.com",
      role: "parent",
      message: "The phone number for this school looks outdated.",
    });
    assert.equal(good.ok, true);

    const bad = validateInquiry({ kind: "contact", name: "Jordan Hale", email: "jordan@example.com", role: "parent", message: "Hi" });
    assert.equal(bad.ok, false);
  });

  it("treats a filled honeypot as spam", () => {
    assert.equal(honeypotFilled("https://spam.example"), true);
    assert.equal(honeypotFilled("  "), false);
  });
});
