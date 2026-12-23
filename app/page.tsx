import ProductTour from "./product-tour";
import BrandIcon from "./brand-icon";
import {
  ArrowUp, ArrowUpRight, Download, CirclePlay, Plus,
} from "lucide-react";
import NoteDemo from "./note-demo";
import Features from "./features";
import SiteHeader from "./site-header";
import { InstallerChoices } from "./installers";

const installSteps = [
  { title: "Open the download", text: "In Downloads, double-click rayNote.dmg." },
  { title: "Install RayNote", text: "Drag RayNote into the Applications folder." },
  { title: "Start writing", text: "Open RayNote from Applications. Press ⌘⇧Space to bring it up anytime." },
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
    question: "How do I line up a floating note?",
    answer: "Drag the title bar or resize from a corner. White dashed lines guide you to the center or edge of the screen. A compatible trackpad gives you a light tap when the window lines up.",
  },
  {
    question: "Which Macs can run RayNote?",
    answer: "The same download works on Macs with Apple silicon or an Intel processor. RayNote requires macOS 11 Big Sur or later.",
  },
  {
    question: "What if macOS blocks the first launch?",
    answer: "Apple hasn’t notarized RayNote. If macOS says it can’t verify the app, click Done. If you’ve verified the download and trust its source, go to System Settings → Privacy & Security → Security and choose Open Anyway for RayNote. Confirm when prompted. If macOS reports malware or a damaged app, stop and don’t open it.",
    link: { href: "https://support.apple.com/en-us/102445", label: "Apple’s instructions" },
  },
  {
    question: "How do updates work?",
    answer: "RayNote checks for updates when you open the app and every six hours while it’s running. To check now, open Settings → About → Software Updates. Choose Update & Restart to install a new version. You can also use Homebrew or download the latest installer below.",
    link: { href: "#manual-update", label: "Update manually" },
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
              <a className="download-button" href="/download">
                <Download aria-hidden="true" size={18} /> Download for Mac
              </a>
              <a className="tour-button" href="#walkthrough">
                <CirclePlay aria-hidden="true" size={19} /> View showcase
              </a>
            </div>
            <p className="hero-meta">Apple Silicon + Intel <span aria-hidden="true">·</span> <a href="#install">How to install</a> <span aria-hidden="true">·</span> <a href="#manual-update">Homebrew</a></p>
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
              <p>Free for Apple silicon and Intel Macs. No account needed.</p>
            </div>
            <InstallerChoices />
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
        <a className="text-link" href="#top">Back to top <ArrowUp aria-hidden="true" size={16} /></a>
      </footer>
    </div>
  );
}
