"use client";

import { themeChoice } from "../lib/theme-choice";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Check, ChevronDown, CircleAlert, Code2, Command, Copy, Heading, Highlighter, Italic, ListChecks, Monitor, Moon, Palette, PenLine, Plus, RotateCcw, Sun, X } from "lucide-react";
import GlassTabs from "./glass-tabs";
import styles from "./note-demo.module.css";

const examples = [
  { id: "capture", label: "Capture", title: "Ideas for later", Icon: PenLine },
  { id: "checklist", label: "Checklist", title: "Shoot checklist", Icon: ListChecks },
  { id: "code", label: "Code", title: "API notes", Icon: Code2 },
] as const;

type ExampleId = typeof examples[number]["id"];

const tasks = [
  { text: "Scout the coast road", done: true },
  { text: "Confirm the sunrise shoot", done: true },
  { text: "Pack the wide-angle lens", done: false },
  { text: "Record the waves at low tide", done: false },
  { text: "Back up the footage", done: false },
];

const ideas = [
  "Open with a long shot of the bay",
  "Cut to the lighthouse at dawn",
  "Leave room for the sound of waves",
];

const captureIntro = "Ideas for the Pacific Coast film.";
const codeIntro = "Save a working snippet for the next session.";
const codeLines = [
  'const response = await fetch("/api/notes");',
  "const notes = await response.json();",
];

const noteText = {
  capture: [captureIntro, ...ideas],
  checklist: tasks.map(task => task.text),
  code: [codeIntro, ...codeLines],
};

const accents = [
  { name: "Neutral", light: "#565656", dark: "#626262" },
  { name: "Blue", light: "#007da9", dark: "#087fae" },
  { name: "Green", light: "#087957", dark: "#087957" },
  { name: "Rose", light: "#b33d70", dark: "#b33d70" },
  { name: "Amber", light: "#946009", dark: "#946009" },
  { name: "Indigo", light: "#5e56ba", dark: "#5e56ba" },
];

const TOAST_DURATION = 2600;

export default function NoteDemo() {
  const [selected, setSelected] = useState<ExampleId>("checklist");
  const [checked, setChecked] = useState(() => tasks.map(task => task.done));
  const [toolbarOpen, setToolbarOpen] = useState(false);
  const [panel, setPanel] = useState<"appearance" | "add" | "shortcuts" | null>(null);
  const [theme, setTheme] = useState("follow");
  const [accent, setAccent] = useState(accents[5]);
  const [font, setFont] = useState("default");
  const [glass, setGlass] = useState(24);
  const [formatting, setFormatting] = useState({ heading: false, italic: false, highlight: false, mono: false });
  const [lines, setLines] = useState<Record<ExampleId, string[]>>({ capture: [], checklist: [], code: [] });
  const [draft, setDraft] = useState("");
  const [toast, setToast] = useState<{ id: number; message: string; error: boolean } | null>(null);
  const nextToastId = useRef(0);
  const toggleButton = useRef<HTMLButtonElement>(null);
  const appearanceButton = useRef<HTMLButtonElement>(null);
  const insertButton = useRef<HTMLButtonElement>(null);
  const shortcutButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), TOAST_DURATION);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  function showToast(message: string, error = false) {
    nextToastId.current += 1;
    setToast({ id: nextToastId.current, message, error });
  }

  function togglePanel(next: typeof panel) {
    setPanel(panel === next ? null : next);
  }

  function closePanel() {
    const button = { appearance: appearanceButton, add: insertButton, shortcuts: shortcutButton };
    if (panel) button[panel].current?.focus();
    setPanel(null);
  }

  function toggleFormat(key: keyof typeof formatting) {
    setFormatting(current => ({ ...current, [key]: !current[key] }));
  }

  const example = examples.find(item => item.id === selected) ?? examples[0];
  const activeText = [example.title, ...noteText[selected], ...lines[selected]].join("\n");

  async function copyNote() {
    try {
      await navigator.clipboard.writeText(activeText);
      showToast("Sample note copied.");
    } catch {
      showToast("Could not copy the sample note.", true);
    }
  }

  function resetNote() {
    setChecked(tasks.map(task => task.done));
    setLines({ capture: [], checklist: [], code: [] });
    setFormatting({ heading: false, italic: false, highlight: false, mono: false });
    showToast("Sample edits reset.");
  }

  function openToolbar() {
    setToolbarOpen(true);
    requestAnimationFrame(() => appearanceButton.current?.focus());
  }

  function hideToolbar() {
    setToolbarOpen(false);
    setPanel(null);
    requestAnimationFrame(() => toggleButton.current?.focus());
  }

  return (
    <section className={styles.demo} aria-label="Interactive RayNote preview">
      <div className={styles.stage}>
        <div className={styles.window}
          data-demo-theme={theme}
          data-font={font}
          style={{
            "--note-accent": `light-dark(${accent.light}, ${accent.dark})`,
            "--note-opacity": `${100 - glass * .25}%`,
            "--glass-level": `${glass}%`,
            "--note-blur": `${glass * .26}px`,
          } as CSSProperties}
          onKeyDown={event => {
            if (event.key !== "Escape") return;
            if (panel) closePanel();
            else if (toolbarOpen) hideToolbar();
          }}
        >
          <div className={styles.windowBar}>
            <div className={styles.trafficLights} aria-hidden="true"><i /><i /></div>
            <span>{example.title}</span>
            <div className={styles.windowTools} role="group" aria-label="Sample note actions">
              <button type="button" aria-label="Copy sample note" title="Copy sample note" onClick={copyNote}><Copy /></button>
              <button type="button" aria-label="Reset sample edits" title="Reset sample edits" onClick={resetNote}><RotateCcw /></button>
              <button ref={shortcutButton} type="button" aria-label="Show app shortcuts" title="App shortcuts" aria-expanded={panel === "shortcuts"} aria-controls="demo-shortcuts" onClick={() => togglePanel("shortcuts")}><Command /></button>
            </div>
          </div>
          <div id="demo-shortcuts" className={styles.shortcutPanel} hidden={panel !== "shortcuts"} inert={panel !== "shortcuts"}>
            <p><kbd>⌘⇧Space</kbd> Show or hide RayNote</p>
            <p><kbd>⌘K</kbd> Open Command Palette</p>
            <p><kbd>⌘P</kbd> Find a note</p>
          </div>

          {examples.map(({ id, title }) => (
            <div
              key={id}
              className={styles.note}
              id={`sample-note-panel-${id}`}
              role="tabpanel"
              aria-labelledby={`sample-note-tab-${id}`}
              data-italic={formatting.italic}
              data-highlight={formatting.highlight}
              data-mono={formatting.mono}
              data-compact-title={formatting.heading}
              hidden={id !== selected}
              tabIndex={0}
            >
              <h2>{title}</h2>
              {id === "capture" && (
                <>
                  <p>{captureIntro}</p>
                  <ul className={styles.bullets}>
                    {ideas.map((idea, index) => (
                      <li key={idea}>{index === ideas.length - 1 ? <mark>{idea}</mark> : idea}</li>
                    ))}
                  </ul>
                </>
              )}
              {id === "checklist" && (
                <ul className={styles.tasks}>
                  {tasks.map((task, index) => (
                    <li key={task.text}>
                      <label className={styles.task}>
                        <input
                          className="sr-only"
                          type="checkbox"
                          checked={checked[index]}
                          onChange={event => {
                            const done = event.currentTarget.checked;
                            setChecked(current => current.map((value, position) => position === index ? done : value));
                          }}
                        />
                        <span className={styles.checkbox} aria-hidden="true">
                          <Check size={16} strokeWidth={3} />
                        </span>
                        <span className={styles.taskText}>{task.text}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              )}
              {id === "code" && (
                <>
                  <p>{codeIntro}</p>
                  <pre className={styles.code}><code>{codeLines.map((line, index) => <span key={line}>{index > 0 ? "\n" : ""}{line}</span>)}</code></pre>
                </>
              )}
              {lines[id].length > 0 && <ul className={styles.addedLines}>
                {lines[id].map((line, index) => <li key={index}>{line}</li>)}
              </ul>}
            </div>
          ))}
          <div className={styles.documentTicks} aria-hidden="true" />
          <div className={styles.toastRegion} role="status">
            {toast && (
              <div key={toast.id} className={styles.noteToast} style={{ "--toast-duration": `${TOAST_DURATION}ms` } as CSSProperties}>
                {toast.error ? <CircleAlert size={15} aria-hidden="true" /> : <Check size={15} aria-hidden="true" />}
                <span>{toast.message}</span>
              </div>
            )}
          </div>
          <div className={styles.footerArea}>
            <div id="demo-appearance" className={styles.optionPanel} role="group" aria-label="Note appearance" hidden={panel !== "appearance"} inert={panel !== "appearance"}>
              <div className={styles.appearanceRow}>
                <div className={styles.themePicks} role="group" aria-label="Demo theme">
                  {[{ value: "dark", label: "Dark", Icon: Moon }, { value: "light", label: "Light", Icon: Sun }, { value: "follow", label: "Follow website", Icon: Monitor }].map(({ value, label, Icon }) => (
                    <button key={value} type="button" aria-label={label} title={label} aria-pressed={theme === value} onClick={() => setTheme(value === "light" || value === "dark" ? themeChoice(theme, value) : value)}><Icon size={16} /></button>
                  ))}
                </div>
                <div className={styles.fontPicker}>
                  <span aria-hidden="true">Aa</span>
                  <select aria-label="Demo typeface" value={font} onChange={event => setFont(event.currentTarget.value)}>
                    <option value="default">Default</option><option value="serif">Serif</option><option value="mono">Mono</option><option value="handwritten">Virgil</option>
                  </select>
                  <ChevronDown size={14} aria-hidden="true" />
                </div>
              </div>
              <div className={styles.accentRow}>
                <span>Accent</span>
                <div className={styles.accentPicks} role="group" aria-label="Accent color">
                  {accents.map(color => (
                    <button key={color.name} type="button" aria-label={color.name} title={color.name} aria-pressed={accent === color} style={{ "--swatch": `light-dark(${color.light}, ${color.dark})` } as CSSProperties} onClick={() => setAccent(color)}>
                      {accent === color && <Check size={13} strokeWidth={3} aria-hidden="true" />}
                    </button>
                  ))}
                </div>
              </div>
              <label className={styles.glassLabel} htmlFor="demo-glass">Liquid Glass <output htmlFor="demo-glass">{glass}%</output></label>
              <input id="demo-glass" type="range" min="0" max="100" value={glass} onChange={event => setGlass(event.currentTarget.valueAsNumber)} />
              <div className={styles.glassLabels}><span>Solid</span><span>Clear</span></div>
            </div>
            <form id="demo-add-line" className={styles.optionPanel} hidden={panel !== "add"} inert={panel !== "add"} onSubmit={event => {
              event.preventDefault();
              const text = draft.trim();
              if (!text) return;
              setLines(current => ({ ...current, [selected]: [...current[selected], text] }));
              setDraft("");
              closePanel();
            }}>
              <label htmlFor="demo-draft">Add a line to this sample</label>
              <div className={styles.insertRow}>
                <input id="demo-draft" value={draft} maxLength={140} onChange={event => setDraft(event.currentTarget.value)} />
                <button type="submit" disabled={!draft.trim()}>Add</button>
              </div>
            </form>
            <div className={styles.toolbarRow} id="demo-formatting" hidden={!toolbarOpen} inert={!toolbarOpen}>
              <div className={styles.toolbar} role="group" aria-label="Sample note formatting">
                {([{ key: "heading", label: "Compact heading", Icon: Heading }, { key: "italic", label: "Italic", Icon: Italic }, { key: "highlight", label: "Highlight", Icon: Highlighter }, { key: "mono", label: "Monospace", Icon: Code2 }] as const).map(({ key, label, Icon }) => (
                  <button key={key} type="button" title={label} aria-label={label} aria-pressed={formatting[key]} onClick={() => toggleFormat(key)}><Icon /></button>
                ))}
                <button type="button" title="Checklist sample" aria-label="Show checklist sample" aria-pressed={selected === "checklist"} onClick={() => setSelected("checklist")}><ListChecks /></button>
                <button ref={insertButton} type="button" title="Insert a line" aria-label="Insert a line" aria-expanded={panel === "add"} aria-controls="demo-add-line" onClick={() => togglePanel("add")}><Plus /></button>
                <button ref={appearanceButton} type="button" title="Appearance" aria-label="Appearance" aria-expanded={panel === "appearance"} aria-controls="demo-appearance" onClick={() => togglePanel("appearance")}><Palette /></button>
              </div>
              <button className={styles.format} type="button" aria-label="Close formatting" title="Close formatting" onClick={hideToolbar}><X size={17} /></button>
            </div>
            <div className={styles.windowFooter} hidden={toolbarOpen} inert={toolbarOpen}>
              <span className={styles.characterCount}>{activeText.length} characters</span>
              <button ref={toggleButton} type="button" className={styles.format} aria-label="Open formatting" title="Open formatting" aria-expanded={toolbarOpen} aria-controls="demo-formatting" onClick={openToolbar}>Aa</button>
            </div>
          </div>
        </div>
      </div>
      <div className={styles.modes}>
        <GlassTabs id="sample-note" label="Choose a sample note" items={examples} selectedId={selected} onSelect={id => { setSelected(id); setToast(null); setDraft(""); }} />
      </div>
    </section>
  );
}
