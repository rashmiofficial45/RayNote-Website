import assert from "node:assert/strict";
import { test } from "node:test";
import { redo, undo } from "prosemirror-history";
import { AllSelection, TextSelection } from "prosemirror-state";
import {
  appendLine, backspace, codeTools, createSample, enter, formats, isActive,
  noteText, parsePastedText, toggleTask,
} from "../lib/sample-editor.ts";

const checklist = () => createSample("checklist", "Shoot checklist");
const start = (state, index) => state.doc.resolve(0).posAtIndex(index) + 1;

function select(state, index, from, to = from, endIndex = index) {
  const range = TextSelection.create(state.doc, start(state, index) + from, start(state, endIndex) + to);
  return state.apply(state.tr.setSelection(range));
}

function run(state, command) {
  let next;
  assert.equal(command(state, tr => { next = state.apply(tr); }), true);
  assert.ok(next);
  return next;
}

function paste(state, text) {
  const slice = parsePastedText(text, state.selection.$from);
  return state.apply(state.tr.replaceSelection(slice));
}

test("a partial highlight can be removed without losing bold, italic or code", () => {
  let state = select(checklist(), 3, 9, 19);
  for (const key of ["bold", "italic", "mono", "highlight"]) state = run(state, formats[key]);
  const row = state.doc.child(3);
  assert.equal(row.child(1).text, "wide-angle");
  assert.equal(row.child(0).marks.length, 0);
  assert.equal(row.child(2).marks.length, 0);
  assert.equal(isActive(state, "highlight"), true);
  state = run(state, formats.highlight);
  assert.equal(isActive(state, "highlight"), false);
  assert.deepEqual(state.doc.child(3).child(1).marks.map(mark => mark.type.name), ["bold", "italic", "mono"]);
  assert.equal(state.doc.child(3).attrs.checked, false);
});

test("highlight at a caret only affects typing until turned off", () => {
  let state = run(select(checklist(), 3, 4), formats.highlight);
  state = state.apply(state.tr.insertText(" carefully"));
  state = run(state, formats.highlight);
  state = state.apply(state.tr.insertText(" now"));
  assert.equal(state.doc.child(3).child(1).text, " carefully");
  assert.equal(state.doc.child(3).child(2).marks.length, 0);
});

test("heading and list changes apply to selected rows and preserve the range", () => {
  let state = select(checklist(), 2, 5, 2, 3);
  const { anchor, head } = state.selection;
  for (const command of [formats.heading, formats.task, formats.task]) state = run(state, command);
  assert.equal(state.selection.anchor, anchor);
  assert.equal(state.selection.head, head);
  assert.equal(isActive(state, "heading"), true);
  assert.equal(isActive(state, "task"), true);
  assert.equal(state.doc.child(1).attrs.heading, false);
  assert.equal(state.doc.child(4).attrs.heading, false);
  assert.equal(state.doc.child(1).attrs.checked, true);
});

test("Backspace deletes just the selection, undo and redo restore the correct text", () => {
  let state = run(select(checklist(), 3, 9, 20), backspace);
  assert.equal(state.doc.child(3).textContent, "Pack the lens");
  assert.equal(state.doc.childCount, 6);
  state = run(state, undo);
  assert.equal(state.doc.child(3).textContent, "Pack the wide-angle lens");
  assert.equal(run(state, redo).doc.child(3).textContent, "Pack the lens");
});

test("Backspace at a task boundary removes its checkbox first, then joins the line", () => {
  const state = run(run(select(checklist(), 3, 0), formats.heading), backspace);
  assert.equal(isActive(state, "heading"), true);
  assert.equal(state.doc.child(3).attrs.kind, "paragraph");
  assert.equal(state.doc.childCount, 6);
  const joined = run(state, backspace);
  assert.equal(joined.doc.childCount, 5);
  assert.equal(joined.doc.child(2).textContent, "Confirm the sunrise shootPack the wide-angle lens");
});

test("Enter after a completed task adds an unchecked task and Enter again leaves the list", () => {
  const source = checklist();
  const state = run(select(source, 1, source.doc.child(1).content.size), enter);
  assert.equal(state.doc.child(1).attrs.checked, true);
  assert.equal(state.doc.child(2).attrs.checked, false);
  assert.equal(state.doc.child(2).attrs.kind, "task");
  assert.equal(run(state, enter).doc.child(2).attrs.kind, "paragraph");
});

test("inserting a row above a completed task keeps the checkmark on the text", () => {
  const state = run(select(checklist(), 1, 0), enter);
  assert.equal(state.doc.child(1).textContent, "");
  assert.equal(state.doc.child(1).attrs.checked, false);
  assert.equal(state.doc.child(2).attrs.checked, true);
  assert.equal(state.doc.child(2).textContent, "Scout the coast road");
  assert.equal(state.selection.from, start(state, 2));
});

test("new tasks and checkbox changes are undoable and copied from the current sample", () => {
  const state = run(checklist(), appendLine("Review the cut", true));
  const checked = run(state, toggleTask(start(state, 6) - 1));
  assert.ok(noteText(checked.doc, true).endsWith("- [x] Review the cut"));
  const restored = run(checked, undo);
  assert.ok(restored.doc.eq(state.doc));
  assert.ok(run(restored, redo).doc.eq(checked.doc));
  assert.equal(noteText(checklist().doc).includes("Review the cut"), false);
});

test("pasting lines into a task keeps blank rows and the following tasks", () => {
  const state = paste(select(checklist(), 3, 0, 24), "Check lights\r\n\r\nCheck audio");
  assert.equal(state.doc.childCount, 8);
  assert.equal(state.doc.child(4).attrs.kind, "task");
  assert.equal(state.doc.child(4).textContent, "");
  assert.ok(noteText(state.doc, true).includes("- [ ] Check lights\n- [ ] \n- [ ] Check audio\n- [ ] Record"));
});

test("pasting code and pressing Enter keep indentation and blank lines inside the code block", () => {
  const before = createSample("code", "API notes");
  const state = run(paste(select(before, 2, 0), "if (ready)\n\n  run();"), enter);
  assert.equal(state.doc.childCount, 3);
  assert.equal(state.doc.child(2).attrs.kind, "code");
  assert.ok(state.doc.child(2).textContent.startsWith("if (ready)\n\n  run();\n  const"));
});

test("deleting all content leaves an editable paragraph and can be undone", () => {
  const source = checklist();
  const all = source.apply(source.tr.setSelection(new AllSelection(source.doc)));
  const cleared = run(all, backspace);
  assert.equal(cleared.doc.childCount, 1);
  assert.equal(cleared.doc.child(0).attrs.kind, "paragraph");
  assert.equal(cleared.apply(cleared.tr.insertText("New note")).doc.textContent, "New note");
  assert.ok(run(cleared, undo).doc.eq(source.doc));
});

test("inline code can be typed inside bold tasks, then turned off independently", () => {
  const bold = run(select(checklist(), 3, 4), formats.bold);
  let state = run(bold, formats.mono);
  state = state.apply(state.tr.insertText(" run()"));
  state = run(state, formats.mono);
  state = state.apply(state.tr.insertText(" now"));
  const row = state.doc.child(3);
  assert.equal(row.attrs.kind, "task");
  assert.equal(row.child(1).text, " run()");
  assert.deepEqual(row.child(1).marks.map(mark => mark.type.name), ["bold", "mono"]);
  assert.deepEqual(row.child(2).marks.map(mark => mark.type.name), ["bold"]);
});

test("a backwards selection of checked and unchecked tasks converts to one reversible block", () => {
  const initial = select(checklist(), 3, 8, 6, 1);
  const code = run(initial, formats.codeBlock);
  assert.equal(code.doc.child(1).attrs.kind, "code");
  assert.equal(code.doc.childCount, 4);
  assert.equal(noteText(code.doc), noteText(initial.doc));
  assert.equal(code.selection.anchor > code.selection.head, true);
  const restored = run(code, formats.codeBlock);
  assert.ok(restored.doc.eq(initial.doc));
  assert.ok(restored.selection.eq(initial.selection));
  assert.ok(run(code, undo).doc.eq(initial.doc));
});

test("Backspace at the start of a code block restores the original checked task", () => {
  const before = select(checklist(), 1, 0);
  const code = run(before, formats.codeBlock);
  assert.ok(run(code, backspace).doc.eq(before.doc));
});

test("Tab and Shift-Tab indent only selected code lines, including reversed selections", () => {
  const state = createSample("code", "API notes");
  const size = state.doc.child(2).content.size;
  const selected = select(state, 2, size, 0);
  const indented = run(selected, codeTools.indent);
  assert.ok(indented.doc.child(2).textContent.split("\n").every(line => line.startsWith("  ")));
  const restored = run(indented, codeTools.outdent);
  assert.ok(restored.doc.eq(state.doc));
  assert.ok(restored.selection.eq(selected.selection));
  assert.equal(codeTools.indent(checklist()), false);
});

test("Enter after an opening brace indents and Backspace removes one indent", () => {
  const state = createSample("code", "API notes");
  const selected = select(state, 2, 0, state.doc.child(2).content.size);
  const code = selected.apply(selected.tr.insertText("if (ready) {"));
  const next = run(code, enter);
  assert.equal(next.doc.child(2).textContent, "if (ready) {\n  ");
  assert.equal(run(next, backspace).doc.child(2).textContent, "if (ready) {\n");
  const after = run(next, codeTools.exit);
  assert.equal(after.selection.$from.parent.attrs.kind, "paragraph");
  assert.equal(after.doc.child(2).textContent, next.doc.child(2).textContent);
});

test("a Markdown code fence starts the requested language and undo restores the fence", () => {
  const initial = createSample("capture", "Ideas");
  const selected = select(initial, 1, 0, initial.doc.child(1).content.size);
  const fence = selected.apply(selected.tr.insertText("```py"));
  const code = run(fence, enter);
  assert.equal(code.doc.child(1).attrs.language, "python");
  assert.equal(code.doc.child(1).textContent, "");
  assert.ok(run(code, undo).doc.eq(fence.doc));
  const typed = code.apply(code.tr.insertText("if ready:"));
  assert.equal(run(typed, enter).doc.child(1).textContent, "if ready:\n  ");
});

test("syntax highlighting never changes source text or decorates ordinary paragraphs", async () => {
  const { codeDecorations } = await import("../lib/sample-syntax.ts");
  const sample = createSample("code", "API notes");
  const code = sample.doc.child(2).textContent;
  const decorated = codeDecorations(sample);
  assert.ok(decorated.find().some(span => sample.doc.textBetween(span.from, span.to) === "await"));
  assert.equal(sample.doc.child(2).textContent, code);
  assert.equal(codeDecorations(sample), decorated);
  assert.equal(codeDecorations(checklist()).find().length, 0);
  const plain = sample.apply(sample.tr.setNodeAttribute(start(sample, 2) - 1, "language", "plaintext"));
  assert.equal(codeDecorations(plain).find().length, 0);
});
