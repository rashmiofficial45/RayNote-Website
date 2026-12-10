import {
  Check, CheckCheck, Code2, Command, Database, FileText, Layers2,
  ListTodo, LockKeyhole, Moon, Search, Sun,
} from "lucide-react";
import styles from "./features.module.css";
import FeatureCatalog from "./feature-catalog";

export default function Features() {
  return (
    <section className="shell section-space" id="features" aria-labelledby="features-title">
      <div className={styles.heading}>
        <h2 id="features-title">A little window that does more.</h2>
        <p>Capture something in the middle of your work, turn it into a useful note, and find it again when you need it.</p>
      </div>

      <FeatureCatalog>
        <div className={styles.grid}>
          <article className={`${styles.card} ${styles.capture}`}>
            <Layers2 className={styles.labelIcon} size={21} aria-hidden="true" />
            <h3>Keep your place</h3>
            <p>Call up rayNote over the app you’re using. Jot something down, then hide the note and get back to work.</p>
            <div className={styles.captureVisual} aria-hidden="true">
              <div className={styles.backgroundWindow}>
                <div className={styles.windowTop}><i /><i /><i /></div>
                <div className={styles.windowLines}><span /><span /><span /><span /></div>
              </div>
              <div className={styles.quickNote}>
                <div className={styles.windowTop}><FileText size={13} /> Quick note</div>
                <strong>Before I forget…</strong>
                <span>Ask Maya about the next draft.</span>
              </div>
              <div className={styles.keys}><kbd><Command size={13} /></kbd><kbd>⇧</kbd><kbd>Space</kbd></div>
            </div>
          </article>

          <article className={`${styles.card} ${styles.search}`}>
            <Search className={styles.labelIcon} size={21} aria-hidden="true" />
            <h3>Find it in seconds</h3>
            <p>Search across titles and note content, or jump straight to a related note with an internal link.</p>
            <div className={styles.searchVisual} aria-hidden="true">
              <div className={styles.searchQuery}><Search size={16} /><span>project</span><kbd>⌘ P</kbd></div>
              <div className={styles.searchResult}><FileText size={16} /><span><mark>Project</mark> kickoff</span></div>
              <div className={styles.searchResult}><FileText size={16} /><span>Notes from the <mark>project</mark> review</span></div>
            </div>
          </article>

          <article className={`${styles.card} ${styles.format}`}>
            <ListTodo className={styles.labelIcon} size={21} aria-hidden="true" />
            <h3>Write it your way</h3>
            <p>Use checklists, tables, and highlights for plans. Keep code snippets and Mermaid diagrams alongside the text.</p>
            <div className={styles.formatVisual} aria-hidden="true">
              <span><Check size={14} /> Review the draft</span>
              <span><i /> Send feedback</span>
              <code><Code2 size={14} /> formatNotes(draft)</code>
            </div>
          </article>

          <article className={`${styles.card} ${styles.local}`}>
            <LockKeyhole className={styles.labelIcon} size={21} aria-hidden="true" />
            <h3>Notes stay on your Mac</h3>
            <p>Edits autosave to a local database. Keep writing offline and pick up where you left off.</p>
            <div className={styles.localVisual} aria-hidden="true">
              <div><Database size={19} /><span>Local storage</span></div>
              <div><CheckCheck size={19} /><span>All changes saved</span></div>
            </div>
          </article>

          <article className={`${styles.card} ${styles.appearance}`}>
            <Sun className={styles.labelIcon} size={21} aria-hidden="true" />
            <h3>Make it feel right</h3>
            <p>Set the note’s transparency, pick a font and accent, or follow your Mac’s light and dark settings.</p>
            <div className={styles.appearanceVisual} aria-hidden="true">
              <div><Sun size={16} /><span /><span /></div>
              <div><Moon size={16} /><span /><span /></div>
            </div>
          </article>
        </div>
      </FeatureCatalog>
    </section>
  );
}
