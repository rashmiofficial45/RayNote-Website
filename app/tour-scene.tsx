import { useLayoutEffect, useRef } from "react";
import { BatteryFull, Search, Wifi, ChevronLeft, ChevronRight, Share, PanelLeft, ArrowDown } from "lucide-react";
import { mountTour } from "./tour-motion";
import s from "./product-tour.module.css";

function Apple() {
  return <svg viewBox="0 0 100 120" fill="currentColor" aria-hidden="true">
    <path d="M51 26Q50 6 74 1Q74 23 51 26M51 32C36 32 31 21 14 32C-12 49 6 96 24 113C33 121 40 112 51 112C64 112 69 122 80 111Q91 99 96 83C76 76 72 51 91 39C75 19 61 32 51 32Z"/>
  </svg>;
}

function Desktop() {
  return <div className={s.desktop} data-desktop>
    <div className={s.menu}>
      <Apple /><strong>Finder</strong> File　 Edit　 View　 Go　 Window　 Help
      <span /><BatteryFull /><Wifi /><Search />Fri Jun 12　9:41 AM
    </div>
    <div className={s.finder} data-finder>
      <aside><i />Favorites<br/>AirDrop<br/>Recents<br/>Applications<br/><b>Desktop</b>Documents<br/>Downloads</aside>
      <div><header><ChevronLeft /><ChevronRight /> Desktop <span/><Share /><Search /></header>
        <section>{["Footage", "Voiceover", "Stills", "Exports", "Music", "Scripts"].map(folder =>
          <div key={folder}><em />{folder}</div>)}</section>
      </div>
    </div>
    <div className={s.photo} data-photo>
      <header><i/><PanelLeft /> Pacific Coast.jpg <span/><Search/><Share/></header>
      <div />
    </div>
    <div className={s.paper} data-paper>
      <header><i/> Production brief.txt <span/><Share/></header>
      <article><small>FIELD NOTES　 /　 01</small>
        <h3>Pacific Coast</h3>
        <p>A short film about the first hour of daylight.</p>
        <hr/>
        <strong>Opening sequence</strong>
        <p>Start on the headland before dawn. Follow the light down the cliffs to the water.</p>
        <strong>Sound</strong>
        <p>Record the waves from the lookout. Leave a little space for the wind.</p>
      </article>
    </div>
    <div className={s.app} data-app>
      <canvas width="1175" height="1300" />
      <div className={s.pointer} data-pointer>
        <svg viewBox="0 0 24 32"><path d="M2 2v26l7-7 5 10 5-2-5-10h9Z" fill="black" stroke="white" strokeWidth="2" strokeLinejoin="round"/></svg>
      </div>
    </div>
  </div>;
}

export function Scene({ onFailure }: { onFailure: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => mountTour(ref.current!, onFailure), [onFailure]);
  return <div ref={ref} className={s.scene} aria-hidden="true">
    <div className={s.camera} data-camera>
      <div className={s.ground} data-ground />
      <div className={s.base} data-base>
        <div className={s.edge} />
        <div className={s.deck}><div className={s.keyboard}/><div className={s.pad}/></div>
      </div>
      <div className={s.lid} data-lid>
        <div className={s.cover}><Apple /></div>
        <div className={s.bezel}>
          <div className={s.display}><Desktop /><div data-glint className={s.glint} /></div>
        </div>
      </div>
    </div>
    <div className={s.keys} data-keys><kbd>⇧</kbd><kbd>⌘</kbd><kbd>Space</kbd></div>
    <div className={s.hint} data-hint>Scroll to open <ArrowDown size={15}/></div>
  </div>;
}
