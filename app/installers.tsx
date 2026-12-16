import { Cpu, Download, Laptop } from "lucide-react";

export function InstallerChoices() {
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
          <a className="download-button download-secondary" href="/download?arch=x64">
            <Download aria-hidden="true" size={17} /> Download for Intel
          </a>
          <p className="installer-status">Update manually. This build is ad hoc signed, so macOS may block the first launch.</p>
        </article>
      </div>
      <details className="chip-help">
        <summary>Which installer should I use?</summary>
        <p>Open the Apple menu and choose <strong>About This Mac</strong>. If it lists a <strong>Chip</strong> from the Apple M series, choose Apple Silicon. If it lists an Intel <strong>Processor</strong>, choose Intel.</p>
      </details>
    </div>
  );
}
