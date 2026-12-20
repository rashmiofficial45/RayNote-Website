const REPOSITORY = "rashmiofficial45/RayNote";
const RELEASE_DOWNLOAD = `https://github.com/${REPOSITORY}/releases/download`;
const STABLE_TAG = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

export const RELEASES_URL = `https://github.com/${REPOSITORY}/releases`;
export const RELEASE_CACHE_SECONDS = 300;
// The two v0.1.6 DMGs have identical SHA-256 digests and contain both slices.
// Never assume that a future architecture-specific release is universal.
export const UNIVERSAL_VERSION = "0.1.6";
const releaseBase = `${RELEASE_DOWNLOAD}/v${UNIVERSAL_VERSION}/rayNote_${UNIVERSAL_VERSION}`;
export const FALLBACK_INSTALLER = `${releaseBase}_aarch64.dmg`;
export const INTEL_FALLBACK_INSTALLER = `${releaseBase}_x64.dmg`;

export type InstallerArchitecture = "aarch64" | "x64";
type ReleaseInstallers = Record<InstallerArchitecture, string | null>;

export type Installer = {
  kind: "release" | "fallback";
  url: string;
};

const NO_INSTALLERS: ReleaseInstallers = { aarch64: null, x64: null };

type ReleaseAsset = {
  name?: string;
  state?: string;
  digest?: string;
  browser_download_url?: string;
};

type Release = {
  tag_name?: string;
  draft?: boolean;
  prerelease?: boolean;
  assets?: ReleaseAsset[];
};

export function isInstallerArchitecture(value: string): value is InstallerArchitecture {
  return value === "aarch64" || value === "x64";
}

export async function getLatestInstallers(fetchRelease = fetch, { universal = false } = {}): Promise<ReleaseInstallers> {
  try {
    const response = await fetchRelease(`https://api.github.com/repos/${REPOSITORY}/releases/latest`, {
      headers: { Accept: "application/vnd.github+json" },
      next: { revalidate: RELEASE_CACHE_SECONDS },
      signal: AbortSignal.timeout(2500),
    });
    if (!response.ok) return NO_INSTALLERS;

    const release = (await response.json()) as Release | null;
    if (release?.draft !== false || release.prerelease !== false ||
        typeof release.tag_name !== "string" || !STABLE_TAG.test(release.tag_name) ||
        !Array.isArray(release.assets)) return NO_INSTALLERS;

    const { assets, tag_name: tag } = release;
    // A stale API cache must not send existing bookmarks to an older build.
    if (tag.slice(1).localeCompare(UNIVERSAL_VERSION, "en", { numeric: true }) < 0) return NO_INSTALLERS;

    function findInstaller(architecture: InstallerArchitecture) {
      const name = `rayNote_${tag.slice(1)}_${architecture}.dmg`;
      const url = `${RELEASE_DOWNLOAD}/${tag}/${name}`;
      return assets.find(asset =>
        asset?.name === name && asset.state === "uploaded" && asset.browser_download_url === url,
      );
    }
    const arm = findInstaller("aarch64");
    const intel = findInstaller("x64");
    if (universal && (!arm?.digest || !/^sha256:[a-f0-9]{64}$/.test(arm.digest) ||
        arm.digest !== intel?.digest)) return NO_INSTALLERS;
    return { aarch64: arm?.browser_download_url ?? null, x64: intel?.browser_download_url ?? null };
  } catch {
    return NO_INSTALLERS;
  }
}

export function selectInstaller(
  architecture: InstallerArchitecture,
  published: ReleaseInstallers,
): Installer {
  const officialUrl = published[architecture];
  if (officialUrl) return { kind: "release", url: officialUrl };
  // A newer Apple Silicon-only release must not hide the last verified Intel build.
  return { kind: "fallback", url: architecture === "x64" ? INTEL_FALLBACK_INSTALLER : FALLBACK_INSTALLER };
}
