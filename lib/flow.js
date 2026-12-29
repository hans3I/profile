import { SKILLS_TALL, SKILLS_WIDE } from "./content";

// Draws every wave on the page. Text comes from the server-rendered markup;
// this only adds the shapes. Returns a function that removes them again.
export function startFlow() {
  const stop = new AbortController();
  const { signal } = stop;

  // Edit the headline here (and the h1 in app/page.tsx). Letters grow out of the wave below them,
  // so words without g, j, p, q or y work best.
  const WIDE = [
    { text: "Hansel lets", color: "var(--plum)" },
    { text: "small ideas", color: "var(--pink)" },
    { text: "run wild",    color: "var(--ultramarine)" },
  ];
  const TALL = [
    { text: "Hansel",   color: "var(--ultramarine)" },
    { text: "lets",     color: "var(--pink)" },
    { text: "small",    color: "var(--plum)" },
    { text: "ideas",    color: "var(--marigold)" },
    { text: "run wild", color: "var(--ultramarine)" },
  ];

  const NS = "http://www.w3.org/2000/svg";
  const svg = document.getElementById("art");
  const hero = document.getElementById("hero");
  const stage = document.getElementById("stage");
  const intro = document.getElementById("intro");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const make = (tag, attrs, parent) => {
    const el = document.createElementNS(NS, tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    return parent.appendChild(el);
  };

  const defs = make("defs", {}, svg);
  let lines = null, waves = [], rest = [], tall = false;
  function build() {
    waves.forEach(w => { w.crest.remove(); w.body.remove(); w.text.remove(); });
    waves = lines.map((line, i) => {
      const crest = make("path", { id: "crest" + i }, defs);
      const body = make("path", {}, svg);
      const text = make("text", { "text-anchor": "middle" }, svg);
      const run = make("textPath", { href: "#crest" + i, startOffset: "50%" }, text);
      body.style.fill = text.style.fill = line.color;
      run.textContent = line.text;
      return { crest, body, text };
    });
  }
  const ruler = make("text", { x: 0, y: -9999 }, svg);

  let W = 0, H = 0;
  let phase = 0, energy = 0;
  let scroll = 0;
  let rise = still.matches ? 1 : 0;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0, force: 0, target: 0 };
  let frame = 0, last = 0;

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  function height(i, x, p) {
    const u = x / W;
    const j = i * 2 / (waves.length - 1);
    const amp = (tall ? W * 0.02 : H * (0.019 + 0.005 * j)) * (1 + p * (tall ? 0.4 : 0.9));
    const swell = Math.sin(u * (tall ? 3.8 : 4 + i * 0.35) + i * 1.5 + phase * (1 + i * 0.1) + p * 1.1);
    const base = H * rest[i] - H * p * (rest[i] + 0.3);
    const entrance = (1 - rise) * H * (0.22 + j * 0.1);
    const y = base + amp * swell + entrance;
    const dx = (x - pointer.x) / (W * 0.26);
    const near = Math.exp(-(((H * rest[i] - H * 0.1 - pointer.y) / (H * 0.24)) ** 2));
    return y - H * 0.022 * pointer.force * near * Math.exp(-dx * dx);
  }

  function curve(i, p) {
    const n = 28, step = W / n, f = v => v.toFixed(2);
    let d = `M0 ${f(height(i, 0, p))}`;
    for (let k = 0; k < n; k++) {
      const x = k * step;
      const slope = at => (height(i, at + 1, p) - height(i, at - 1, p)) / 2;
      d += `C${f(x + step / 3)} ${f(height(i, x, p) + slope(x) * step / 3)} `
         + `${f(x + step * 2 / 3)} ${f(height(i, x + step, p) - slope(x + step) * step / 3)} `
         + `${f(x + step)} ${f(height(i, x + step, p))}`;
    }
    return d;
  }

  function draw() {
    waves.forEach((w, i) => {
      const d = curve(i, scroll);
      w.crest.setAttribute("d", d);
      w.body.setAttribute("d", `${d}V${H * 4}H0Z`);
    });
    intro.style.opacity = clamp(1 - scroll * 5, 0, 1) * clamp(rise * 2 - 1, 0, 1);
  }

  // Stretch each line with the font's width axis until it spans its wave.
  function fit() {
    W = stage.clientWidth; H = stage.clientHeight;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    tall = W / H < 0.85;
    const next = tall ? TALL : WIDE;
    if (next !== lines) { lines = next; build(); }
    rest = tall ? [0.265, 0.435, 0.605, 0.775, 0.945] : [0.40, 0.65, 0.895];
    const room = W * (tall ? 0.88 : 0.94);
    waves.forEach((w, i) => {
      let size = H * (tall ? 0.185 : 0.268);
      ruler.textContent = lines[i].text;
      const measure = width => {
        ruler.style.fontSize = size + "px";
        ruler.style.fontVariationSettings = `"wdth" ${width}`;
        return ruler.getComputedTextLength();
      };
      let lo = 50, hi = 150;
      if (measure(lo) > room) {
        size *= room / measure(lo); hi = lo;
      } else {
        for (let k = 0; k < 9; k++) {
          const mid = (lo + hi) / 2;
          if (measure(mid) > room) hi = mid; else lo = mid;
        }
      }
      w.text.style.fontSize = size + "px";
      w.text.style.fontVariationSettings = `"wdth" ${lo}`;
      w.text.setAttribute("dy", size * 0.025); // sink the feet into the wave
    });
    readScroll();
    draw();
  }

  function readScroll() {
    const travel = hero.offsetHeight - H;
    const next = travel > 0 ? clamp(scrollY / travel, 0, 1) : 0;
    if (!still.matches) energy = clamp(energy + Math.abs(next - scroll) * 1.2, 0, 0.4);
    scroll = next;
  }

  // Runs only while something is moving, then rests.
  function tick(now) {
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    rise += (1 - rise) * (1 - Math.exp(-dt * 1.8));
    if (rise > 0.9995) rise = 1;
    const ease = 1 - Math.exp(-dt * 2.8);
    pointer.x += (pointer.tx - pointer.x) * ease;
    pointer.y += (pointer.ty - pointer.y) * ease;
    pointer.force += (pointer.target - pointer.force) * ease;
    energy *= Math.exp(-dt * 1.1);
    phase += dt * energy * 0.9;
    draw();
    const moving = rise < 1 || energy > 0.004
      || Math.abs(pointer.tx - pointer.x) > 0.3 || Math.abs(pointer.ty - pointer.y) > 0.3
      || Math.abs(pointer.target - pointer.force) > 0.003;
    frame = moving ? requestAnimationFrame(tick) : 0;
  }
  function wake() {
    if (frame || still.matches) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  stage.addEventListener("pointermove", e => {
    if (still.matches || e.pointerType === "touch") return;
    if (!pointer.target && pointer.force < 0.01) { pointer.x = e.clientX; pointer.y = e.clientY; }
    energy = clamp(energy + Math.hypot(e.movementX, e.movementY) / W * 0.3, 0, 0.25);
    pointer.tx = e.clientX; pointer.ty = e.clientY; pointer.target = 1;
    wake();
  }, { signal });
  stage.addEventListener("pointerleave", () => { pointer.target = 0; wake(); }, { signal });
  addEventListener("scroll", () => { readScroll(); draw(); wake(); }, { passive: true, signal });
  addEventListener("resize", fit, { signal });
  still.addEventListener("change", () => { rise = 1; pointer.force = pointer.target = 0; draw(); }, { signal });

  /* ---------- Work ---------- */

  const shape = (d, fill) => `<path d="${d}" style="fill:var(--${fill})"/>`;
  const disc = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" style="fill:var(--${fill})"/>`;
  const bar = (x, y, w, h, fill, r = Math.min(w, h) / 2) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" style="fill:var(--${fill})"/>`;
  // Artwork is drawn in the panel's own pixels; y = 0 is the resting crest.
  // These are illustrations, not charts of real results.
  function traffic(w, h) {
    const lane = h * 0.22, car = lane * 0.95, step = car * 1.28;
    const rows = [[0, 1, 2, 3, 4, 5], [0, 2], [0, 1, 3]];
    const paint = ["marigold", "pink", "ultramarine"];
    let out = "";
    rows.forEach((cars, i) => {
      const y = h * 0.19 + i * lane * 1.14, stop = w * 0.82;
      out += bar(-lane, y, w + lane * 2, lane, "plum", 0);
      out += disc(w * 0.91, y + lane / 2, lane * 0.3, i === 0 ? "marigold" : "ultramarine");
      cars.forEach((k, n) => {
        const x = stop - car - k * step;
        out += bar(x, y + lane * 0.27, car, lane * 0.46, paint[(n + i) % 3], lane * 0.16);
      });
    });
    return out;
  }
  function headlines(w, h) {
    const x = w * 0.08, t = h * 0.062, full = w * 0.84;
    let out = bar(x, h * 0.18, full * 0.92, h * 0.12, "plum") + bar(x, h * 0.335, full * 0.6, h * 0.12, "plum");
    [1, 0.94, 0.98, 0.7, 0.96].forEach((k, i) => {
      const y = h * 0.53 + i * t * 1.55;
      out += i === 2
        ? bar(x, y, full * 0.3, t, "ultramarine") + bar(x + full * 0.33, y, full * 0.38, t, "pink") + bar(x + full * 0.74, y, full * 0.24, t, "ultramarine")
        : bar(x, y, full * k, t, "ultramarine");
    });
    return out;
  }
  function forest(w, h) {
    const n = w < 500 ? 4 : 7, s = w / n, sick = w < 500 ? 2 : 4, ground = h * 0.86;
    let out = "";
    for (let i = 0; i < n; i++) {
      const x = s * (i + 0.5), tall = h * (0.44 + 0.13 * Math.sin(i * 2.1 + 0.8)), r = s * 0.36;
      const top = ground - tall;
      if (i === sick) out += disc(x, top + r, r * 1.32, "marigold");
      out += bar(x - s * 0.05, top + r, s * 0.1, tall, "plum", 0);
      out += bar(x - r, top, r * 2, Math.max(r * 2, tall * 0.62), i === sick ? "plum" : "ultramarine", r);
    }
    return out + shape(`M0 ${ground}C${w * 0.3} ${ground - h * 0.06} ${w * 0.6} ${ground + h * 0.06} ${w} ${ground}V${h * 1.2}H0Z`, "plum");
  }
  function route(w, h) {
    const small = w < 500;
    const stops = small
      ? [[0.12, 0.3], [0.45, 0.22], [0.84, 0.32], [0.62, 0.5], [0.2, 0.56], [0.36, 0.8], [0.82, 0.76]]
      : [[0.07, 0.62], [0.17, 0.3], [0.29, 0.52], [0.36, 0.82], [0.48, 0.66], [0.45, 0.32], [0.59, 0.24], [0.68, 0.48], [0.63, 0.8], [0.79, 0.84], [0.84, 0.58], [0.79, 0.28], [0.93, 0.36]];
    const at = stops.map(([x, y]) => [x * w, y * h]), r = h * (small ? 0.06 : 0.055);
    const line = at.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join("");
    return `<path d="${line}" fill="none" stroke-width="${r * 0.55}" stroke-linejoin="round" style="stroke:var(--plum)"/>`
      + at.map(([x, y], i) => disc(x, y, i ? r : r * 1.5, i ? (i % 2 ? "pink" : "ultramarine") : "plum")).join("");
  }
  function birds(w, h) {
    const n = w < 500 ? 17 : 33, s = w / n;
    let out = "";
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n;
      const call = c => Math.exp(-(((u - c) / 0.075) ** 2));
      const loud = 0.06 + 0.62 * call(0.2) + 0.42 * call(0.5) + 0.7 * call(0.8);
      const tall = h * loud * (0.72 + 0.28 * Math.cos(i * 2.4));
      const near = u < 0.35 ? "plum" : u < 0.65 ? "marigold" : "ultramarine";
      out += bar(s * (i + 0.2), h * 0.56 - tall / 2, s * 0.6, Math.max(tall, s * 0.6), near);
    }
    return out;
  }
  function demand(w, h) {
    const n = w < 500 ? 10 : 18, s = w / n, known = Math.round(n * 0.66);
    let out = "";
    for (let i = 0; i < n; i++) {
      const tall = h * (0.42 + 0.2 * Math.sin(i * (w < 500 ? 1.25 : 0.8)) + 0.1 * Math.sin(i * 0.37 + 1));
      out += bar(s * (i + 0.12), h * 1.02 - tall, s * 0.76, tall + s, i < known ? "plum" : "pink");
    }
    return out;
  }
  function fish(w, h) {
    const band = (y, a, c) => shape(`M0 ${h * y}C${w * 0.3} ${h * (y - a)} ${w * 0.6} ${h * (y + a)} ${w} ${h * y}V${h * 1.2}H0Z`, c);
    const pixels = ["....XXXX....", "X..XXXXXXX..", "XXXXXXXXoXX.", "XXXXXXXXXXXX", "XXXXXXXXXXX.", "X..XXXXXXX..", "....XXX....."];
    const c = Math.min(w * 0.036, h * 0.052), x0 = w * 0.5 - c * 6, y0 = h * 0.42;
    let out = band(0.3, 0.12, "plum") + band(0.72, -0.12, "ultramarine");
    pixels.forEach((row, j) => [...row].forEach((p, i) => {
      if (p !== ".") out += `<rect x="${x0 + i * c}" y="${y0 + j * c}" width="${c + 0.4}" height="${c + 0.4}" shape-rendering="crispEdges" style="fill:var(--${p === "o" ? "plum" : "marigold"})"/>`;
    }));
    return out;
  }

  const work = document.getElementById("work");
  const ART = { traffic, headlines, forest, demand, birds, route, fish };
  const panels = [...work.querySelectorAll(".project")].map((el, i) => {
    const p = {
      title: el.querySelector("h3").textContent,
      color: `var(--${el.dataset.color})`,
      art: ART[el.dataset.art],
      image: el.dataset.image,
      melts: el.dataset.melts === "true",
    };
    const box = el.querySelector(".panel");
    const art = make("svg", { "aria-hidden": "true" }, box);
    const d = make("defs", {}, art);
    const crest = make("path", { id: "edge" + i }, d);
    const cut = make("path", {}, make("clipPath", { id: "cut" + i }, d));
    const group = make("g", { "clip-path": `url(#cut${i})` }, art);
    const text = make("text", { "text-anchor": "middle" }, art);
    const run = make("textPath", { href: "#edge" + i, startOffset: "50%" }, text);
    run.textContent = p.title;
    text.style.fill = p.color;
    return { ...p, box, svg: art, crest, cut, group, text, i, w: 0, h: 0, top: 0 };
  });

  function edge(p, y, phase, back) {
    const n = 12, amp = p.w * 0.017, f = v => v.toFixed(2);
    const at = u => y + amp * Math.sin(u * 4.2 + p.i * 1.7 + phase);
    const slope = u => amp * 4.2 * Math.cos(u * 4.2 + p.i * 1.7 + phase);
    let d = "";
    for (let k = 0; k < n; k++) {
      const a = back ? 1 - k / n : k / n, b = back ? 1 - (k + 1) / n : (k + 1) / n, t = (b - a) / 3;
      if (!k) d = `${back ? "L" : "M"}${f(a * p.w)} ${f(at(a))}`;
      d += `C${f((a + t) * p.w)} ${f(at(a) + slope(a) * t)} ${f((b - t) * p.w)} ${f(at(b) - slope(b) * t)} ${f(b * p.w)} ${f(at(b))}`;
    }
    return d;
  }

  // The edges turn slowly with the scroll and rest when it rests.
  function drawWork(all) {
    for (const p of panels) {
      const r = p.box.getBoundingClientRect();
      if (all !== true && (r.bottom < -200 || r.top > innerHeight + 200)) continue;
      const phase = still.matches ? 0 : (r.top / innerHeight) * 0.9;
      const crest = edge(p, p.top, phase);
      p.crest.setAttribute("d", crest);
      p.cut.setAttribute("d", crest + edge(p, p.top + p.h, phase + 0.8, true) + "Z");
    }
  }

  function fitWork() {
    for (const p of panels) {
      p.w = p.box.clientWidth;
      p.h = p.w * (p.w < 500 ? 0.95 : 0.56);
      let size = p.w * (p.w < 500 ? 0.21 : 0.155);
      ruler.textContent = p.title;
      ruler.style.fontSize = size + "px";
      let lo = 50, hi = 150;
      ruler.style.fontVariationSettings = `"wdth" 50`;
      const least = ruler.getComputedTextLength();
      if (least > p.w * 0.9) { size *= p.w * 0.9 / least; hi = lo; }
      else for (let k = 0; k < 9; k++) {
        const mid = (lo + hi) / 2;
        ruler.style.fontVariationSettings = `"wdth" ${mid}`;
        if (ruler.getComputedTextLength() > p.w * 0.9) hi = mid; else lo = mid;
      }
      p.top = size * 0.8 + p.w * 0.03;
      const total = p.top + p.h + p.w * 0.02;
      p.svg.setAttribute("viewBox", `0 0 ${p.w} ${total}`);
      p.text.style.fontSize = size + "px";
      p.text.style.fontVariationSettings = `"wdth" ${lo}`;
      p.text.setAttribute("dy", size * 0.025);
      p.group.innerHTML = `<rect width="${p.w}" height="${p.melts && !p.image ? p.top + p.h * 0.7 : total}" style="fill:${p.color}"/>`
        + `<g transform="translate(0 ${p.top})">${p.image
          ? `<image href="${p.image}" y="${p.h * 0.12}" width="${p.w}" height="${p.h * 0.95}" preserveAspectRatio="xMidYMid slice"/>`
          : p.art(p.w, p.h)}</g>`;
    }
    drawWork(true);
  }
  addEventListener("scroll", drawWork, { passive: true, signal });
  addEventListener("resize", fitWork, { signal });

  /* ---------- About ---------- */

  const skills = document.getElementById("skills");
  const skillArt = make("svg", { "aria-hidden": "true" }, skills);
  let skillRows = [];

  const time = document.getElementById("time");
  const stops = [...time.querySelectorAll("li")];
  const timeArt = make("svg", { "aria-hidden": "true" }, time);
  time.prepend(timeArt);
  const river = make("path", { fill: "none", "stroke-linecap": "round" }, timeArt);
  river.style.stroke = "var(--marigold)";
  const dots = stops.map(() => {
    const dot = make("circle", {}, timeArt);
    dot.style.fill = "var(--ultramarine)"; dot.style.stroke = "var(--marigold)";
    return dot;
  });

  function fitAbout() {
    const w = skills.clientWidth, small = w < 600;
    const room = w * (small ? 0.88 : 0.94);
    skillArt.replaceChildren();
    const d = make("defs", {}, skillArt);
    let y = w * 0.02;
    skillRows = (small ? SKILLS_TALL : SKILLS_WIDE).map((words, n) => {
      let size = w * (small ? 0.145 : 0.068);
      ruler.textContent = words;
      const measure = width => {
        ruler.style.fontSize = size + "px";
        ruler.style.fontVariationSettings = `"wdth" ${width}`;
        return ruler.getComputedTextLength();
      };
      let lo = 50, hi = 150;
      if (measure(lo) > room) size *= room / measure(lo);
      else for (let k = 0; k < 9; k++) {
        const mid = (lo + hi) / 2;
        if (measure(mid) > room) hi = mid; else lo = mid;
      }
      y += size * (n ? 1.14 : 1);
      const crest = make("path", { id: "skill" + n }, d);
      const text = make("text", { "text-anchor": "middle" }, skillArt);
      make("textPath", { href: "#skill" + n, startOffset: "50%" }, text).textContent = words;
      text.style.fill = n % 2 ? "var(--marigold)" : "var(--pink)";
      text.style.fontSize = size + "px";
      text.style.fontVariationSettings = `"wdth" ${lo}`;
      return { crest, y, w, i: n * 0.14 };
    });
    skillArt.setAttribute("viewBox", `0 0 ${w} ${y + w * 0.045}`);
    drawAbout(true);
  }

  // Five years as one stream: across the page on wide screens, down it on phones.
  function drawAbout(all) {
    const a = skills.getBoundingClientRect(), b = time.getBoundingClientRect();
    if (all !== true && (b.bottom < -200 || a.top > innerHeight + 200)) return;
    const turn = top => still.matches ? 0 : (top / innerHeight) * 0.9;
    for (const row of skillRows) row.crest.setAttribute("d", edge(row, row.y, turn(a.top)));

    const w = time.clientWidth, h = time.clientHeight, down = w <= 760, phase = turn(b.top);
    const bend = down
      ? v => 34 + 11 * Math.sin(v / 78 + phase)
      : v => 54 + w * 0.014 * Math.sin((v / w) * 6 + phase);
    const from = down ? 14 : -40, to = down ? h - 8 : w + 40, n = 90;
    let d = "";
    for (let k = 0; k <= n; k++) {
      const v = from + (to - from) * k / n, u = bend(v);
      d += `${k ? "L" : "M"}${(down ? u : v).toFixed(1)} ${(down ? v : u).toFixed(1)}`;
    }
    river.setAttribute("d", d);
    river.setAttribute("stroke-width", down ? 12 : 18);
    stops.forEach((li, k) => {
      const v = down ? li.offsetTop + 12 : li.offsetLeft + 15, u = bend(v);
      dots[k].setAttribute("cx", down ? u : v);
      dots[k].setAttribute("cy", down ? v : u);
      dots[k].setAttribute("r", down ? 10 : 15);
      dots[k].setAttribute("stroke-width", down ? 6 : 8);
      li.style.transform = down ? "" : `translateY(${(u - 54).toFixed(1)}px)`;
    });
  }
  addEventListener("scroll", drawAbout, { passive: true, signal });
  addEventListener("resize", fitAbout, { signal });

  /* ---------- Contact ---------- */

  const closing = document.getElementById("closing");
  const ribbon = document.getElementById("ribbon");
  const end = (() => {
    const art = make("svg", { "aria-hidden": "true" }, closing);
    closing.prepend(art);
    const d = make("defs", {}, art);
    const band = make("path", {}, art);
    band.style.fill = "var(--marigold)";
    const rows = [["Tell me a", "pink"], ["small idea", "marigold"]].map(([words, color], i) => {
      const crest = make("path", { id: "end" + i }, d);
      const text = make("text", { "text-anchor": "middle" }, art);
      make("textPath", { href: "#end" + i, startOffset: "50%" }, text).textContent = words;
      text.style.fill = `var(--${color})`;
      return { words, crest, text, y: 0, i: i * 0.9 + 1, w: 0 };
    });
    return { svg: art, band, rows, h: 0 };
  })();

  function drawContact() {
    const top = closing.getBoundingClientRect().top;
    if (top > innerHeight + 200 && end.drawn === end.rows[0].w) return;
    const phase = still.matches ? 0 : (top / innerHeight) * 0.9;
    end.rows.forEach(row => row.crest.setAttribute("d", edge(row, row.y, phase)));
    const low = end.rows[1];
    end.band.setAttribute("d", edge(low, low.y, phase) + edge(low, low.y + end.h, phase + 0.8, true) + "Z");
    end.drawn = end.rows[0].w;
  }

  function fitContact() {
    const w = closing.clientWidth, small = w < 600;
    let y = w * 0.03;
    for (const row of end.rows) {
      let size = small ? w * 0.27 : Math.min(w * 0.17, H * 0.27);
      const measure = width => {
        ruler.style.fontSize = size + "px";
        ruler.style.fontVariationSettings = `"wdth" ${width}`;
        return ruler.getComputedTextLength();
      };
      ruler.textContent = row.words;
      const room = w * (small ? 0.88 : 0.94);
      let lo = 50, hi = 150;
      if (measure(lo) > room) size *= room / measure(lo);
      else for (let k = 0; k < 9; k++) {
        const mid = (lo + hi) / 2;
        if (measure(mid) > room) hi = mid; else lo = mid;
      }
      y += size * 0.92;
      row.w = w; row.y = y;
      row.text.style.fontSize = size + "px";
      row.text.style.fontVariationSettings = `"wdth" ${lo}`;
      row.text.setAttribute("dy", size * 0.025);
    }
    end.h = small ? w * 0.42 : Math.max(180, w * 0.15);
    end.svg.setAttribute("viewBox", `0 0 ${w} ${y + end.h + w * 0.02}`);
    ribbon.style.top = y + "px";
    ribbon.style.height = end.h + "px";
    drawContact();
  }
  addEventListener("scroll", drawContact, { passive: true, signal });
  addEventListener("resize", fitContact, { signal });

  fit();
  fitWork();
  fitAbout();
  fitContact();
  document.fonts.load('850 100px "Anybody"').catch(() => {}).then(() => { if (signal.aborted) return; fit(); fitWork(); fitAbout(); fitContact(); wake(); });

  return () => {
    stop.abort();
    cancelAnimationFrame(frame);
    svg.replaceChildren();
    for (const p of panels) p.svg.remove();
    for (const el of [skillArt, timeArt, end.svg]) el.remove();
  };
}
