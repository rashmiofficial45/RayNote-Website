import { getLatestInstallers, selectInstaller, isInstallerArchitecture, RELEASE_CACHE_SECONDS } from "../../lib/release";

export const revalidate = 0;

export async function GET(request: Request) {
  const arch = new URL(request.url).searchParams.get("arch");
  const noStore = { "Cache-Control": "no-store" };
  if (arch !== null && !isInstallerArchitecture(arch)) {
    return new Response("Choose Apple Silicon (aarch64) or Intel (x64).", { status: 400, headers: noStore });
  }

  const installer = selectInstaller(arch ?? "aarch64", await getLatestInstallers(fetch, { universal: arch === null }));

  return new Response(null, {
    status: 302,
    headers: {
      Location: installer.url,
      "Cache-Control": installer.kind === "release" ? `public, max-age=0, s-maxage=${RELEASE_CACHE_SECONDS}` : "no-store",
    },
  });
}
