import { stat } from "node:fs/promises";
import { join } from "node:path";
import { getLatestInstallers, INTEL_PREVIEW_INSTALLER, selectInstaller, type InstallerArchitecture } from "./release";

async function hasIntelPreview() {
  const file = await stat(join(process.cwd(), "public", INTEL_PREVIEW_INSTALLER)).catch(() => null);
  return file !== null && file.isFile() && file.size > 0;
}

export async function getInstaller(architecture: InstallerArchitecture) {
  const [published, preview] = await Promise.all([
    getLatestInstallers(),
    architecture === "x64" && hasIntelPreview(),
  ]);
  return selectInstaller(architecture, published, preview);
}

export async function getInstallerOptions(): Promise<{ intel: "release" | "preview" | "unavailable" }> {
  const intel = await getInstaller("x64");
  return { intel: intel?.kind === "release" || intel?.kind === "preview" ? intel.kind : "unavailable" };
}
