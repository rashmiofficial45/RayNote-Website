import Image from "next/image";
import { Suspense } from "react";
import {
  ArrowDown, ArrowUpRight, ChevronDown, Command, Download, GitFork, LockKeyhole, Zap,
} from "lucide-react";
import NoteDemo from "./note-demo";
import Features from "./features";
import SiteHeader from "./site-header";
import { InstallerChoices, InstallerOptions } from "./installers";
import { RELEASES_URL } from "../lib/release";

const installSteps = [
  { title: "Download the disk image", text: "Choose the installer for your Mac’s chip or processor." },
  { title: "Move rayNote to Applications", text: "Open the downloaded DMG and drag rayNote into the Applications folder." },
  { title: "Open rayNote and start writing", text: "Launch rayNote from Applications. Press ⌘⇧Space to call it up whenever you need it." },
];

const commonQuestions = [
  {
    question: "Which Macs can run rayNote?",
    answer: "Choose Apple Silicon if About This Mac says Chip and lists an Apple M-series model. Choose Intel if it says Processor and lists Intel. See the system requirements for tested configurations.",
    link: { href: "https://github.com/rashmiofficial45/RayNote#5-macos-system-requirements", label: "System requirements" },
  },
  {
    question: "What if macOS blocks the first launch?",
    answer: "After opening the app from Applications, go to System Settings → Privacy & Security. If you downloaded rayNote from its official release and trust the source, select Open Anyway and confirm.",
    link: { href: "https://support.apple.com/en-us/102445", label: "Apple’s instructions" },
  },
  {
    question: "How do updates work?",
    answer: "In an official release, open Settings → About → Software Updates to check for updates and read the release notes. Use the installer on this page to update an Intel preview build.",
    link: { href: RELEASES_URL, label: "Browse releases" },
  },
];

function Brand() {
  return (
    <a className="brand inline-flex items-center gap-2.5" href="#top" aria-label="rayNote home">
      <Image src="/raynote-icon.webp" width={34} height={34} alt="" unoptimized loading="eager" />
      <span>rayNote</span>
    </a>
  );
}

export default function Home() {
  return (
    <div id="top">
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <SiteHeader />

      <main id="main-content">
        <section className="shell hero" aria-labelledby="hero-title">
          <div className="hero-icon" aria-hidden="true">
            <Image src="/raynote-icon.webp" width={78} height={78} alt="" unoptimized loading="eager" />
          </div>
          <h1 id="hero-title">Notes, <span className="hero-highlight">one shortcut</span> away.</h1>
          <p className="hero-summary">A floating notebook for your Mac. Capture an idea without leaving your app, turn it into a checklist or draft, and find it again with fast search.</p>
          <div className="hero-actions flex flex-wrap items-center justify-center">
            <a className="download-button inline-flex items-center justify-center gap-3" href="/download?arch=aarch64">
              <Download aria-hidden="true" size={19} strokeWidth={2.3} /> Download for Apple Silicon
            </a>
            <a className="text-link" href="#intel-installer">Intel Mac? <ArrowDown aria-hidden="true" size={15} /></a>
          </div>
          <p className="hero-meta">Free for macOS<span className="hero-account-note"> · No account needed</span></p>
        </section>

        <section className="shell showcase" id="preview" aria-label="Product preview">
          <NoteDemo />
        </section>

        <section className="shell" aria-label="rayNote at a glance">
          <ul className="benefit-strip grid sm:grid-cols-3">
            <li><Command aria-hidden="true" size={19} /><span><kbd>⌘⇧Space</kbd> from any app</span></li>
            <li><Zap aria-hidden="true" size={19} /><span>Autosaves as you type</span></li>
            <li><LockKeyhole aria-hidden="true" size={19} /><span>Notes stay on your Mac</span></li>
          </ul>
        </section>

        <Features />

        <section className="shell install section-space" id="install" aria-labelledby="install-title">
          <div className="install-surface">
            <div className="section-heading">
              <h2 id="install-title">Get rayNote on your Mac.</h2>
              <p>Choose a free installer for your Mac.</p>
            </div>
            <Suspense fallback={<InstallerChoices intel="checking" />}>
              <InstallerOptions />
            </Suspense>
            <ol className="install-steps">
              {installSteps.map(({ title, text }, index) => (
                <li key={title}>
                  <span className="step-number" aria-hidden="true">{index + 1}</span>
                  <div><h3>{title}</h3><p>{text}</p></div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="shell faq section-space" id="faq" aria-labelledby="faq-title">
          <h2 id="faq-title">Good to know.</h2>
          <div>
            {commonQuestions.map(({ question, answer, link }) => (
              <details key={question}>
                <summary>{question}<ChevronDown aria-hidden="true" size={19} /></summary>
                <p>{answer}</p>
                <a className="text-link" href={link.href}>{link.label}<ArrowUpRight aria-hidden="true" size={15} /></a>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="shell site-footer flex flex-wrap items-center justify-between gap-4">
        <Brand />
        <a className="text-link" href={RELEASES_URL}><GitFork aria-hidden="true" size={17} /> GitHub releases <ArrowUpRight aria-hidden="true" size={15} /></a>
      </footer>
    </div>
  );
}
