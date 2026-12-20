"use client";

import { useState } from "react";
import { Check, Copy, Download, Terminal } from "lucide-react";
import { RELEASES_URL } from "../lib/release";

const brewCommand = 'HOMEBREW_NO_AUTO_UPDATE=1 brew tap rashmiofficial45/raynote && git -C "$(brew --repo rashmiofficial45/raynote)" pull --ff-only && HOMEBREW_NO_AUTO_UPDATE=1 brew install --cask --force rashmiofficial45/raynote/raynote';

export function InstallerChoices() {
  const [copy, setCopy] = useState<"idle" | "copied" | "failed">("idle");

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
        <p>One universal installer for Apple Silicon and Intel Macs.</p>
        <a className="download-button" href="/download">
          <Download aria-hidden="true" size={17} /> Download for Mac
        </a>
        <p className="installer-status">
          Ad hoc signed. Apple hasn’t notarized this build, so macOS may block it.
          {" "}<a className="text-link" href={`${RELEASES_URL}/latest`}>Release notes and checksums</a>
        </p>
      </div>
      <section id="manual-update" className="manual-update" aria-labelledby="manual-title">
        <h3 id="manual-title"><Terminal size={18} aria-hidden="true" /> Update manually with Homebrew</h3>
        <p>Copy the command, quit RayNote, then paste it into Terminal. This refreshes only the RayNote tap and replaces the app in Applications. Your notes stay on your Mac.</p>
        <div className="brew-command">
          <code>{brewCommand.split(" ").map((word, index) =>
            <span key={index}>{index > 0 && " "}<span className="brew-word">{word}</span></span>
          )}</code>
          <button type="button" onClick={copyCommand} aria-label="Copy Homebrew update command">
            {copy === "copied" ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
            {copy === "copied" ? "Copied" : "Copy"}
          </button>
        </div>
        <div role="status">
          {copy === "failed" && <p>Select the command and press ⌘C to copy it.</p>}
          {copy === "copied" && <span className="sr-only">Command copied</span>}
        </div>
        <p>No Homebrew? <a className="text-link" href="/download">Download the latest DMG</a></p>
      </section>
    </div>
  );
}
