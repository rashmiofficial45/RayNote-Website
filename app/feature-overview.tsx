import { ArrowUpRight, Check, Command, FileText, Link2, PenLine, Trash2, Undo2 } from "lucide-react";
import styles from "./feature-overview.module.css";

type Topic = "capture" | "editor" | "organize" | "appearance" | "storage";

export default function FeatureOverview({ onExplore }: { onExplore: (topic: Topic) => void }) {
  const cards = [
    {
      topic: "capture", title: "Command Palette", text: "Start a new note, change the theme or export a file from the keyboard.",
      art: <span className={styles.keys}><i><Command size={21}/></i><i>K</i></span>,
    },
    {
      topic: "editor", title: "Rich text", text: "Use slash commands to add a checklist, table or code block as you write.",
      art: <span className={styles.format}><b>Aa</b><PenLine size={19}/><i><Check size={16} strokeWidth={3}/></i></span>,
    },
    {
      topic: "organize", title: "Linked notes", text: "Type [[ to connect your meeting notes to the project they belong to.",
      art: <span className={styles.link}><FileText/><Link2/><FileText/></span>,
    },
    {
      topic: "appearance", title: "Personal touches", text: "Choose your typeface, set an accent color and adjust the glass effect.",
      art: <span className={styles.colors}>{["#806af8","#ff6e79","#ffb948","#4ccb99","#49bafa"].map(color => <i key={color} style={{backgroundColor:color}}/>)}</span>,
    },
    {
      topic: "storage", title: "Trash and restore", text: "Bring back a deleted note or permanently clear it from your Mac.",
      art: <span className={styles.bin}><Trash2 size={32}/><Undo2 size={24}/></span>,
    },
  ] as const;
  return (
    <div className={styles.board}>
      {cards.map(({ topic, title, text, art }) => (
        <button key={topic} type="button" onClick={() => onExplore(topic)}>
          <span className={styles.art} aria-hidden="true">{art}</span>
          <strong>{title}<ArrowUpRight size={17} aria-hidden="true"/></strong>
          <span>{text}</span>
        </button>
      ))}
      <a href="#preview">
        <span className={styles.art} aria-hidden="true"><span className={styles.keys}><i><Check size={24}/></i><i>Aa</i></span></span>
        <strong>Try the demo<ArrowUpRight size={17} aria-hidden="true"/></strong>
        <span>Check off tasks, add a line or change the look of a sample note.</span>
      </a>
    </div>
  );
}
