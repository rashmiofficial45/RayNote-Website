"use client";

import { themeChoice } from "../lib/theme-choice";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import moonIcon from "../public/raynote-icon-dark.png";
import styles from "./appearance.module.css";

const storageKey = "raynote-site-theme";
const choices = [
  { theme: "light", label: "Light mode", Icon: Sun },
  { theme: "dark", label: "Dark mode", Icon: Moon },
] as const;

type Theme = (typeof choices)[number]["theme"];

export default function Appearance() {
  const [selected, setSelected] = useState<Theme>();

  useEffect(() => {
    const system = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => {
      const theme = document.documentElement.dataset.theme;
      setSelected(theme === "light" || theme === "dark" ? theme : system.matches ? "dark" : "light");
    };
    const syncStorage = (event: StorageEvent) => {
      if (event.key !== storageKey && event.key !== null) return;
      if (event.newValue === "light" || event.newValue === "dark") {
        document.documentElement.dataset.theme = event.newValue;
      } else {
        delete document.documentElement.dataset.theme;
      }
      sync();
    };

    sync();
    system.addEventListener("change", sync);
    window.addEventListener("storage", syncStorage);
    return () => {
      system.removeEventListener("change", sync);
      window.removeEventListener("storage", syncStorage);
    };
  }, []);

  useEffect(() => {
    if (!selected) return;
    const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (favicon) {
      // Keep Next's content-hashed light icon URL when switching back.
      favicon.dataset.lightIcon ??= favicon.href;
      favicon.href = selected === "dark" ? moonIcon.src : favicon.dataset.lightIcon;
    }
  }, [selected]);

  function choose(clicked: Theme) {
    const theme = themeChoice(selected, clicked);
    const apply = () => {
      document.documentElement.dataset.theme = theme;
      setSelected(theme);
    };
    if (document.startViewTransition && matchMedia("(prefers-reduced-motion: no-preference)").matches) {
      document.startViewTransition(apply);
    } else {
      apply();
    }
    try {
      window.localStorage.setItem(storageKey, theme);
    } catch {
      // Keep the setting for this visit when storage is unavailable.
    }
  }

  return (
    <div className={styles.control} data-choice={selected} role="group" aria-label="Appearance">
      <span className={styles.lens} aria-hidden="true" />
      {choices.map(({ theme, label, Icon }) => (
        <button key={theme} type="button" title={label} aria-label={label} aria-pressed={selected === theme} onClick={() => choose(theme)}>
          <Icon size={17} strokeWidth={1.85} aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
