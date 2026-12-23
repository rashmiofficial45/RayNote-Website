import { baseKeymap, chainCommands, exitCode, splitBlockAs, toggleMark } from "prosemirror-commands";
import { closeHistory, history, redo, undo } from "prosemirror-history";
import { keymap } from "prosemirror-keymap";
import { Fragment, Schema, Slice, type Node, type ResolvedPos } from "prosemirror-model";
import { EditorState, Selection, TextSelection, type Command } from "prosemirror-state";

export const languages = {
  plaintext: "Plain text", javascript: "JavaScript", typescript: "TypeScript", python: "Python",
  html: "HTML", css: "CSS", json: "JSON", sql: "SQL", bash: "Shell",
};

const literal = { spellcheck: "false", autocorrect: "off", autocapitalize: "off" };

// One text block per row. The checkbox belongs to the row, never to its
// editable text, so deleting or moving text can't shift a parallel done array.
const schema = new Schema({
  nodes: {
    doc: { content: "(line | codeBlock)+" },
    line: {
      content: "text*",
      whitespace: "pre",
      attrs: {
        kind: { default: "paragraph" },
        checked: { default: false },
        heading: { default: false },
      },
      toDOM({ attrs }) {
        const data = { "data-kind": attrs.kind, "data-heading": attrs.heading };
        if (attrs.kind === "task") {
          return ["div", { ...data, "data-checked": attrs.checked },
            ["input", { type: "checkbox", contenteditable: "false", checked: attrs.checked ? "" : null,
              "aria-label": attrs.checked ? "Mark task incomplete" : "Mark task complete" }],
            ["p", 0]];
        }
        const tag = attrs.kind === "title" ? "h2" : "p";
        return [tag, data, 0];
      },
      parseDOM: [
        { tag: "div[data-kind=task]", contentElement: "p",
          getAttrs: el => el.querySelector("p") ? {
            kind: "task", checked: el.dataset.checked === "true", heading: el.dataset.heading === "true",
          } : false },
        { tag: "p", getAttrs: el => ({ kind: el.dataset.kind === "bullet" ? "bullet" : "paragraph", heading: el.dataset.heading === "true" }) },
        { tag: "li", attrs: { kind: "bullet" } },
        { tag: "h2", attrs: { kind: "title" } },
        { tag: "div" },
      ],
    },
    codeBlock: {
      content: "text*", marks: "", code: true, defining: true,
      attrs: {
        kind: { default: "code" },
        language: { default: "javascript" },
        sourceRows: { default: null },
      },
      toDOM: ({ attrs }) => ["pre", { ...literal, "data-language": attrs.language }, 0],
      parseDOM: [{ tag: "pre", preserveWhitespace: "full", getAttrs(el) {
        const language = el.dataset.language;
        return { language: language && Object.hasOwn(languages, language) ? language : "plaintext" };
      } }],
    },
    text: {},
  },
  marks: {
    bold: { toDOM: () => ["strong", 0], parseDOM: [{ tag: "strong" }, { tag: "b" }] },
    italic: { toDOM: () => ["em", 0], parseDOM: [{ tag: "em" }, { tag: "i" }] },
    highlight: { toDOM: () => ["mark", 0], parseDOM: [{ tag: "mark" }] },
    mono: { code: true, toDOM: () => ["code", literal, 0], parseDOM: [{ tag: "code" }] },
  },
});

export const tasks = [
  { text: "Scout the coast road", done: true },
  { text: "Confirm the sunrise shoot", done: true },
  { text: "Pack the wide-angle lens", done: false },
  { text: "Record the waves at low tide", done: false },
  { text: "Back up the footage", done: false },
];

export type SampleId = "capture" | "checklist" | "code";
type Kind = "title" | "paragraph" | "bullet" | "task";

function line(text: string, kind: Kind = "paragraph", checked = false, highlighted = false) {
  const marks = highlighted ? [schema.marks.highlight.create()] : [];
  return schema.nodes.line.create({ kind, checked }, schema.text(text, marks));
}

export function createSample(id: SampleId, title: string) {
  const body = id === "checklist" ? tasks.map(task => line(task.text, "task", task.done))
    : id === "capture" ? [
      line("Ideas for the Pacific Coast film."),
      line("Open with a long shot of the bay", "bullet"),
      line("Cut to the lighthouse at dawn", "bullet"),
      line("Leave room for the sound of waves", "bullet", false, true),
    ] : [
      line("Save a working snippet for the next session."),
      schema.nodes.codeBlock.create(null, schema.text('const response = await fetch("/api/notes");\nconst notes = await response.json();')),
    ];
  return EditorState.create({
    doc: schema.nodes.doc.create(null, [line(title, "title"), ...body]),
    plugins: [history(), shortcuts, keymap(baseKeymap)],
  });
}

// Pasting into a task should continue the list. A code sample instead keeps
// every newline and space inside the same editable code block.
export function parsePastedText(text: string, context: ResolvedPos) {
  const normalized = text.replace(/\r\n?/g, "\n");
  const { kind } = context.parent.attrs;
  const marks = context.marks();
  if (!normalized) return Slice.empty;
  if (kind === "code") return new Slice(Fragment.from(schema.text(normalized, marks)), 0, 0);
  const attrs = kind === "task" || kind === "bullet" ? { kind } : null;
  const rows = normalized.split("\n").map(value =>
    schema.nodes.line.create(attrs, value ? schema.text(value, marks) : null)
  );
  return new Slice(Fragment.fromArray(rows), 1, 1);
}

export function noteText(doc: Node, includeTasks = false) {
  const rows: string[] = [];
  doc.forEach(row => {
    const prefix = includeTasks && row.attrs.kind === "task" ? `- [${row.attrs.checked ? "x" : " "}] ` : "";
    rows.push(prefix + row.textContent);
  });
  return rows.join("\n");
}

function selectedRows({ doc, selection: { from, to } }: EditorState) {
  const rows: { row: Node; pos: number }[] = [];
  doc.nodesBetween(from, to, (row, pos) => {
    rows.push({ row, pos });
    return false;
  });
  return rows;
}

function toggleRows(key: "heading" | "task"): Command {
  return (state, dispatch) => {
    const rows = selectedRows(state);
    if (rows.some(({ row }) => row.type.spec.code)) return false;
    const enable = !rows.every(({ row }) => key === "heading" ? row.attrs.heading : row.attrs.kind === "task");
    const tr = state.tr;
    for (const { row, pos } of rows) {
      if (key === "heading") {
        tr.setNodeAttribute(pos, "heading", enable);
      } else if (!enable || row.attrs.kind !== "task") {
        tr.setNodeMarkup(pos, undefined, { ...row.attrs, kind: enable ? "task" : "paragraph", checked: false });
      }
    }
    dispatch?.(tr.scrollIntoView());
    return true;
  };
}

const inline = (name: string) => toggleMark(schema.marks[name], null, { removeWhenPresent: false, includeWhitespace: true });

// A block holds real newlines. Preserve selection direction when the two
// ProseMirror positions between paragraphs become a single newline (or back).
const toggleCodeBlock: Command = (state, dispatch) => {
  const rows = selectedRows(state);
  if (!rows.length) return false;
  const first = rows[0], last = rows[rows.length - 1];
  const unwrap = rows.every(({ row }) => row.type.spec.code);
  const text = rows.map(({ row }) => row.textContent).join("\n");
  // Preserve list state when switching back, without copying the note text.
  const sourceRows = rows.flatMap(({ row }) => {
    const count = row.textContent.split("\n").length;
    if (row.type.spec.code) {
      return row.attrs.sourceRows?.length === count ? row.attrs.sourceRows : Array(count).fill(null);
    }
    return [row.attrs, ...Array(count - 1).fill(null)];
  });
  const replacement = unwrap
    ? text.split("\n").map((value, index) => schema.nodes.line.create(
        sourceRows[index], value ? schema.text(value) : null))
    : schema.nodes.codeBlock.create({ sourceRows }, text ? schema.text(text) : null);
  const tr = closeHistory(state.tr).replaceWith(first.pos, last.pos + last.row.nodeSize, replacement);
  function mapped(pos: ResolvedPos) {
    if (!pos.depth) return pos.pos === 0 ? 1 : tr.doc.content.size - 1;
    const offset = pos.pos - first.pos - 1 - (pos.index(0) - state.selection.$from.index(0));
    const breaks = unwrap ? text.slice(0, offset).split("\n").length - 1 : 0;
    return first.pos + 1 + offset + breaks;
  }
  const { $anchor, $head } = state.selection;
  tr.setSelection(TextSelection.create(tr.doc, mapped($anchor), mapped($head)));
  dispatch?.(tr.scrollIntoView());
  return true;
};

export const formats = {
  heading: toggleRows("heading"),
  bold: inline("bold"),
  italic: inline("italic"),
  highlight: inline("highlight"),
  mono: inline("mono"),
  codeBlock: toggleCodeBlock,
  task: toggleRows("task"),
};

export function isActive(state: EditorState, name: keyof typeof formats) {
  if (name === "codeBlock") return selectedRows(state).every(({ row }) => row.type.spec.code);
  if (name === "heading" || name === "task") {
    return selectedRows(state).every(({ row }) => name === "heading" ? row.attrs.heading : row.attrs.kind === "task");
  }
  const { empty, $from, from, to } = state.selection;
  const mark = schema.marks[name];
  if (empty) return !!mark.isInSet(state.storedMarks ?? $from.marks());
  let active = false, missing = false;
  state.doc.nodesBetween(from, to, node => {
    if (!node.isText) return;
    if (mark.isInSet(node.marks)) active = true;
    else missing = true;
  });
  return active && !missing;
}

export function toggleTask(pos: number): Command {
  return (state, dispatch) => {
    const row = state.doc.nodeAt(pos);
    if (row?.attrs.kind !== "task") return false;
    dispatch?.(state.tr.setNodeAttribute(pos, "checked", !row.attrs.checked));
    return true;
  };
}

export function appendLine(value: string, checklist: boolean): Command {
  return (state, dispatch) => {
    if (!value.trim()) return false;
    const tr = state.tr.insert(state.doc.content.size, line(value, checklist ? "task" : "paragraph"));
    dispatch?.(tr.setSelection(Selection.atEnd(tr.doc)).scrollIntoView());
    return true;
  };
}

const leaveList: Command = ({ selection, tr }, dispatch) => {
  const { $from } = selection;
  if (!selection.empty || $from.parentOffset || !["bullet", "task"].includes($from.parent.attrs.kind)) return false;
  dispatch?.(tr.setNodeMarkup($from.before(), undefined, { heading: $from.parent.attrs.heading }).scrollIntoView());
  return true;
};

const softBreak: Command = (state, dispatch) => {
  dispatch?.(state.tr.insertText("\n").scrollIntoView());
  return true;
};

function indentCode(outdent: boolean): Command {
  return ({ selection, tr }, dispatch) => {
    const { $from, $to } = selection;
    if (!$from.sameParent($to) || !$from.parent.type.spec.code) return false;
    if (!outdent && selection.empty) {
      dispatch?.(tr.insertText("  ").scrollIntoView());
      return true;
    }
    const text = $from.parent.textContent;
    const begin = text.slice(0, $from.parentOffset).lastIndexOf("\n") + 1;
    const end = Math.max(begin, $to.parentOffset - 1);
    // Work backwards so edits on later lines don't move earlier offsets.
    const starts = [begin];
    for (let i = begin; i < end; i++) if (text[i] === "\n") starts.push(i + 1);
    for (const start of starts.reverse()) {
      const at = $from.start() + start;
      if (outdent) {
        const count = text[start] === "\t" ? 1 : text.slice(start, start + 2).match(/^ */)![0].length;
        if (count) tr.delete(at, at + count);
      } else {
        tr.insertText("  ", at);
      }
    }
    if (tr.docChanged) dispatch?.(tr.scrollIntoView());
    return true;
  };
}

export const codeTools = { indent: indentCode(false), outdent: indentCode(true), exit: exitCode };

const codeBackspace: Command = (state, dispatch) => {
  const { empty, $from } = state.selection;
  if (!empty || !$from.parent.type.spec.code) return false;
  if (!$from.parentOffset) return toggleCodeBlock(state, dispatch);
  const before = $from.parent.textContent.slice(0, $from.parentOffset);
  if (!/(?:^|\n) {2,}$/.test(before)) return false;
  dispatch?.(state.tr.delete($from.pos - 2, $from.pos).scrollIntoView());
  return true;
};

const leaveInlineCode: Command = (state, dispatch) => {
  const { empty, $from } = state.selection;
  if (!empty || $from.parentOffset !== $from.parent.content.size || !isActive(state, "mono")) return false;
  dispatch?.(state.tr.removeStoredMark(schema.marks.mono));
  return true;
};

// A standalone Markdown fence followed by Enter starts an editable block.
const fenceAliases = new Map([
  ["", "plaintext"], ["js", "javascript"], ["ts", "typescript"],
  ["py", "python"], ["sh", "bash"], ["shell", "bash"],
]);

const startFencedCode: Command = (state, dispatch) => {
  const { $from, empty } = state.selection;
  if (!empty || $from.parent.attrs.kind !== "paragraph" || $from.parentOffset !== $from.parent.content.size) return false;
  const fence = /^```([a-z]*)$/i.exec($from.parent.textContent);
  if (!fence) return false;
  const name = fence[1].toLowerCase();
  const language = fenceAliases.get(name) ?? name;
  if (!Object.hasOwn(languages, language)) return false;
  const block = schema.nodes.codeBlock.create({ language });
  const tr = closeHistory(state.tr).replaceWith($from.before(), $from.after(), block);
  tr.setSelection(TextSelection.create(tr.doc, $from.start()));
  dispatch?.(tr.scrollIntoView());
  return true;
};

const splitRow = splitBlockAs((node, end) => {
  const { kind } = node.attrs;
  if (kind === "task" || kind === "bullet") return { type: node.type, attrs: { ...node.attrs, checked: false } };
  return end ? { type: node.type } : null;
});

export const enter: Command = (state, dispatch) => {
  const { $from, $to } = state.selection;
  if (!$from.depth) {
    dispatch?.(state.tr.deleteSelection().scrollIntoView());
    return true;
  }
  if (startFencedCode(state, dispatch)) return true;
  if (!$from.parent.content.size && leaveList(state, dispatch)) return true;
  // At the beginning of a task the original text and its checkmark stay together.
  if (state.selection.empty && !$from.parentOffset && $from.parent.attrs.kind === "task") {
    const empty = $from.parent.type.create({ ...$from.parent.attrs, checked: false });
    dispatch?.(state.tr.insert($from.before(), empty).scrollIntoView());
    return true;
  }
  if ($from.sameParent($to) && $from.parent.type.spec.code) {
    const current = $from.parent.textContent.slice(0, $from.parentOffset).split("\n").pop()!;
    const indent = current.match(/^[ \t]*/)![0];
    const extra = /[({\[]\s*$/.test(current) || ($from.parent.attrs.language === "python" && /:\s*$/.test(current));
    dispatch?.(state.tr.insertText("\n" + indent + (extra ? "  " : "")).scrollIntoView());
    return true;
  }
  return splitRow(state, dispatch);
};

// Let the view handle normal character deletion, composed text and word
// boundaries. Only intercept list boundaries and code indentation.
export const backspace = chainCommands(codeBackspace, leaveList, baseKeymap.Backspace);

const shortcuts = keymap({
  Enter: enter,
  "Shift-Enter": chainCommands(exitCode, softBreak),
  "Mod-Enter": exitCode,
  "Mod-Alt-c": toggleCodeBlock,
  Tab: codeTools.indent,
  "Shift-Tab": codeTools.outdent,
  ArrowRight: leaveInlineCode,
  Backspace: backspace,
  "Mod-z": undo,
  "Shift-Mod-z": redo,
  "Mod-y": redo,
  "Mod-b": formats.bold,
  "Mod-i": formats.italic,
  "Shift-Mod-h": formats.highlight,
  "Mod-`": formats.mono,
});
