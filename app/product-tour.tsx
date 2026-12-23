"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown } from "lucide-react";
import BrandIcon from "./brand-icon";
import s from "./product-tour.module.css";

export default function ProductTour() {
  const root = useRef<HTMLElement>(null);
  const manualChoice = useRef(false);
  // The server renders a usable poster. Only offer controls after hydration.
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [scene, setScene] = useState<typeof import("./tour-scene") | null>(null);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let preference: string | null = null;
    try { preference = localStorage.getItem("raynote-tour"); } catch { /* Storage is optional. */ }
    const sync = () => {
      if (manualChoice.current) return;
      const off = preference === "off" || (preference !== "on" && motion.matches);
      setEnabled(!off);
    };
    sync();
    motion.addEventListener("change", sync);
    return () => motion.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const node = root.current!;
    if (!enabled) return;
    let disposed = false;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      import("./tour-scene").then(module => {
        if (!disposed) setScene(module);
      }).catch(() => {
        if (!disposed) setEnabled(false);
      });
    }, { rootMargin: "360px 0px" });
    observer.observe(node);
    return () => {
      disposed = true;
      observer.disconnect();
    };
  }, [enabled]);

  const disableOnFailure = useCallback(() => setEnabled(false), []);

  function toggle() {
    manualChoice.current = true;
    const node = root.current!;
    const top = node.getBoundingClientRect().top;
    if (top < 0) window.scrollBy({ top, behavior: "instant" });
    setEnabled(!enabled);
    try {
      localStorage.setItem("raynote-tour", enabled ? "off" : "on");
    } catch { /* Keep this choice for the current page. */ }
  }

  return (
    <section id="walkthrough" ref={root} data-pending={enabled === null ? "" : undefined} data-motion={enabled ? "" : undefined} className={s.tour} aria-label="RayNote walkthrough">
      <div className={s.stage}>
        <h2 className={s.title} data-title>RayNote in motion.</h2>
        <a className={s.skip} href="#after-tour">
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="2" opacity=".22"/>
            <circle data-progress cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="2" pathLength="100"
              strokeDasharray="100" strokeDashoffset="100" transform="rotate(-90 10 10)"/>
          </svg>
          Skip walkthrough <ArrowDown size={14} />
        </a>
        {enabled !== null && <button type="button" onClick={toggle} className={s.toggle} aria-pressed={enabled} aria-label="Scroll animation">
          <span aria-hidden="true" /> Scroll animation
        </button>}
        {enabled && scene && <scene.Scene onFailure={disableOnFailure} />}
        <div className={s.poster}>
          <img src="/tour/done.webp" alt="RayNote floating checklist with the first task completed" loading="lazy" width="470" height="520" />
        </div>
        <div className={s.finish} data-finish>
          <BrandIcon size={108} />
          <p>Notes at your fingertips.</p>
        </div>
      </div>
    </section>
  );
}
