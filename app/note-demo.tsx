"use client";

import { themeChoice } from "../lib/theme-choice";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { Bold, Check, ChevronDown, CircleAlert, Code2, Command, Copy, CornerDownLeft, Heading, Highlighter, IndentDecrease, IndentIncrease, Italic, ListChecks, Monitor, Moon, Palette, PenLine, Plus, RotateCcw, SquareCode, Sun, WrapText, X } from "lucide-react";
import { EditorView } from "prosemirror-view";
import { TextSelection, type Command as EditorCommand, type EditorState } from "prosemirror-state";
import { codeBlockView } from "../lib/sample-code-view";
import { appendLine, codeTools, createSample, formats, isActive, noteText, parsePastedText, tasks, toggleTask } from "../lib/sample-editor";
import GlassTabs from "./glass-tabs";
import styles from "./note-demo.module.css";

const examples = [
  { id: "capture", label: "Capture", title: "Ideas for later", Icon: PenLine },
  { id: "checklist", label: "Checklist", title: "Shoot checklist", Icon: ListChecks },
  { id: "code", label: "Code", title: "API notes", Icon: Code2 },
] as const;

type ExampleId = typeof examples[number]["id"];

const tools = [
  { key: "heading", label: "Compact heading", Icon: Heading },
  { key: "bold", label: "Bold", Icon: Bold },
  { key: "italic", label: "Italic", Icon: Italic },
  { key: "highlight", label: "Highlight", Icon: Highlighter },
  { key: "mono", label: "Inline code", Icon: Code2 },
  { key: "codeBlock", label: "Code block", Icon: SquareCode },
  { key: "task", label: "Checklist", Icon: ListChecks },
] as const;

const accents = [
  { name: "Neutral", light: "#565656", dark: "#626262" },
  { name: "Blue", light: "#007da9", dark: "#087fae" },
  { name: "Green", light: "#087957", dark: "#087957" },
  { name: "Rose", light: "#b33d70", dark: "#b33d70" },
  { name: "Amber", light: "#946009", dark: "#946009" },
  { name: "Indigo", light: "#5e56ba", dark: "#5e56ba" },
];

const TOAST_DURATION = 2600;

// A key can arrive before the browser delivers selectionchange, especially
// after jumping to the end of a line. Apply the edit at the visible caret.
function syncSelection(view: EditorView) {
  if (view.composing || !view.hasFocus() || !(view.state.selection instanceof TextSelection)) return;
  const sel = view.dom.ownerDocument.getSelection();
  if (!sel?.anchorNode || !sel.focusNode || !view.dom.contains(sel.anchorNode) || !view.dom.contains(sel.focusNode)) return;
  const anchor = view.posAtDOM(sel.anchorNode, sel.anchorOffset);
  const head = view.posAtDOM(sel.focusNode, sel.focusOffset);
  const { doc, selection } = view.state;
  if (anchor === selection.anchor && head === selection.head) return;
  const next = TextSelection.between(doc.resolve(anchor), doc.resolve(head));
  if (!next.eq(selection)) view.dispatch(view.state.tr.setSelection(next));
}

export default function NoteDemo() {
  const [selected, setSelected] = useState<ExampleId>("checklist");
  const example = examples.find(item => item.id === selected)!;
  const host = useRef<HTMLDivElement>(null);
  const editor = useRef<EditorView | null>(null);
  const sessions = useRef<Partial<Record<ExampleId, EditorState>>>({});
  const [note, setNote] = useState<EditorState | null>(null);
  const [wrapCode, setWrapCode] = useState(true);
  const editingCode = note && isActive(note, "codeBlock");
  const [toolbarOpen, setToolbarOpen] = useState(false);
  const [panel, setPanel] = useState<"appearance" | "add" | "shortcuts" | null>(null);
  const [theme, setTheme] = useState("follow");
  const [accent, setAccent] = useState(accents[5]);
  const [font, setFont] = useState("default");
  const [glass, setGlass] = useState(24);
  const [drafts, setDrafts] = useState<Record<ExampleId, string>>({ capture: "", checklist: "", code: "" });
  const draft = drafts[selected];
  function setDraft(value: string) {
    setDrafts(current => ({ ...current, [selected]: value }));
  }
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

  function togglePanel(next: NonNullable<typeof panel>, trigger: HTMLButtonElement) {
    // WebKit leaves focus outside the preview after a pointer click.
    // Keep Escape scoped to the demo, including when opening via touch.
    trigger.focus({ preventScroll: true });
    setPanel(panel === next ? null : next);
  }

  useEffect(() => {
    if (panel === "add") document.getElementById("demo-draft")?.focus();
    if (panel === "appearance") document.querySelector<HTMLButtonElement>("#demo-appearance button")?.focus();
  }, [panel]);

  function closePanel() {
    const button = { appearance: appearanceButton, add: insertButton, shortcuts: shortcutButton };
    if (panel) button[panel].current?.focus();
    setPanel(null);
  }

  // Keep a separate document, selection and undo stack for each sample.
  // React owns the surrounding window. Only ProseMirror edits the text DOM.
  useLayoutEffect(() => {
    let allowTab = false;
    const view = new EditorView(host.current, {
      state: sessions.current[selected] ?? createSample(selected, example.title),
      attributes: {
        role: "textbox", "aria-multiline": "true", "aria-label": "Edit " + example.title,
        spellcheck: "true",
      },
      nodeViews: { codeBlock: codeBlockView(text => copyText(text, "Code")) },
      dispatchTransaction(tr) {
        const next = view.state.apply(tr);
        view.updateState(next);
        sessions.current[selected] = next;
        setNote(next);
      },
      handleKeyDown(view, event) {
        if (event.metaKey || event.ctrlKey || ["Enter", "Backspace", "Delete", "Tab"].includes(event.key)) {
          syncSelection(view);
        }
        return false;
      },
      handleDOMEvents: {
        // Trust native selectionchange and view.focus(). ProseMirror's extra
        // delayed focus reset can erase the first Shift+Arrow or a new range
        // in WebKit. Returning true here leaves browser focus intact.
        focus: () => true,
        keydown(_view, event) {
          // Escape then Tab lets keyboard users leave a block without modifying it.
          const tabOut = allowTab && event.key === "Tab";
          if (event.key !== "Shift") allowTab = event.key === "Escape";
          if (tabOut) return true;
          // The focused checkbox owns Space and must never edit a stale text selection.
          return event.target instanceof HTMLInputElement && !event.metaKey && !event.ctrlKey;
        },
        keyup(view, event) {
          if (event.key.startsWith("Arrow")) syncSelection(view);
          return false;
        },
        paste(view, event) {
          syncSelection(view);
          const { state } = view;
          if (!state.selection.$from.sameParent(state.selection.$to) || !isActive(state, "mono")) return false;
          const text = event.clipboardData?.getData("text/plain");
          if (!text) return false;
          // Paste the literal snippet, including when inline code was just enabled.
          event.preventDefault();
          const tr = state.tr.insertText(text.replace(/\r\n?/g, "\n"));
          tr.addMark(state.selection.from, tr.selection.to, state.schema.marks.mono.create());
          view.dispatch(tr.setMeta("uiEvent", "paste").scrollIntoView());
          return true;
        },
        mousedown(view, event) {
          // A single click after using the toolbar clears a selection natively.
          // Counting clicks across separate toolbar actions can select a whole line.
          return event.target instanceof HTMLInputElement ||
            (event.detail === 1 && event.button === 0 && !view.state.selection.empty && !view.composing);
        },
        change(view, event) {
          const input = event.target;
          if (!(input instanceof HTMLInputElement) || input.type !== "checkbox") return false;
          const pos = view.posAtDOM(input.parentElement!, 0);
          const block = view.state.doc.resolve(pos);
          if (!block.depth) return false;
          const restoreFocus = input.matches(":focus-visible");
          const changed = toggleTask(block.before())(view.state, view.dispatch);
          // Updating this row replaces its checkbox. Keep keyboard focus on it.
          if (changed && restoreFocus) {
            const row = view.nodeDOM(block.before());
            if (row instanceof HTMLElement) row.querySelector("input")?.focus({ preventScroll: true });
          }
          return changed;
        },
      },
      clipboardTextParser: parsePastedText,
      clipboardTextSerializer: slice => slice.content.textBetween(0, slice.content.size, "\n"),
    });
    editor.current = view;
    setNote(view.state);
    return () => {
      view.destroy();
      editor.current = null;
    };
  }, [selected, example.title]);

  function run(command: EditorCommand) {
    const view = editor.current;
    if (!view) return;
    setPanel(null);
    syncSelection(view);
    command(view.state, view.dispatch, view);
    view.focus();
  }

  const activeText = note ? noteText(note.doc) : [example.title, ...tasks.map(t => t.text)].join("\n");
  const title = note ? note.doc.firstChild?.textContent.split("\n")[0].trim() || "Untitled" : example.title;

  async function copyText(text: string, label: "Sample note" | "Code") {
    try {
      await navigator.clipboard.writeText(text);
      showToast(label + " copied.");
    } catch {
      showToast("Could not copy " + label.toLowerCase() + ".", true);
    }
  }

  function resetNote() {
    setTheme("follow");
    setAccent(accents[5]);
    setFont("default");
    setGlass(24);
    setWrapCode(true);
    setDrafts({ capture: "", checklist: "", code: "" });
    setPanel(null);
    sessions.current = {};
    const fresh = createSample(selected, example.title);
    editor.current?.updateState(fresh);
    if (editor.current) editor.current.dom.scrollTop = 0;
    setNote(fresh);
    showToast("Sample edits reset.");
  }

  function openToolbar() {
    setToolbarOpen(true);
    if (!editor.current?.hasFocus()) requestAnimationFrame(() => appearanceButton.current?.focus());
  }

  function hideToolbar() {
    setToolbarOpen(false);
    setPanel(null);
    if (!editor.current?.hasFocus()) requestAnimationFrame(() => toggleButton.current?.focus());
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
            <span>{title}</span>
            <div className={styles.windowTools} role="group" aria-label="Sample note actions">
              <button type="button" aria-label="Copy sample note" title="Copy sample note" onClick={() => copyText(note ? noteText(note.doc, true) : activeText, "Sample note")}><Copy /></button>
              <button type="button" aria-label="Reset sample edits" title="Reset sample edits" onClick={resetNote}><RotateCcw /></button>
              <button ref={shortcutButton} type="button" aria-label="Show app shortcuts" title="App shortcuts" aria-expanded={panel === "shortcuts"} aria-controls="demo-shortcuts" onClick={event => togglePanel("shortcuts", event.currentTarget)}><Command /></button>
            </div>
          </div>
          <div id="demo-shortcuts" className={styles.shortcutPanel} hidden={panel !== "shortcuts"} inert={panel !== "shortcuts"}>
            <p><strong>In this preview</strong></p>
            <p><kbd>⌘B / ⌘I</kbd> Bold / italic</p>
            <p><kbd>⌘⇧H</kbd> Highlight</p>
            <p><kbd>⌘`</kbd> Inline code</p>
            <p><kbd>⌘⌥C</kbd> Code block</p>
            <p><kbd>Tab / ⇧Tab</kbd> Indent / outdent code</p>
            <p><kbd>⇧Return</kbd> Exit code block</p>
            <p><kbd>⌘Z / ⌘⇧Z</kbd> Undo / redo</p>
            <p><strong>In the Mac app</strong></p>
            <p><kbd>⌘⇧Space</kbd> Show or hide RayNote</p>
            <p><kbd>⌘K</kbd> Open Command Palette</p>
            <p><kbd>⌘P</kbd> Find a note</p>
          </div>

          {examples.map(({ id }) => (
            <div key={id} id={`sample-note-panel-${id}`} role="tabpanel"
              aria-labelledby={`sample-note-tab-${id}`} hidden={id !== selected}>
              {id === selected && (
                <div className={styles.note} data-wrap-code={wrapCode} onFocus={() => setPanel(null)}>
                  {!note && (
                    <div aria-hidden="true">
                      <h2>{example.title}</h2>
                      {tasks.map(task => (
                        <div data-kind="task" data-checked={task.done} key={task.text}>
                          <input type="checkbox" checked={task.done} readOnly tabIndex={-1} />
                          <p>{task.text}</p>
                        </div>
                      ))}
                    </div>
                  )}
                  <div ref={host} />
                </div>
              )}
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
              setDraft("");
              run(appendLine(text, selected === "checklist"));
            }}>
              <label htmlFor="demo-draft">Add a line to this sample</label>
              <div className={styles.insertRow}>
                <input id="demo-draft" value={draft} maxLength={140} onChange={event => setDraft(event.currentTarget.value)} />
                <button type="submit" disabled={!draft.trim()}>Add</button>
              </div>
            </form>
            <div className={styles.toolbarRow} id="demo-formatting" hidden={!toolbarOpen} inert={!toolbarOpen}>
              <div className={styles.toolbar} role="group" aria-label="Sample note formatting">
                {(editingCode ? tools.filter(tool => tool.key === "codeBlock") : tools).map(({ key, label, Icon }) => (
                  <button key={key} type="button" title={label} aria-label={label}
                    aria-pressed={note ? isActive(note, key) : false}
                    onMouseDown={event => event.preventDefault()}
                    onClick={() => run(formats[key])}><Icon /></button>
                ))}
                {editingCode && (
                  <>
                    <button type="button" title="Decrease indent" aria-label="Decrease indent" onMouseDown={event => event.preventDefault()} onClick={() => run(codeTools.outdent)}><IndentDecrease /></button>
                    <button type="button" title="Increase indent" aria-label="Increase indent" onMouseDown={event => event.preventDefault()} onClick={() => run(codeTools.indent)}><IndentIncrease /></button>
                    <button type="button" title="Wrap lines" aria-label="Wrap lines" aria-pressed={wrapCode} onMouseDown={event => event.preventDefault()} onClick={() => setWrapCode(value => !value)}><WrapText /></button>
                    <button type="button" title="Exit code block" aria-label="Exit code block" onMouseDown={event => event.preventDefault()} onClick={() => run(codeTools.exit)}><CornerDownLeft /></button>
                  </>
                )}
                <button ref={insertButton} type="button" title="Insert a line" aria-label="Insert a line" aria-expanded={panel === "add"} aria-controls="demo-add-line" onClick={event => togglePanel("add", event.currentTarget)}><Plus /></button>
                <button ref={appearanceButton} type="button" title="Appearance" aria-label="Appearance" aria-expanded={panel === "appearance"} aria-controls="demo-appearance" onClick={event => togglePanel("appearance", event.currentTarget)}><Palette /></button>
              </div>
              <button className={styles.format} type="button" aria-label="Close formatting" title="Close formatting" onMouseDown={event => event.preventDefault()} onClick={hideToolbar}><X size={17} /></button>
            </div>
            <div className={styles.windowFooter} hidden={toolbarOpen} inert={toolbarOpen}>
              <span className={styles.characterCount}>{activeText.length} characters</span>
              <button ref={toggleButton} type="button" className={styles.format} aria-label="Open formatting" title="Open formatting" onMouseDown={event => event.preventDefault()} aria-expanded={toolbarOpen} aria-controls="demo-formatting" onClick={openToolbar}>Aa</button>
            </div>
          </div>
        </div>
      </div>
      <div className={styles.modes}>
        <GlassTabs id="sample-note" label="Choose a sample note" items={examples} selectedId={selected} onSelect={id => { setSelected(id); setToast(null); }} />
      </div>
    </section>
  );
}
