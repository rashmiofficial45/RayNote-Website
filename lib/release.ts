const REPOSITORY = "rashmiofficial45/RayNote";
const RELEASE_DOWNLOAD = `https://github.com/${REPOSITORY}/releases/download`;
const STABLE_TAG = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

export const RELEASES_URL = `https://github.com/${REPOSITORY}/releases`;
export const RELEASE_CACHE_SECONDS = 300;
export const FALLBACK_INSTALLER = `${RELEASE_DOWNLOAD}/v0.1.2/rayNote_0.1.2_aarch64.dmg`;
export const INTEL_PREVIEW_INSTALLER = "/downloads/rayNote_0.1.2_x64.dmg";

export type InstallerArchitecture = "aarch64" | "x64";
type ReleaseInstallers = Record<InstallerArchitecture, string | null>;

export type Installer = {
  kind: "release" | "fallback" | "preview";
  url: string;
};

const NO_INSTALLERS: ReleaseInstallers = { aarch64: null, x64: null };

type ReleaseAsset = {
  name?: string;
  state?: string;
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

export async function getLatestInstallers(fetchRelease = fetch): Promise<ReleaseInstallers> {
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
    function findInstaller(architecture: InstallerArchitecture) {
      const name = `rayNote_${tag.slice(1)}_${architecture}.dmg`;
      const url = `${RELEASE_DOWNLOAD}/${tag}/${name}`;
      return assets.some(asset =>
        asset?.name === name && asset.state === "uploaded" && asset.browser_download_url === url,
      ) ? url : null;
    }
    return { aarch64: findInstaller("aarch64"), x64: findInstaller("x64") };
  } catch {
    return NO_INSTALLERS;
  }
}

export function selectInstaller(
  architecture: InstallerArchitecture,
  published: ReleaseInstallers,
  hasIntelPreview: boolean,
): Installer | null {
  const officialUrl = published[architecture];
  if (officialUrl) return { kind: "release", url: officialUrl };
  if (architecture === "aarch64") return { kind: "fallback", url: FALLBACK_INSTALLER };
  return hasIntelPreview ? { kind: "preview", url: INTEL_PREVIEW_INSTALLER } : null;
}
