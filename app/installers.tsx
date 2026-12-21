"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Check, Copy, Download, Terminal } from "lucide-react";

const brewCommand = 'HOMEBREW_NO_AUTO_UPDATE=1 brew tap rashmiofficial45/raynote && git -C "$(brew --repo rashmiofficial45/raynote)" pull --ff-only && HOMEBREW_NO_AUTO_UPDATE=1 brew install --cask --force rashmiofficial45/raynote/raynote';

export function InstallerChoices() {
  const [copy, setCopy] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (copy !== "copied") return;
    const reset = window.setTimeout(() => setCopy("idle"), 6000);
    return () => window.clearTimeout(reset);
  }, [copy]);

  async function copyCommand() {
    try {
      await navigator.clipboard.writeText(brewCommand);
      setCopy("copied");
    } catch {
      setCopy("failed");
    }
  }

  return (
    <div className="installer-picker">
      <div className="installer-card" id="intel-installer">
        <a className="download-button" href="/download">
          <Download aria-hidden="true" size={18} /> Download for Mac
        </a>
        <p className="installer-status">
          Apple hasn’t notarized RayNote.{" "}
          <a href="https://support.apple.com/en-us/102445">
            First launch help <ArrowUpRight aria-hidden="true" size={14} />
          </a>
        </p>
      </div>
      <section id="manual-update" className="manual-update" aria-labelledby="manual-title">
        <span className="terminal-icon" aria-hidden="true"><Terminal size={22} /></span>
        <div>
          <h3 id="manual-title">Install or update with Homebrew</h3>
          <p id="manual-instructions" role="status">
            {copy === "idle" && "Quit RayNote first. This replaces the app and keeps your notes."}
            {copy === "copied" && "Paste into Terminal with ⌘V, review it, then press Return."}
            {copy === "failed" && "Couldn’t copy. Allow clipboard access and try again, or use Download for Mac above."}
          </p>
        </div>
        <button type="button" className="tour-button" onClick={copyCommand} aria-describedby="manual-instructions">
          {copy === "copied" ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
          {copy === "copied" ? "Copied" : "Copy command"}
        </button>
      </section>
    </div>
  );
}
