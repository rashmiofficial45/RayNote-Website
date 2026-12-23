import type { Node as ProseMirrorNode } from "prosemirror-model";
import { TextSelection } from "prosemirror-state";
import type { NodeViewConstructor } from "prosemirror-view";
import { languages } from "./sample-editor";

// Keep the controls outside contentDOM so they never enter a selection,
// exported text or the editor's undo history.
export function codeBlockView(copy: (text: string) => void): NodeViewConstructor {
  let loading = false;
  return (node, view, getPos) => {
    if (!loading) {
      loading = true;
      void import("./sample-syntax").then(({ codeDecorations }) => {
        if (!view.isDestroyed) view.setProps({ decorations: codeDecorations });
      }).catch(() => {
        // Editing and copying work even if the optional syntax chunk is offline.
        loading = false;
      });
    }

    const dom = document.createElement("div");
    dom.dataset.kind = "code";
    dom.spellcheck = false;
    dom.setAttribute("autocorrect", "off");
    dom.setAttribute("autocapitalize", "off");
    const bar = document.createElement("div");
    bar.dataset.codeBar = "";
    bar.contentEditable = "false";
    const picker = document.createElement("select");
    picker.setAttribute("aria-label", "Code language");
    for (const [id, name] of Object.entries(languages)) picker.add(new Option(name, id));
    picker.value = node.attrs.language;
    picker.onchange = () => {
      const pos = getPos();
      if (pos === undefined) return;
      const tr = view.state.tr.setNodeAttribute(pos, "language", picker.value);
      const { $from, $to } = tr.selection;
      if (!$from.sameParent($to) || !$from.depth || $from.before() !== pos) {
        tr.setSelection(TextSelection.create(tr.doc, pos + 1));
      }
      view.dispatch(tr);
      view.focus();
    };

    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", "Copy code");
    button.textContent = "Copy";
    button.onmousedown = event => event.preventDefault();
    button.onclick = () => copy(node.textContent);
    bar.append(picker, button);
    const contentDOM = document.createElement("pre");
    dom.append(bar, contentDOM);
    return {
      dom, contentDOM,
      update(next: ProseMirrorNode) {
        if (next.type !== node.type) return false;
        node = next;
        if (picker.value !== next.attrs.language) picker.value = next.attrs.language;
        return true;
      },
      stopEvent: event => event.target instanceof Node && bar.contains(event.target),
      ignoreMutation: mutation => bar.contains(mutation.target),
    };
  };
}
