import { ArrowUpRight, Check, Command, FileText, ListTodo, Palette, Search, StickyNote, Trash2 } from "lucide-react";
import BrandIcon from "./brand-icon";
import s from "./night-overview.module.css";

type Topic = "capture" | "editor" | "organize" | "appearance" | "storage";

const keyLabels: Record<number, string> = { 12: "#", 13: "*", 14: "/" };

function Folder() {
  return (
    <div className={s.folder}>
      <svg viewBox="0 0 180 160" fill="none">
        <defs>
          <linearGradient id="back" x2=".8" y2="1">
            <stop stopColor="#49484a"/><stop offset=".55" stopColor="#151518"/>
          </linearGradient>
          <linearGradient id="face" x2=".92" y2=".38">
            <stop stopColor="#45474a"/><stop offset=".48" stopColor="#1a1b1e"/>
            <stop offset=".8" stopColor="#0c0c0d"/><stop offset="1" stopColor="#18181a"/>
          </linearGradient>
          <linearGradient id="edge" x2=".2" y2="1">
            <stop stopColor="#949496"/><stop offset=".34" stopColor="#262629"/><stop offset="1" stopColor="#121213"/>
          </linearGradient>
        </defs>
        <path d="M9 132V49Q9 41 17 41H58C68 41 69 55 82 55H163Q171 55 171 63V132Z" fill="url(#back)" stroke="url(#edge)"/>
        <path d="M14 71L166 69" stroke="#ff5d48" strokeWidth="3" className={s.ember}/>
        <path d="M5 80Q5 69 15 69H165Q175 69 175 80L171 149Q171 158 162 158H18Q9 158 9 149Z" fill="url(#face)" stroke="url(#edge)"/>
      </svg>
      <StickyNote className={s.stamp}/>
    </div>
  );
}

export default function NightOverview({ onExplore }: { onExplore: (topic: Topic) => void }) {
  function tile(area: string, topic: Topic, title: string, label: string, art: React.ReactNode) {
    return (
      <button type="button" className={s.tile} style={{gridArea: area}} onClick={() => onExplore(topic)}>
        <span aria-hidden="true" className={s.art}>{art}</span>
        <span className={s.copy}><strong>{title}</strong><span>{label}</span></span>
        <ArrowUpRight aria-hidden="true" size={15} className={s.arrow}/>
      </button>
    );
  }

  return (
    <div className={s.board}>
      {tile("local", "storage", "On your Mac", "Your notes stay local. No account needed.", <Folder/>)}
      {tile("new", "capture", "⌘ N", "New note", <span className={s.key}>N</span>)}
      {tile("palette", "capture", "⌘ K", "Commands", <span className={s.keys}>
        {[FileText, Palette, Command, ListTodo, Trash2].map(Icon => <i key={Icon.displayName}><Icon/></i>)}
      </span>)}
      {tile("search", "organize", "⌘ P", "Smart search", <span className={s.search}><Search size={16}/>Find notes…</span>)}
      {tile("save", "storage", "Autosave", "As you type", <span className={s.clock}><i/></span>)}
      <a href="#preview" className={s.center}>
        <BrandIcon size={96}/>
        <strong>RayNote</strong>
        <span>Try demo <ArrowUpRight size={15} aria-hidden="true"/></span>
      </a>
      {tile("float", "capture", "⌘ ⇧ Space", "Float a note over any app", <span className={s.float}><BrandIcon size={64}/></span>)}
      {tile("markdown", "editor", "Markdown", "Format text as you write", <span className={s.keyboard}>
        {Array.from({length: 27}, (_,i) => <i key={i}>{keyLabels[i]}</i>)}
      </span>)}
      {tile("code", "editor", "Code blocks", "Highlight syntax and keep snippets alongside your notes.", <span className={s.terminal}>❯_</span>)}
      {tile("tasks", "editor", "Checklists", "Track tasks", <span className={s.tasks}><Check/><Check/><i/></span>)}
      {tile("colors", "appearance", "6 accents", "Pick a color", <span className={s.colors}>{["#7763fa","#ff5859","#17c484","#15afff","#ffa71c","#ff5898"].map(c=><i key={c} style={{background:c}}/>)}</span>)}
      {tile("fonts", "appearance", "6 fonts", "Set your type", <span className={s.fonts}>Aa</span>)}
      {tile("trash", "storage", "Restore", "Recover notes", <Trash2 className={s.trash}/>)}
    </div>
  );
}
