// Draws scenes on canvases. Only scenes on screen are drawn, and a scene that has
// finished moving is redrawn a few times a second, which saves battery.

const MOVING_MS = 33;    // about 30 drawings a second while progress changes
const RESTING_MS = 160;  // about 6 a second for flames and water
const SETTLED = 0.002;

const playing = new Map(); // canvas -> { draw, shown, target, visible, dueAt }
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let request = 0, timer = 0, lastTime = 0;

const onScreen = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    const item = playing.get(target);
    if (item) Object.assign(item, { visible: isIntersecting, dueAt: 0 });
  }
  wake();
}, { rootMargin: "60px" });

const onResize = new ResizeObserver(entries => {
  for (const { target } of entries) {
    if (target.parentElement.matches(".arch")) shapeArch(target.parentElement);
    const item = playing.get(target);
    if (item) item.dueAt = 0;
  }
  wake();
});

/** Start drawing. `draw(context, width, height, progress, seconds)` is called for every picture. Progress is a number, or a list of them. */
export function play(canvas, draw, progress = 1) {
  playing.set(canvas, { draw, shown: reduced.matches ? progress : each(progress, () => 0), target: progress, visible: false, dueAt: 0 });
  onScreen.observe(canvas);
  onResize.observe(canvas);
}

/** Give a scene new progress. It moves there gently. `redraw` draws it again even if nothing changed. */
export function aim(canvas, progress, redraw = false) {
  const item = playing.get(canvas);
  if (!item || (!redraw && String(item.target) === String(progress))) return;
  Object.assign(item, { target: progress, dueAt: 0 });
  wake();
}

const each = (value, change) => Array.isArray(value) ? value.map(change) : change(value);
const near = (from, to, part) => Math.abs(to - from) < SETTLED ? to : from + (to - from) * part;

/** Forget every scene. Called before the screen changes. */
export function stopAll() {
  playing.clear();
  onScreen.disconnect();
  onResize.disconnect();
}

function wake() {
  clearTimeout(timer);
  if (!request && !document.hidden) request = requestAnimationFrame(frame);
}

function frame(time) {
  request = 0;
  const still = reduced.matches, elapsed = Math.min(80, time - lastTime);
  if (elapsed >= MOVING_MS - 4) {
    lastTime = time;
    for (const [canvas, item] of playing) {
      if (!item.visible || time < item.dueAt || !canvas.clientWidth) continue;
      const part = still ? 1 : 1 - Math.exp(-elapsed / 200), { shown } = item;
      item.shown = each(item.target, (to, i) => near(Array.isArray(shown) ? shown[i] : shown, to, part));
      item.dueAt = String(item.shown) !== String(item.target) ? 0 : still ? Infinity : time + RESTING_MS;
      const { context, width, height } = prepare(canvas);
      item.draw(context, width, height, item.shown, still ? 0 : time / 1000);
    }
  }
  // Sleep until the next drawing is due, instead of checking on every screen refresh.
  const wait = Math.min(Infinity, ...[...playing.values()].filter(item => item.visible).map(item => item.dueAt - time));
  if (wait <= MOVING_MS) wake();
  else if (wait !== Infinity) timer = setTimeout(wake, wait - MOVING_MS / 2);
}

/** Clear the canvas and match it to its size on screen, sharp up to two pixels per point. */
function prepare(canvas) {
  const width = canvas.clientWidth, height = canvas.clientHeight, density = Math.min(2, devicePixelRatio || 1);
  const across = Math.round(width * density), down = Math.round(height * density);
  if (canvas.width !== across || canvas.height !== down) Object.assign(canvas, { width: across, height: down });
  const context = canvas.getContext("2d");
  context.setTransform(density, 0, 0, density, 0, 0);
  context.clearRect(0, 0, width, height);
  return { context, width, height };
}

/** Cut a frame into a pointed arch with rounded lower corners. */
function shapeArch(frame) {
  const w = frame.clientWidth, h = frame.clientHeight, shoulder = Math.min(w * 0.3, h * 0.28);
  frame.style.clipPath = `path("M0 ${h - 16}V${shoulder}C0 ${shoulder * 0.45} ${w * 0.3} ${shoulder * 0.36} ${w / 2} 0`
    + `C${w * 0.7} ${shoulder * 0.36} ${w} ${shoulder * 0.45} ${w} ${shoulder}V${h - 16}Q${w} ${h} ${w - 16} ${h}H16Q0 ${h} 0 ${h - 16}Z")`;
}

document.addEventListener("visibilitychange", wake);
reduced.addEventListener("change", () => {
  playing.forEach(item => { item.dueAt = 0; });
  wake();
});
