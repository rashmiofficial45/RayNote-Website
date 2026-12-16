import { Cpu, Download, Laptop } from "lucide-react";
import { connection } from "next/server";
import { getInstallerOptions } from "../lib/installer-options";

type IntelStatus = Awaited<ReturnType<typeof getInstallerOptions>>["intel"];

const intelDescriptions = {
  checking: "Checking for an Intel installer…",
  preview: "Ad-hoc signed preview. macOS may block it. Requires manual updates. Tested on Intel macOS 15.",
  release: "Download the latest official installer for Intel Macs.",
  unavailable: "An Intel installer is currently unavailable.",
} satisfies Record<IntelStatus | "checking", string>;

export function InstallerChoices({ intel }: { intel: IntelStatus | "checking" }) {
  const intelAvailable = intel === "release" || intel === "preview";
  return (
    <div className="installer-picker">
      <div className="installer-grid">
        <article className="installer-card">
          <div className="installer-icon"><Cpu aria-hidden="true" size={23} /></div>
          <h3>Apple Silicon</h3>
          <p>For Macs with an Apple M-series chip.</p>
          <a className="download-button" href="/download?arch=aarch64">
            <Download aria-hidden="true" size={17} /> Download for Apple Silicon
          </a>
        </article>
        <article className="installer-card" id="intel-installer">
          <div className="installer-icon"><Laptop aria-hidden="true" size={23} /></div>
          <h3>Intel</h3>
          <p>For Macs with an Intel processor.</p>
          {intelAvailable && (
            <a className="download-button download-secondary" href="/download?arch=x64" download={intel === "preview" ? true : undefined}>
              <Download aria-hidden="true" size={17} />
              {intel === "preview" ? "Download Intel preview" : "Download for Intel"}
            </a>
          )}
          <p className="installer-status">{intelDescriptions[intel]}</p>
        </article>
      </div>
      <details className="chip-help">
        <summary>Which installer should I use?</summary>
        <p>Open the Apple menu and choose <strong>About This Mac</strong>. If it lists a <strong>Chip</strong> from the Apple M series, choose Apple Silicon. If it lists an Intel <strong>Processor</strong>, choose Intel.</p>
      </details>
    </div>
  );
}

export async function InstallerOptions() {
  await connection();
  const { intel } = await getInstallerOptions();
  return <InstallerChoices intel={intel} />;
}
