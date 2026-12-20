import assert from "node:assert/strict";
import test from "node:test";
import { downloadResponse } from "../lib/release.ts";

const link = "https://github.com/rashmiofficial45/RayNote/releases/latest/download/rayNote.dmg";
function download(query) {
  return downloadResponse(new Request(`https://raynote.example/download${query}`));
}

for (const query of ["", "?arch=aarch64", "?arch=x64", "?version=0.1.6&url=https://example.com"]) {
  test(`/download${query} always redirects to the official latest universal DMG`, () => {
    const response = download(query);
    assert.equal(response.status, 302);
    assert.equal(response.headers.get("location"), link);
    assert.equal(response.headers.get("cache-control"), "no-store");
  });
}

test("invalid architectures never redirect", () => {
  for (const value of ["", "X64", "x86_64", "linux", "../x64", "https://example.com"]) {
    const response = download("?arch=" + encodeURIComponent(value));
    assert.equal(response.status, 400);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.equal(response.headers.get("location"), null);
  }
});
