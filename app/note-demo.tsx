"use client";

import { useState } from "react";
import Image from "next/image";
import { BatteryFull, Check, Code2, Command, Copy, ListChecks, PenLine, Trash2, Wifi } from "lucide-react";
import GlassTabs from "./glass-tabs";
import styles from "./note-demo.module.css";

const examples = [
  { id: "capture", label: "Capture", title: "Ideas for later", Icon: PenLine },
  { id: "checklist", label: "Checklist", title: "Friday wrap-up", Icon: ListChecks },
  { id: "code", label: "Developer notes", title: "API notes", Icon: Code2 },
] as const;

type ExampleId = typeof examples[number]["id"];

const tasks = [
  { text: "Collect feedback from the team", done: true },
  { text: "Send the final draft", done: true },
  { text: "Plan priorities for Monday", done: false },
];

export default function NoteDemo() {
  const [selected, setSelected] = useState<ExampleId>("capture");
  const example = examples.find(item => item.id === selected) ?? examples[0];

  return (
    <section className={styles.demo} aria-label="Interactive rayNote preview">
      <div className={styles.modes}>
        <GlassTabs id="sample-note" label="Choose a sample note" items={examples} selectedId={selected} onSelect={setSelected} />
      </div>

      <div className={styles.stage}>
        <Image className={styles.wallpaper} src="/coast.webp" alt="" fill unoptimized fetchPriority="high" loading="eager" />
        <div className={styles.desktopBar} aria-hidden="true">
          <div className={styles.desktopApp}>
            <Image src="/raynote-icon.webp" width={17} height={17} alt="" unoptimized />
            <span>rayNote</span>
          </div>
          <div className={styles.desktopStatus}><Wifi size={14} /><BatteryFull size={16} /></div>
        </div>

        <div className={styles.window}>
          <div className={styles.windowBar} aria-hidden="true">
            <div className={styles.trafficLights}><i /><i /><i /></div>
            <span>{example.title}</span>
            <div className={styles.windowTools}><Copy /><Trash2 /><Command /></div>
          </div>

          {examples.map(({ id, title }) => (
            <div
              key={id}
              className={styles.note}
              id={`sample-note-panel-${id}`}
              role="tabpanel"
              aria-labelledby={`sample-note-tab-${id}`}
              hidden={id !== selected}
              tabIndex={0}
            >
              <h2>{title}</h2>
              {id === "capture" && (
                <>
                  <p>Things worth saving for a quieter moment.</p>
                  <ul className={styles.bullets}>
                    <li>Try a slower morning routine</li>
                    <li>Sketch the reading list</li>
                    <li><mark>Look up that book recommendation</mark></li>
                  </ul>
                </>
              )}
              {id === "checklist" && (
                <>
                  <p>A few things to finish before the weekend.</p>
                  <ul className={styles.tasks}>
                    {tasks.map(task => (
                      <li key={task.text}>
                        <span className={styles.checkbox} data-done={task.done} aria-hidden="true">
                          {task.done && <Check size={10} strokeWidth={3} />}
                        </span>
                        <span className="sr-only">{task.done ? "Completed. " : "Open. "}</span>
                        <span>{task.text}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {id === "code" && (
                <>
                  <p>Save a working snippet for the next session.</p>
                  <pre className={styles.code}><code><span>const</span> response = <span>await</span> fetch(<b>"/api/notes"</b>);{"\n"}<span>const</span> notes = <span>await</span> response.json();</code></pre>
                </>
              )}
            </div>
          ))}
          <div className={styles.windowFooter} aria-hidden="true">
            <span className={styles.saved}><i />Saved on this Mac</span>
            <span className={styles.format}>Aa</span>
          </div>
        </div>

        <p className={styles.shortcut}>
          <span>Show or hide</span>
          <kbd aria-label="Command Shift Space"><i>⌘</i><i>⇧</i><i>Space</i></kbd>
        </p>
      </div>
    </section>
  );
}
