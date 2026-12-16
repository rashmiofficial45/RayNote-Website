import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { editor } from "./tour-editor";

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => x * x * (3 - 2 * x);
const mix = (a: number, b: number, t: number) => a + (b-a) * t;

// Positions relative to the actual 470 x 520 app window.
const path = [
  [37, 378, 295], [42.7, 254, 395], [44, 253, 396], [46.6, 236, 358],
  [48, 235, 359], [50.7, 152, 170], [51.4, 152, 170], [54.6, 232, 359],
  [55.3, 233, 360], [57, 306, 132], [62, 307, 140], [63.8, 51, 154],
  [64.5, 51, 154], [66.6, 345, 302], [70, 351, 307], [72, 128, 29],
  [78, 128, 29], [81, 293, 181], [83, 290, 184], [85.4, 28, 29], [100, 28, 29],
];
const clicks = [43,47,51,55,64,72,85.5];

export function mountTour(scene: HTMLDivElement, onFailure: () => void) {
  gsap.registerPlugin(ScrollTrigger);
  const stage = scene.parentElement!;
  const root = stage.parentElement!;
  const get = (key: string) => stage.querySelector<HTMLElement | SVGElement>("[data-" + key + "]")!;
  const camera = get("camera"), lid = get("lid"), base = get("base"), ground = get("ground");
  const app = get("app"), desktop = get("desktop"), keys = get("keys"), pointer = get("pointer");
  const paper = get("paper"), finder = get("finder"), photo = get("photo");
  const finish = get("finish"), hint = get("hint");
  const caps = Array.from(keys.querySelectorAll("kbd"));
  const title = get("title"), progress = get("progress"), glint = get("glint");
  let active = true;
  const paint = editor(app.querySelector("canvas")!, () => {
    if (!active) return;
    onFailure();
    scene.hidden = true;
    finish.style.cssText = "";
    title.style.cssText = "";
    trigger.kill();
  });

  let w = 0, h = 0, header = 0;
  function measure() {
    w = stage.clientWidth;
    h = stage.clientHeight;
    header = parseFloat(getComputedStyle(root).getPropertyValue("--tour-header"));
  }
  measure();

  function render(p: number) {
    const ramp = (start: number, end: number) => ease(clamp((p-start)/(end-start)));
    const opening = ramp(15,30) - ramp(89,95);
    const approach = ramp(23,34) - ramp(86,92);
    const focus = ramp(35,41) - ramp(70,77);
    const detail = ramp(53,58) - ramp(67,71);
    const float = ramp(72,78);
    const intro = ramp(0,15);

    // Leave space for the sticky navigation and skip control at every aspect ratio.
    const footer = h <= 560 ? 50 : 76;
    const usable = Math.max(1, h - header - footer);
    const portrait = clamp((1.42-w/h)/.85);
    const fit = Math.min(w/1970, usable/1240);
    const full = Math.min(w/1850, usable/1060);
    const reading = Math.min(w/650, usable/750);
    const follow = ramp(35,41) - ramp(85.5,89);
    const stageScale = mix(fit*(.89+.11*intro), full, approach);
    const windowScale = mix(stageScale, reading*.93, follow*portrait);
    // Use the portrait width for the onboarding copy before the close-up.
    const magnification = .21*portrait*focus*(1-detail) + .3*detail;
    const scale = mix(windowScale, reading, focus) * (1+magnification);

    // The camera is hinged at the screen bottom. Center the projected silhouette
    // of both panels, accounting for the same perspective as the CSS camera.
    const pitch = (1-opening)*(23-9*intro) + 8*opening*(1-approach);
    const angle = -90*(1-opening)-pitch;
    const radians = Math.PI/180;
    const screenY = -940*Math.cos(angle*radians)/(1+940*Math.sin(angle*radians)/5000);
    const baseY = (940*Math.sin(pitch*radians)+35)/(1-940*Math.cos(pitch*radians)/5000);
    const center = -(Math.min(screenY,0)+baseY)/2;
    // Pan only once both display edges are outside the viewport. Otherwise a
    // wide desktop would show a single bezel and an empty strip beside it.
    const room = Math.max(0, 690 - w / (2 * scale));
    const shift = (1-portrait*.84) * (102*ramp(35,41) + 199*float) * (1-ramp(86,89));
    const pan = Math.min(shift, room) * focus;
    const y = (header-footer)/2 + (center+30*detail)*scale + h*.05*(1-opening);
    camera.style.transform = `translate3d(${-pan*scale}px,${y}px,0) scale(${scale})`;
    base.style.transform = `rotateX(${90-pitch}deg)`;
    ground.style.transform = `rotateX(${90-pitch}deg) translateZ(-42px) scale(1.02)`;
    ground.style.opacity = String(.35*(1-approach));
    lid.style.transform = `rotateX(${angle}deg)`;
    // Hide the narrow metal return before it projects above the open bezel.
    lid.style.setProperty("--rim-opacity", String(1-clamp((angle+92)/10)));
    scene.style.opacity = String(1-ramp(94,97));
    hint.style.opacity = String(1-ramp(4,13));
    title.style.opacity = String(1-ramp(6,16));
    title.style.transform = `translateY(${-50-24*intro}%)`;
    progress.style.strokeDashoffset = String(100-p);
    finish.style.opacity = String(ramp(95,99));
    finish.style.transform = `translateY(${24*(1-ramp(95,100))}px)`;

    const awake = ramp(29,32)-ramp(89,91);
    glint.style.opacity = String(1-awake);
    desktop.style.opacity = String(awake);
    const shortcut = ramp(31,32.5)-ramp(35.9,37.3);
    keys.style.opacity = String(shortcut);
    if (shortcut > 0) {
      caps.forEach((cap, i) => {
        const start = 32.3 + i * .86;
        const down = ramp(start, start+.62) - ramp(35.5,36.5);
        cap.style.transform = `translateY(${(1-shortcut)*6 + down*2}px) scale(${1-down*.055})`;
        cap.style.setProperty("--press", down >= .5 ? "1" : "0");
      });
    }
    if (p < 29 || p > 91) return;
    const appear = ramp(36,39) - ramp(85.5,87);

    app.style.opacity = String(appear);
    app.style.transform = `translate3d(${shift}px,${24*(1-appear)}px,0) scale(${.89+.11*appear})`;
    // Slide the brief aside, revealing Preview without an abrupt stacking change.
    paper.style.transform = `translate3d(${-164*float}px,${58*float}px,0) scale(${1-.16*float})`;
    paper.style.opacity = String(1-ramp(73,77));
    photo.style.transform = `translate3d(${158*float}px,${-84*float}px,0)`;
    finder.style.transform = `translate3d(${-160*float}px,${165*float}px,0)`;
    const i = Math.max(1,path.findIndex(([time]) => time >= p));
    const [at,x,y0] = path[i-1], [end,x1,y1] = path[i];
    const t = ramp(at,end);
    const bend = Math.sin(Math.PI*t)*Math.min(22,Math.abs(x1-x)*.18);
    const press = Math.max(...clicks.map(time => clamp(1-Math.abs(time-p)/.42)));
    pointer.style.transform = `translate3d(${mix(x,x1,t)+bend}px,${mix(y0,y1,t)-bend}px,0) scale(${1-.25*press})`;
    pointer.style.opacity = String(ramp(38,40));
    paint(p);
  }

  // Native sticky pinning keeps anchor links and touch scrolling browser-owned.
  const trigger = ScrollTrigger.create({
    trigger: root, start: "top top", end: () => "+=" + (root.offsetHeight-stage.offsetHeight),
    scrub: true,
    onUpdate: self => render(self.progress*100),
    onRefresh: self => { measure(); render(self.progress*100); },
  });
  render(trigger.progress*100);
  // Adding lines to the demo above the laptop changes the trigger's document position.
  const preview = document.getElementById("preview");
  const resize = new ResizeObserver(() => {
    if (active) trigger.refresh();
  });
  if (preview) resize.observe(preview);
  return () => {
    resize.disconnect();
    active = false;
    trigger.kill();
    finish.style.cssText = "";
    title.style.cssText = "";
  };
}
