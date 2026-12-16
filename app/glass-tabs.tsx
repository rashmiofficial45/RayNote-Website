"use client";

import type { CSSProperties, KeyboardEvent } from "react";
import type { LucideIcon } from "lucide-react";
import styles from "./glass-tabs.module.css";

type Tab<Id extends string> = {
  id: Id;
  label: string;
  Icon?: LucideIcon;
};

export default function GlassTabs<Id extends string>({
  id, label, items, selectedId, onSelect,
}: {
  id: string;
  label: string;
  items: readonly Tab<Id>[];
  selectedId: Id;
  onSelect: (value: Id) => void;
}) {
  const selectedIndex = items.findIndex(item => item.id === selectedId);
  const indicatorIndex = Math.max(selectedIndex, 0);
  const grid = items.length === 6 ? "" : undefined;
  const indicatorPosition = {
    "--indicator-x": `${indicatorIndex * 100}%`,
    "--indicator-grid-x": `${indicatorIndex % 3 * 100}%`,
    "--indicator-grid-y": `${Math.floor(indicatorIndex / 3) * 100}%`,
  } as CSSProperties;

  function handleKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number;
    switch (event.key) {
      case "ArrowLeft": nextIndex = (index + items.length - 1) % items.length; break;
      case "ArrowRight": nextIndex = (index + 1) % items.length; break;
      case "Home": nextIndex = 0; break;
      case "End": nextIndex = items.length - 1; break;
      default: return;
    }

    event.preventDefault();
    const next = items[nextIndex];
    document.getElementById(`${id}-tab-${next.id}`)?.focus();
    onSelect(next.id);
  }

  return (
    <div className={styles.viewport} data-grid={grid}>
      <div className={styles.track} role="tablist" aria-label={label}
        onPointerMove={event => {
          if (event.pointerType !== "mouse") return;
          const track = event.currentTarget;
          const x = event.clientX - track.getBoundingClientRect().left;
          track.style.setProperty("--glint", x + "px");
        }}>
        <span className={styles.indicator} aria-hidden="true" style={indicatorPosition} />
        {items.map(({ id: tabId, label: tabLabel, Icon }, index) => (
          <button
            key={tabId}
            className={styles.tab}
            type="button"
            role="tab"
            id={`${id}-tab-${tabId}`}
            aria-selected={selectedIndex === index}
            aria-controls={`${id}-panel-${tabId}`}
            tabIndex={selectedIndex === index ? 0 : -1}
            style={{
              "--tab-column": index + 1,
              "--tab-grid-column": index % 3 + 1,
              "--tab-grid-row": Math.floor(index / 3) + 1,
            } as CSSProperties}
            onClick={() => onSelect(tabId)}
            onKeyDown={event => handleKey(event, index)}
          >
            {Icon && <Icon size={16} strokeWidth={1.9} aria-hidden="true" />}
            {tabLabel}
          </button>
        ))}
      </div>
    </div>
  );
}
