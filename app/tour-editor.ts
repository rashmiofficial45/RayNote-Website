// Character edges in the 2.5x NoteEditor capture, measured with DOM Range.
// Crop at character boundaries so reverse scrolling restores the original glyphs.
const edges = [[150,193,241,289,332,380,400,448,491,535],
  [211,237,261,271,297,331,344,357,383,409,422,435,446,472,498,508,521,545,571,584],
  [209,235,261,287,300,313,339,365,378,404,420,446,469,480,506,540],
  [209,235,261,271,282,305,331,344,357,383,409,422,436,446,456,495],
  [134,160,186,212,225,238,264,290,303,329,355,381,408,418,444,470,483,506,533,559,572,585,611,637,647,673,686,699],
  [129,155,168,181,194,220,246,259,298,324,347,358,381,394,418,431,457,472,485,499,525,538,551,574,600,626,642,652,676,702,715]];
const rows = [
  // start, end, top, bottom (capture pixels)
  [55, 56.6, 178, 322],
  [57, 59, 334, 430],
  [59, 60.6, 430, 526],
  [60.6, 62.2, 526, 616],
  [64.5, 67, 616, 725],
  [67, 70, 725, 838],
];

export function editor(canvas: HTMLCanvasElement, fail: () => void) {
  const ctx = canvas.getContext("2d")!;
  const frames = ["step0", "step1", "step2", "tick", "note", "done"].map(name => {
    const image = new Image();
    image.src = "/tour/" + name + ".webp";
    return image;
  });
  let ready = false;
  let current = 0;
  let previous = "";
  Promise.all(frames.map(image => image.decode())).then(() => {
    ready = true;
    paint(current);
  }).catch(fail);

  function paint(p: number) {
    current = p;
    if (!ready || p < 34 || p > 88) return;
    const index = p < 43 ? 0 : p < 47 ? 1 : p < 51 ? 2 : p < 55 ? 3 : p < 64 ? 4 : 5;
    let row = rows.findIndex(([,end]) => p < end);
    if (row < 0) row = rows.length;
    const count = row < rows.length ? Math.max(0, Math.floor(edges[row].length *
      (p - rows[row][0]) / (rows[row][1] - rows[row][0]))) : 0;
    const key = index + "-" + row + "-" + count;
    if (key === previous) return;
    previous = key;
    ctx.drawImage(frames[index], 0, 0);
    if (index < 4 || row === rows.length) return;

    const [, , top, bottom] = rows[row];
    const left = row > 0 && row < 4 ? 178 : 103;
    const x = count ? edges[row][count - 1] : left;
    ctx.fillStyle = "#16161a";
    ctx.fillRect(x, top, 900-x, bottom-top);
    ctx.fillRect(70, bottom, 830, 850-bottom);
    ctx.fillRect(350, 1210, 475, 74);
    if (!row) ctx.fillRect(360, 35, 460, 80);
    ctx.fillStyle = "#98a1af";
    ctx.textAlign = "center";
    ctx.font = "600 32px -apple-system, sans-serif";
    const total = edges.slice(0,row).reduce((n, line) => n+line.length, count);
    ctx.fillText(total + " characters", 588, 1265);
    ctx.fillStyle = "#7964ff";
    ctx.fillRect(x, (top+bottom)/2-29, 5, 58);
  }
  return paint;
}
