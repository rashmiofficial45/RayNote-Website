import Image from "next/image";
import { Download } from "lucide-react";
import Appearance from "./appearance";
import styles from "./site-header.module.css";

export default function SiteHeader() {
  return (
    <header className={styles.header}>
      <nav className={styles.bar} aria-label="Main navigation">
        <a className={styles.brand} href="#top" aria-label="rayNote home">
          <Image src="/raynote-icon.webp" width={34} height={34} alt="" unoptimized loading="eager" />
          rayNote
        </a>

        <div className={styles.links}>
          <a href="#features">Features</a>
          <a href="#preview">How it works</a>
          <a href="#faq">FAQs</a>
        </div>

        <div className={styles.actions}>
          <Appearance />
          <span className={styles.accountNote}>No account needed</span>
          <a className={styles.download} href="#install">
            <Download aria-hidden="true" size={15} strokeWidth={2.1} /> Download
          </a>
        </div>
      </nav>
    </header>
  );
}
