import { Download } from "lucide-react";
import FeatureCatalog from "./feature-catalog";
import styles from "./features.module.css";

const sample = `# Pacific Coast

A short film about the first hour of daylight.

## Opening sequence

Start on the headland before dawn. Follow the light down the cliffs to the water.

## Shoot checklist

- [x] Scout the coast road
- [x] Confirm the sunrise shoot
- [ ] Pack the wide-angle lens
- [ ] Record the waves at low tide
- [ ] Back up the footage
`;

export default function Features() {
  return (
    <section className="shell" id="features" aria-label="RayNote features">
      <article className={styles.story}>
        <div className={styles.copy}>
          <h2 className="section-title">Find it by a single word.</h2>
          <p>Can’t remember the title? Press <kbd>⌘ P</kbd> and type a word from the note. RayNote searches titles and text together.</p>
        </div>
        <div className={styles.coast}>
          <div className={styles.search} role="img" aria-label="RayNote Smart Search showing four results for coast, with Pacific Coast pinned first" />
        </div>
      </article>

      <article className={styles.story}>
        <div className={styles.copy}>
          <h2 className="section-title">Your Mac.<br />Your notes.</h2>
          <p>RayNote saves every edit on your Mac. Take one note or your whole collection with you as Markdown files.</p>
          <a className="text-link" href={`data:text/markdown;charset=utf-8,${encodeURIComponent(sample)}`} download="Pacific Coast.md">
            <Download size={16} aria-hidden="true" /> Download a sample note
          </a>
        </div>
        <div className={styles.files} aria-hidden="true">
          <div className={styles.stack}>
            <div className={styles.sheet}>
              <span>Pacific Coast.md</span>
              <strong>Pacific Coast</strong>
              <p>A short film about the first hour of daylight.</p>
              <b>Shoot checklist</b>
              <p>- [x] Scout the coast road<br />- [x] Confirm the sunrise shoot<br />- [ ] Pack the wide-angle lens</p>
            </div>
          </div>
        </div>
      </article>

      <div id="inside-raynote" className={styles.catalog}>
        <h2 className="section-title">Inside RayNote.</h2>
        <FeatureCatalog />
      </div>
    </section>
  );
}
