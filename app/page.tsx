import ProductTour from "./product-tour";
import BrandIcon from "./brand-icon";
import { Suspense } from "react";
import {
  ArrowUpRight, Download, GitFork, CirclePlay, Plus,
} from "lucide-react";
import NoteDemo from "./note-demo";
import Features from "./features";
import SiteHeader from "./site-header";
import { InstallerChoices, InstallerOptions } from "./installers";
import { RELEASES_URL } from "../lib/release";

const installSteps = [
  { title: "Download the disk image", text: "Choose the installer for your Mac’s chip or processor." },
  { title: "Move RayNote to Applications", text: "Open the downloaded DMG and drag RayNote into the Applications folder." },
  { title: "Open RayNote and start writing", text: "Launch RayNote from Applications. Press ⌘⇧Space to call it up whenever you need it." },
];

const commonQuestions = [
  {
    question: "Do I need an account or an internet connection?",
    answer: "No. Your notes save on your Mac as you type. You can write, search and export them offline.",
  },
  {
    question: "How do I bring up RayNote?",
    answer: "Press ⌘⇧Space from any app to show or hide your note. You can change the shortcut in Settings under Commands.",
  },
  {
    question: "Which Macs can run RayNote?",
    answer: "Choose Apple Silicon if About This Mac says Chip and lists an Apple M-series model. Choose Intel if it says Processor and lists Intel. See the system requirements for tested configurations.",
    link: { href: "https://github.com/rashmiofficial45/RayNote#5-macos-system-requirements", label: "System requirements" },
  },
  {
    question: "What if macOS blocks the first launch?",
    answer: "After opening the app from Applications, go to System Settings → Privacy & Security. If you downloaded RayNote from its official release and trust the source, select Open Anyway and confirm.",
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
    <a className="brand" href="#top" aria-label="RayNote home">
      <BrandIcon size={34} />
      <span>RayNote</span>
    </a>
  );
}

export default function Home() {
  return (
    <div id="top">
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <span id="page-start" aria-hidden="true" />
      <SiteHeader />

      <main id="main-content">
        <div className="summit">
          <div className="sky" aria-hidden="true" />
          <section className="shell hero" aria-labelledby="hero-title">
            <BrandIcon size={80} />
            <h1 id="hero-title">Notes that float.</h1>
            <p className="hero-summary">Press <kbd aria-label="Command Shift Space">⌘ ⇧ Space</kbd> to open a note over any app. <br />Write offline and save automatically on your Mac.</p>
            <div className="hero-actions">
              <a className="download-button" href="/download?arch=aarch64">
                <Download aria-hidden="true" size={18} /> Download for Mac
              </a>
              <a className="tour-button" href="#walkthrough">
                <CirclePlay aria-hidden="true" size={19} /> View showcase
              </a>
            </div>
            <p className="hero-meta">Free for Apple Silicon <span aria-hidden="true">·</span> <a href="#intel-installer">Intel Mac?</a></p>
          </section>
          <section className="shell" id="preview" aria-label="Product preview">
            <NoteDemo />
          </section>
        </div>

        <ProductTour />

        <div id="after-tour">
          <Features />
        </div>

        <section className="shell faq section-space" id="faq" aria-labelledby="faq-title">
          <h2 id="faq-title">Questions?</h2>
          <div>
            {commonQuestions.map(({ question, answer, link }) => (
              <details key={question}>
                <summary>{question}<Plus aria-hidden="true" size={19} /></summary>
                <p>{answer}</p>
                {link && <a className="text-link" href={link.href}>{link.label}<ArrowUpRight aria-hidden="true" size={15} /></a>}
              </details>
            ))}
          </div>
        </section>
        <section className="install section-space" id="install" aria-labelledby="install-title">
          <div className="shell install-surface">
            <div className="section-heading">
              <BrandIcon size={74} />
              <h2 id="install-title">Get RayNote for Mac.</h2>
              <p>Free to use. No account required.</p>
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
      </main>

      <footer className="shell site-footer flex flex-wrap items-center justify-between gap-4">
        <Brand />
        <a className="text-link" href={RELEASES_URL}><GitFork aria-hidden="true" size={17} /> GitHub releases <ArrowUpRight aria-hidden="true" size={15} /></a>
      </footer>
    </div>
  );
}
