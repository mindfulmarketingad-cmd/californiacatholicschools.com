import assert from "node:assert/strict";
import test from "node:test";
import { AFFILIATE_REL, AMAZON_TAG, amazonSearchUrl } from "../src/lib/affiliate";

test("Amazon search URLs include the associate tag and encoded query", () => {
  const url = amazonSearchUrl("catholic school uniform polo");
  assert.equal(url, `https://www.amazon.com/s?k=catholic%20school%20uniform%20polo&tag=${AMAZON_TAG}`);
  assert.equal(AMAZON_TAG, "mindfulmar026-20");
  assert.equal(AFFILIATE_REL, "sponsored nofollow noopener");
});
