import {
  ArrowLeftRight, ArrowUpRight, Bold, Check, CodeXml, Command, Database, FileText, Folder,
  GripVertical, Highlighter, Image as Photo, Italic, Link2, LockKeyhole, Maximize2,
  Moon, Pin, RefreshCw, Search, Settings2, Sun, Trash2,
} from "lucide-react";
import BrandIcon from "./brand-icon";
import s from "./feature-art.module.css";

const visuals = {
  capture: [
    <div className={s.shortcut}><kbd>⇧</kbd><kbd>⌘</kbd><kbd>Space</kbd></div>,
    <div className={s.stack}><i><FileText/></i><i><Command/></i><i><Search/></i></div>,
    <div className={s.windows}><div/><div><BrandIcon size={38}/><Maximize2 size={14}/></div></div>,
  ],
  editor: [
    <div className={s.tools}><Bold/><Italic/><Highlighter/><span>Aa</span></div>,
    <div className={s.stack}><i><Photo/></i><i><CodeXml/></i><i><FileText/></i></div>,
    <div className={s.lines}>{["Opening shot","Sound design","End credits"].map(text =>
      <span key={text}><GripVertical size={15}/>{text}</span>)}</div>,
  ],
  organize: [
    <div className={s.find}><Search size={19}/>Pacific Coast<kbd>⌘ P</kbd></div>,
    <div className={s.stack}><i><FileText/></i><i><Pin/></i><i><FileText/></i></div>,
    <div className={s.find}><Link2 size={19}/>Film locations<ArrowUpRight size={19}/></div>,
  ],
  appearance: [
    <div className={s.tools}><Sun/>{["#7969ec","#fb7888","#ffb450","#38bb91"].map(c =>
      <b key={c} style={{ backgroundColor: c }}>{c === "#7969ec" && <Check size={13}/>}</b>)}<Moon/></div>,
    <div className={s.type}>Aa<span/></div>,
    <div className={s.stack}><i><Command/></i><i><Settings2/></i><i><Moon/></i></div>,
  ],
  storage: [
    <div className={s.local}><Folder size={90} strokeWidth={1} fill="currentColor"/><LockKeyhole size={26}/></div>,
    <div className={s.shortcut}><kbd><Database/></kbd><ArrowLeftRight size={20}/><kbd>.md</kbd></div>,
    <div className={s.stack}><i><Trash2/></i><i><RefreshCw/></i><i><Check/></i></div>,
  ],
};

export default function FeatureArt({ topic, index }: { topic: keyof typeof visuals; index: number }) {
  return <div className={s.art} data-topic={topic} aria-hidden="true">{visuals[topic][index]}</div>;
}
