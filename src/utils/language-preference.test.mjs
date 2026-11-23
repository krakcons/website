import assert from "node:assert/strict";
import { test } from "node:test";
import { preferredLanguage } from "./language-preference.ts";

test("matches regional and case-insensitive language tags", () => {
  assert.equal(preferredLanguage("FR-CA,en;q=0.8"), "fr");
  assert.equal(preferredLanguage("en-CA,fr;q=0.8"), "en");
});

test("honors preference weights and preserves header order for ties", () => {
  assert.equal(preferredLanguage("en;q=0.5,fr;q=0.9"), "fr");
  assert.equal(preferredLanguage("en-CA,fr-CA"), "en");
  assert.equal(preferredLanguage("fr-CA,en-CA"), "fr");
});

test("defaults to English when there is no supported preference", () => {
  for (const header of [null, "de,es;q=0.8", "*", "fr;q=0", "fr;q=bogus"]) {
    assert.equal(preferredLanguage(header), "en");
  }
});
