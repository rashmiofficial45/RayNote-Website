export const RELEASES_URL = "https://github.com/rashmiofficial45/RayNote/releases";

// The release workflow verifies both Mac architectures before publishing this asset.
export const LATEST_INSTALLER = `${RELEASES_URL}/latest/download/rayNote.dmg`;

export function downloadResponse(request: Request): Response {
  const arch = new URL(request.url).searchParams.get("arch");
  const headers = { "Cache-Control": "no-store" };
  // Preserve existing links. Both processor choices use the same universal DMG.
  if (arch !== null && arch !== "aarch64" && arch !== "x64") {
    return new Response("Choose Apple Silicon (aarch64) or Intel (x64).", { status: 400, headers });
  }

  return new Response(null, {
    status: 302,
    headers: { ...headers, Location: LATEST_INSTALLER },
  });
}
