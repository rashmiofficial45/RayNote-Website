import assert from "node:assert/strict";
import test from "node:test";
import {
  FALLBACK_INSTALLER, INTEL_FALLBACK_INSTALLER, getLatestInstallers, isInstallerArchitecture, selectInstaller,
} from "../lib/release.ts";

const downloadRoot = "https://github.com/rashmiofficial45/RayNote/releases/download";
const version = "0.1.6";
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
    { ...release, tag_name: "v0.1.6-beta.1" },
    { ...release, assets: [{ ...installer, state: "new" }] },
    { ...release, assets: [{ ...installer, name: intelName }] },
    { ...release, assets: [{ ...installer, browser_download_url: installerUrl.replace("https:", "http:") }] },
    { ...release, assets: [{ ...installer, browser_download_url: installerUrl.replace("github.com", "example.com") }] },
    null,
  ]) {
    assert.deepEqual(await getLatestInstallers(async () => Response.json(invalid)), unavailable);
  }
});

test("disallows unknown architectures and keeps Intel available for Apple Silicon-only releases", async () => {
  assert.equal(isInstallerArchitecture("aarch64"), true);
  assert.equal(isInstallerArchitecture("x64"), true);
  for (const invalid of ["", "X64", "x86_64", "linux", "../x64"]) {
    assert.equal(isInstallerArchitecture(invalid), false);
  }
  const available = await getLatestInstallers(async () => Response.json(release));
  assert.deepEqual(available, { aarch64: installerUrl, x64: null });
  assert.deepEqual(selectInstaller("x64", available), { kind: "fallback", url: INTEL_FALLBACK_INSTALLER });
  assert.deepEqual(selectInstaller("aarch64", { aarch64: null, x64: intelUrl }), {
    kind: "fallback", url: FALLBACK_INSTALLER,
  });
});

test("keeps a known-good installer available when GitHub is temporarily unavailable", async () => {
  assert.deepEqual(await getLatestInstallers(async () => new Response(null, { status: 429 })), unavailable);
  assert.deepEqual(await getLatestInstallers(async () => { throw new Error("Network unavailable"); }), unavailable);
  assert.equal(INTEL_FALLBACK_INSTALLER, `${downloadRoot}/v0.1.6/rayNote_0.1.6_x64.dmg`);
  assert.equal(FALLBACK_INSTALLER, `${downloadRoot}/v0.1.6/rayNote_0.1.6_aarch64.dmg`);
  assert.deepEqual(selectInstaller("aarch64", unavailable), { kind: "fallback", url: FALLBACK_INSTALLER });
  assert.deepEqual(selectInstaller("x64", unavailable), { kind: "fallback", url: INTEL_FALLBACK_INSTALLER });
});

test("prefers a newer published Intel build over the fallback", async () => {
  const url = downloadRoot + "/v0.1.7/rayNote_0.1.7_x64.dmg";
  const published = await getLatestInstallers(async () => Response.json({
    ...release, tag_name: "v0.1.7",
    assets: [{ ...intelInstaller, name: "rayNote_0.1.7_x64.dmg", browser_download_url: url }],
  }));
  assert.deepEqual(selectInstaller("x64", published), { kind: "release", url });
  assert.deepEqual(selectInstaller("aarch64", { aarch64: installerUrl, x64: url }), { kind: "release", url: installerUrl });
});

test("a stale release cannot downgrade either installer, including across two-digit versions", async () => {
  for (const candidate of ["0.1.3", "0.1.10", "0.2.0", "1.0.0"]) {
    const name = `rayNote_${candidate}_aarch64.dmg`;
    const url = `${downloadRoot}/v${candidate}/${name}`;
    const resolved = await getLatestInstallers(async () => Response.json({
      ...release, tag_name: `v${candidate}`,
      assets: [{ name, state: "uploaded", browser_download_url: url }],
    }));
    assert.equal(resolved.aarch64, candidate === "0.1.3" ? null : url);
  }
});

test("the default route only upgrades to matching universal disk images", async () => {
  const digest = "sha256:" + "a".repeat(64);
  const arm = { ...installer, digest };
  const intel = { ...intelInstaller, digest };
  const lookup = assets => getLatestInstallers(async () => Response.json({ ...release, assets }), { universal: true });
  assert.deepEqual(await lookup([arm, intel]), { aarch64: installerUrl, x64: intelUrl });
  for (const assets of [[arm], [intel], [installer, intelInstaller], [arm, { ...intel, digest: "sha256:" + "b".repeat(64) }]]) {
    assert.deepEqual(await lookup(assets), unavailable);
  }
});
