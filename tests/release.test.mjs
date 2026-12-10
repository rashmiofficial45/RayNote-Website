import assert from "node:assert/strict";
import test from "node:test";
import {
  FALLBACK_INSTALLER, INTEL_PREVIEW_INSTALLER, getLatestInstallers, isInstallerArchitecture, selectInstaller,
} from "../lib/release.ts";

const downloadRoot = "https://github.com/rashmiofficial45/RayNote/releases/download";
const version = "0.1.3";
const installerName = `rayNote_${version}_aarch64.dmg`;
const installerUrl = `${downloadRoot}/v${version}/${installerName}`;
const installer = { name: installerName, state: "uploaded", browser_download_url: installerUrl };
const intelName = `rayNote_${version}_x64.dmg`;
const intelUrl = `${downloadRoot}/v${version}/${intelName}`;
const intelInstaller = { name: intelName, state: "uploaded", browser_download_url: intelUrl };
const release = { tag_name: `v${version}`, draft: false, prerelease: false, assets: [installer] };
const unavailable = { aarch64: null, x64: null };

test("finds the published installer for each architecture", async () => {
  const fetchRelease = async (url, options) => {
    assert.equal(url, "https://api.github.com/repos/rashmiofficial45/RayNote/releases/latest");
    assert.equal(options.next.revalidate, 300);
    assert.ok(options.signal instanceof AbortSignal);
    return Response.json({ ...release, assets: [installer, intelInstaller] });
  };
  assert.deepEqual(await getLatestInstallers(fetchRelease), { aarch64: installerUrl, x64: intelUrl });
});

test("rejects an incomplete, unstable, or different download target", async () => {
  for (const invalid of [
    { ...release, draft: true },
    { ...release, prerelease: true },
    { ...release, tag_name: "v0.1.3-beta.1" },
    { ...release, assets: [{ ...installer, state: "new" }] },
    { ...release, assets: [{ ...installer, name: intelName }] },
    { ...release, assets: [{ ...installer, browser_download_url: installerUrl.replace("https:", "http:") }] },
    { ...release, assets: [{ ...installer, browser_download_url: installerUrl.replace("github.com", "example.com") }] },
    null,
  ]) {
    assert.deepEqual(await getLatestInstallers(async () => Response.json(invalid)), unavailable);
  }
});

test("disallows unknown architectures and labels an absent Intel installer unavailable", async () => {
  assert.equal(isInstallerArchitecture("aarch64"), true);
  assert.equal(isInstallerArchitecture("x64"), true);
  for (const invalid of ["", "X64", "x86_64", "linux", "../x64"]) {
    assert.equal(isInstallerArchitecture(invalid), false);
  }
  const available = await getLatestInstallers(async () => Response.json(release));
  assert.deepEqual(available, { aarch64: installerUrl, x64: null });
  assert.equal(selectInstaller("x64", available, false), null);
  assert.deepEqual(selectInstaller("aarch64", { aarch64: null, x64: intelUrl }, true), {
    kind: "fallback", url: FALLBACK_INSTALLER,
  });
});

test("keeps a known-good installer available when GitHub is temporarily unavailable", async () => {
  assert.deepEqual(await getLatestInstallers(async () => new Response(null, { status: 429 })), unavailable);
  assert.deepEqual(await getLatestInstallers(async () => { throw new Error("Network unavailable"); }), unavailable);
  assert.equal(FALLBACK_INSTALLER, `${downloadRoot}/v0.1.2/rayNote_0.1.2_aarch64.dmg`);
  assert.deepEqual(selectInstaller("aarch64", unavailable, true), { kind: "fallback", url: FALLBACK_INSTALLER });
  assert.equal(selectInstaller("x64", unavailable, false), null);
});

test("offers the local Intel preview only when present and gives the public release priority", () => {
  assert.deepEqual(selectInstaller("x64", unavailable, true), { kind: "preview", url: INTEL_PREVIEW_INSTALLER });
  const published = { aarch64: installerUrl, x64: intelUrl };
  assert.deepEqual(selectInstaller("x64", published, true), { kind: "release", url: intelUrl });
  assert.deepEqual(selectInstaller("aarch64", published, true), { kind: "release", url: installerUrl });
});
