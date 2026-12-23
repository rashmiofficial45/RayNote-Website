"use client";

import { useState } from "react";
import { Archive, Command, FolderSearch, LayoutGrid, Palette, PenLine } from "lucide-react";
import FeatureArt from "./feature-art";
import FeatureOverview from "./feature-overview";
import GlassTabs from "./glass-tabs";
import styles from "./features.module.css";

const overview = { id: "overview", label: "Overview", Icon: LayoutGrid } as const;

const categories = [
  {
    id: "capture",
    label: "Capture",
    Icon: Command,
    groups: [
      {
        title: "Summon the window",
        entries: [
          ["Global shortcuts", "Press ⌘⇧Space or ⌘⇧N to open or hide RayNote while working in another app."],
          ["Always on top", "Keep your note in view above your other windows."],
          ["Menu bar access", "Open your notes, start a new note, or reach Settings from the menu bar."],
        ],
      },
      {
        title: "Work from the keyboard",
        entries: [
          ["New note", "Start writing with ⌘N."],
          ["Command Palette", "Press ⌘K to find actions for notes, editing, appearance, and storage. Add aliases for your favorites."],
          ["Shortcut reference", "Open the in-app shortcut sheet with ⌘/."],
        ],
      },
      {
        title: "Control the window",
        entries: [
          ["Window alignment", "Drag or resize a window toward the edge or center of your screen. White dashed guides show where it will line up."],
          ["Trackpad feedback", "On a compatible trackpad, feel a single tap when a window lines up. You’ll also feel taps when you check off a task, pin a note, or align an image."],
          ["Floating or fullscreen", "Press ⌃F to fill the screen. Press it again to return to your floating note."],
          ["Hide or leave open", "Hide with ⌘W, or set Escape to leave the window open and release focus."],
          ["Document navigation", "Jump through a long note with the document overview and focus on a single block in fullscreen."],
        ],
      },
    ],
  },
  {
    id: "editor",
    label: "Editor",
    Icon: PenLine,
    groups: [
      {
        title: "Format your text",
        entries: [
          ["Rich text", "Use headings, bold, italics, underline, strikethrough, quotes, dividers, and inline code."],
          ["Colors and highlights", "Pick from eight colors and six styles, including underline, stripes, and crosshatch."],
          ["Lists and tasks", "Apply an H1, H2, or H3 heading, then choose bullets, numbering, or a checklist to keep the heading size. Press ⌘Return to check off a task."],
          ["Slash commands", "Type / to insert common blocks without leaving the keyboard."],
        ],
      },
      {
        title: "Add visuals and code",
        entries: [
          ["Resizable tables", "Organize information in columns you can adjust."],
          ["Images", "Add images from a file, drop, or paste. Resize, align, or crop them in the note."],
          ["YouTube embeds", "Paste a YouTube link to show the video inside a note."],
          ["Code blocks", "Pick a language to highlight syntax."],
          ["Mermaid diagrams", "Render Markdown diagrams and edit, copy, or delete their source from the diagram controls."],
        ],
      },
      {
        title: "Edit and rearrange",
        entries: [
          ["Block controls", "Drag a block in fullscreen to move it. A subtle tap on a supported trackpad confirms the move."],
          ["Editing shortcuts", "Select, cut, copy, paste, undo, and redo with familiar Mac shortcuts."],
          ["Find and replace", "Press ⌘F to jump between matches and replace text inside the open note."],
          ["Note footer", "See the character count as you type."],
        ],
      },
    ],
  },
  {
    id: "organize",
    label: "Organize",
    Icon: FolderSearch,
    groups: [
      {
        title: "Find and switch notes",
        entries: [
          ["Full-text search", "Search titles and note contents with ⌘P."],
          ["Recent notes", "Return to a recent note, or move through the note list with the keyboard."],
          ["Navigation history", "Go back and forward between notes you opened."],
        ],
      },
      {
        title: "Keep related notes together",
        entries: [
          ["Pin important notes", "Keep frequently used notes at the top of the list."],
          ["Duplicate a note", "Make a copy before editing or reuse a note as a starting point."],
          ["Internal links", "Type [[ to find another note and insert a link to it."],
          ["Read-only mode", "Browse a note without editing it accidentally."],
        ],
      },
      {
        title: "Open and share links",
        entries: [
          ["Note deep links", "Copy a link that opens a specific note in RayNote on your Mac."],
          ["Command-click links", "Open a linked note or launch a website in your preferred browser."],
          ["Link controls", "Open, copy, edit, or remove a link from its popover."],
        ],
      },
    ],
  },
  {
    id: "appearance",
    label: "Appearance",
    Icon: Palette,
    groups: [
      {
        title: "Choose the look",
        entries: [
          ["Light, dark, or system", "Choose a mode or follow your Mac’s appearance."],
          ["Accent and typography", "Pick from six accent colors and six editor typefaces."],
          ["Liquid Glass", "Set the floating note window’s transparency from solid to clear."],
        ],
      },
      {
        title: "Adjust readability",
        entries: [
          ["Text opacity", "Set how strongly note text stands out over the glass."],
          ["Separate zoom levels", "Set different zoom levels for windowed and fullscreen notes."],
          ["Smooth caret", "Choose whether the text cursor animates between positions."],
        ],
      },
      {
        title: "Make it yours",
        entries: [
          ["Custom shortcuts", "Remap or disable commands from Settings."],
          ["Preferred browser", "Use the system default or pick an installed browser to open web links."],
          ["Menu bar preference", "Choose whether the RayNote menu bar icon is visible."],
        ],
      },
    ],
  },
  {
    id: "storage",
    label: "Storage",
    Icon: Archive,
    groups: [
      {
        title: "Keep your work local",
        entries: [
          ["No account needed", "Open RayNote and write offline. Your notes are stored locally on your Mac."],
          ["Autosave and recovery", "Edits save as you type, with recovery for unsaved changes."],
          ["Storage in Finder", "See how much space notes use and open their data folder."],
        ],
      },
      {
        title: "Bring notes in and out",
        entries: [
          ["Markdown import", "Open a Markdown file as a note or preview it without importing."],
          ["Markdown export", "Export the open note or all your notes as Markdown files."],
          ["Copy in two formats", "Copy a note as Markdown or plain text."],
        ],
      },
      {
        title: "Manage notes and updates",
        entries: [
          ["Upgrade backups", "RayNote verifies a local backup of your notes before installing an in-app update."],
          ["Trash and restore", "Recover or permanently delete trashed notes individually or in bulk."],
          ["Software Updates", "RayNote checks for new versions automatically. Review the changes and choose Update & Restart when you’re ready."],
        ],
      },
    ],
  },
] as const;

const items = [overview, ...categories];
type Category = (typeof items)[number]["id"];
const id = "feature-catalog";

export default function FeatureCatalog() {
  const [selectedId, setSelectedId] = useState<Category>("overview");

  function selectCategory(category: Category) {
    setSelectedId(category);
    // A pinned switcher can be well below the start of the new panel.
    const catalog = document.getElementById("inside-raynote");
    if (catalog && catalog.getBoundingClientRect().top < 0) {
      catalog.scrollIntoView({ block: "start" });
    }
  }

  function panelAttributes(panelId: Category) {
    return {
      id: `${id}-panel-${panelId}`,
      "aria-labelledby": `${id}-tab-${panelId}`,
      role: "tabpanel",
      tabIndex: 0,
      hidden: selectedId !== panelId,
      className: styles.tabPanel,
    };
  }

  return (
    <>
      <GlassTabs id={id} label="Feature categories" items={items} selectedId={selectedId} onSelect={selectCategory} />
      <div {...panelAttributes("overview")}>
        <FeatureOverview onExplore={topic => {
          selectCategory(topic);
          const tab = document.getElementById(`${id}-tab-${topic}`);
          tab?.focus({ preventScroll: true });
        }} />
      </div>
      {categories.map(category => (
        <div key={category.id} {...panelAttributes(category.id)}>
          <div className={styles.catalogGrid}>
            {category.groups.map((group, index) => (
              <article key={group.title} className={styles.catalogCard}>
                <FeatureArt topic={category.id} index={index} />
                <h3>{group.title}</h3>
                {group.entries.map(([name, description]) => (
                  <details key={name}>
                    <summary>{name}</summary>
                    <p>{description}</p>
                  </details>
                ))}
              </article>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}
