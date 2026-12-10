import { getInstaller } from "../../lib/installer-options";
import { isInstallerArchitecture, RELEASE_CACHE_SECONDS } from "../../lib/release";

export const revalidate = 0;

export async function GET(request: Request) {
  const arch = new URL(request.url).searchParams.get("arch") ?? "aarch64";
  const noStore = { "Cache-Control": "no-store" };
  if (!isInstallerArchitecture(arch)) {
    return new Response("Choose Apple Silicon (aarch64) or Intel (x64).", { status: 400, headers: noStore });
  }

  const installer = await getInstaller(arch);
  if (!installer) {
    return new Response("The Intel installer is currently unavailable.", { status: 404, headers: noStore });
  }

  return new Response(null, {
    status: 302,
    headers: {
      Location: installer.url,
      "Cache-Control": installer.kind === "release" ? `public, max-age=0, s-maxage=${RELEASE_CACHE_SECONDS}` : "no-store",
    },
  });
}
