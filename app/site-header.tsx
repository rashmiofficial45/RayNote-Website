"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import BrandIcon from "./brand-icon";
import Appearance from "./appearance";
import styles from "./site-header.module.css";

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const menu = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const node = header.current!;
    const observer = new IntersectionObserver(([entry]) => {
      node.toggleAttribute("data-scrolled", !entry.isIntersecting);
    });
    observer.observe(document.getElementById("page-start")!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    function dismiss(event: Event) {
      if (!header.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [open]);

  return (
    <header ref={header} className={styles.header} data-open={open}
      onKeyDown={event => {
        if (open && event.key === "Escape") {
          setOpen(false);
          menu.current?.focus();
        }
      }}>
      <nav className={styles.bar} aria-label="Main navigation" onClick={event => {
        if ((event.target as Element).closest("a")) setOpen(false);
      }}>
        <a className="brand" href="#top" aria-label="RayNote home">
          <BrandIcon size={34} />RayNote
        </a>
        <button type="button" className={styles.menu} aria-controls="site-links" aria-expanded={open}
          aria-label={open ? "Close navigation" : "Open navigation"} ref={menu} onClick={() => setOpen(!open)}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
        <div id="site-links" className={styles.links}>
          <a href="#preview">Try demo</a>
          <a href="#walkthrough">Showcase</a>
          <a href="#features">Features</a>
          <a href="#faq">FAQ</a>
          <a href="#install">Download</a>
        </div>
        <div className={styles.actions}><Appearance /></div>
      </nav>
    </header>
  );
}
