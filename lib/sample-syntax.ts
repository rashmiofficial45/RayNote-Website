import { createLowlight } from "lowlight";
import javascript from "highlight.js/lib/languages/javascript";
import typescript from "highlight.js/lib/languages/typescript";
import python from "highlight.js/lib/languages/python";
import html from "highlight.js/lib/languages/xml";
import css from "highlight.js/lib/languages/css";
import json from "highlight.js/lib/languages/json";
import sql from "highlight.js/lib/languages/sql";
import bash from "highlight.js/lib/languages/bash";
import type { Node } from "prosemirror-model";
import type { EditorState } from "prosemirror-state";
import { Decoration, DecorationSet } from "prosemirror-view";

const highlighter = createLowlight({ javascript, typescript, python, html, css, json, sql, bash });
type Token = { from: number; to: number; classes: string };
const blocks = new WeakMap<Node, Token[]>();
const documents = new WeakMap<Node, DecorationSet>();

// Use the token tree only to compute offsets. Never replace the editable
// DOM with highlighted HTML, which would move the caret and break undo.
function tokens(block: Node) {
  const cached = blocks.get(block);
  if (cached) return cached;
  const result: Token[] = [];
  blocks.set(block, result);
  const { language } = block.attrs;
  if (!highlighter.registered(language) || block.content.size > 20_000) return result;
  const tree = highlighter.highlight(language, block.textContent);
  let offset = 0;
  function visit(node: typeof tree.children[number], classes = "") {
    if (node.type === "text") {
      const from = offset;
      offset += node.value.length;
      if (classes && offset > from) result.push({ from, to: offset, classes });
    } else if (node.type === "element") {
      const names = node.properties.className;
      const current = Array.isArray(names) ? names.join(" ") : classes;
      for (const child of node.children) visit(child, current);
    }
  }
  tree.children.forEach(node => visit(node));
  return result;
}

export function codeDecorations({ doc }: EditorState) {
  const cached = documents.get(doc);
  if (cached) return cached;
  const ranges: Decoration[] = [];
  doc.forEach((node, pos) => {
    if (!node.type.spec.code) return;
    for (const { from, to, classes } of tokens(node)) {
      ranges.push(Decoration.inline(pos + 1 + from, pos + 1 + to, { class: classes }));
    }
  });
  const result = DecorationSet.create(doc, ranges);
  documents.set(doc, result);
  return result;
}
