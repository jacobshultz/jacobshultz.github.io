// CRT setup. Loaded in <head>, so it runs before the page draws.
{
  const root = document.documentElement;

  // sessionStorage lasts while the tab is open. It throws if the browser blocks storage,
  // in which case each page just rolls fresh.
  const load = (key) => { try { return sessionStorage.getItem(key); } catch { return null; } };
  const save = (key, value) => { try { sessionStorage.setItem(key, value); } catch {} };

  // Phosphor color: one of four classic CRT colors per tab, kept across pages.
  // hue and chroma drive the palette in global.css. Chroma 1 is full color; near 0 is white.
  const PHOSPHORS = {
    green: { hue: 150, chroma: 1 },
    amber: { hue: 60, chroma: 1 },
    white: { hue: 255, chroma: 1 },
    blue: { hue: 260, chroma: 1 },
  };
  const names = Object.keys(PHOSPHORS);
  const saved = load("crt-phosphor");
  const phosphor = names.includes(saved) ? saved : names[Math.floor(Math.random() * names.length)];
  save("crt-phosphor", phosphor);
  root.style.setProperty("--crt-hue", PHOSPHORS[phosphor].hue);
  root.style.setProperty("--crt-chroma", PHOSPHORS[phosphor].chroma);

  // Roll the picture 2 to 5 times on this load (see .screen in global.css)
  root.style.setProperty("--rolls", 2 + Math.random() * 3);

  // Static: a random clip on each page load, never the same clip twice in a row.
  // Browsers block sound until the visitor clicks or types on the page. If this
  // load is blocked, the clip plays on the first click or key press instead.
  const CLIPS = 14; // sounds/static/0.mp3 to 13.mp3
  const last = Number(load("crt-clip") ?? -1);
  let clip;
  do clip = Math.floor(Math.random() * CLIPS); while (clip === last);
  save("crt-clip", clip);

  const audio = new Audio(new URL(`../sounds/static/${clip}.mp3`, document.currentScript.src));
  const playOnFirstInput = () => {
    removeEventListener("pointerdown", playOnFirstInput);
    removeEventListener("keydown", playOnFirstInput);
    audio.play().catch(() => {});
  };
  audio.play().catch(() => {
    addEventListener("pointerdown", playOnFirstInput);
    addEventListener("keydown", playOnFirstInput);
  });

  // Pixel cursors, drawn in this tab's colors. X = outline, # = fill.
  const ARROW = `
X...........
XX..........
X#X.........
X##X........
X###X.......
X####X......
X#####X.....
X######X....
X#######X...
X########X..
X#####XXXXX.
X##X##X.....
X#X.X##X....
XX..X##X....
X....X##X...
.....X##X...
......X##X..
......X##X..
.......XX...`;

  const HAND = `
.....XX..........
....X##X.........
....X##X.........
....X##X.........
....X##X.........
....X##XXX.......
....X##X##XXX....
....X##X##X##XX..
....X##X##X##X#X.
XXX.X##X##X##X##X
X##XX########X##X
X###X###########X
.X##X###########X
..X#############X
..X#############X
...X############X
...X###########X.
....X##########X.
....X##########X.
.....X########X..
.....X########X..
.....XXXXXXXXXX..`;

  // The colors come from global.css, already set to this tab's hue
  const css = getComputedStyle(root);
  const colors = {
    "X": css.getPropertyValue("--crt-shadow").trim(),
    "#": css.getPropertyValue("--crt-color").trim(),
  };

  const cursor = (map, hotspotX, hotspotY, fallback) => {
    const rows = map.trim().split("\n");
    const paths = { "X": "", "#": "" };
    rows.forEach((row, y) => [...row].forEach((pixel, x) => {
      if (pixel in paths) paths[pixel] += `M${x} ${y}h1v1h-1z`;
    }));
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" width="${rows[0].length}" height="${rows.length}" shape-rendering="crispEdges">` +
      `<path fill="${colors["X"]}" d="${paths["X"]}"/>` +
      `<path fill="${colors["#"]}" d="${paths["#"]}"/></svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${hotspotX} ${hotspotY}, ${fallback}`;
  };

  root.style.setProperty("--crt-cursor", cursor(ARROW, 0, 0, "default"));
  root.style.setProperty("--crt-pointer", cursor(HAND, 5, 0, "pointer"));
}