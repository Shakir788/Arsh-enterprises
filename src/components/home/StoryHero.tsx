"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { preload } from "react-dom";

/* ------------------------------------------------------------------ */
/*  Scroll-driven cinematic hero                                        */
/*  Dusk skyline -> push-in -> pull back through a window -> cards      */
/* ------------------------------------------------------------------ */

/* Plate geometry, measured from the two photos (1536 x 1024). */
const PW = 1536;
const PH = 1024;
const GLASS = { cx: 768, cy: 360, w: 766, h: 530 }; // keyed window in the room photo
const TOWER = { x: 734, y: 316, w: 74, h: 544 }; // tower cut-out inside the hero photo
const HERO_TOP = "#021240";
const ROOM_TOP = "#060f1a";
const ROOM_BOTTOM = "#2d281e";
const ROOM_LEFT = ["#22222a", "#25232b", "#292522", "#342913", "#3d291e", "#201d22", "#1b181c", "#1e1a1e"];
const ROOM_RIGHT = ["#5c370b", "#8b5c24", "#533511", "#916739", "#372418", "#2e2729", "#241f23", "#01030b"];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const win = (T: number, a: number, b: number) => clamp((T - a) / (b - a));

function bez(x1: number, y1: number, x2: number, y2: number) {
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    const cx = 3 * x1;
    const bx = 3 * (x2 - x1) - cx;
    const ax = 1 - cx - bx;
    const cy = 3 * y1;
    const by = 3 * (y2 - y1) - cy;
    const ay = 1 - cy - by;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const xt = ((ax * t + bx) * t + cx) * t - x;
      const dx = (3 * ax * t + 2 * bx) * t + cx;
      if (Math.abs(xt) < 1e-5 || Math.abs(dx) < 1e-6) break;
      t -= xt / dx;
    }
    return ((ay * t + by) * t + cy) * t;
  };
}

function monotone(xs: number[], ys: number[]) {
  const n = xs.length;
  const d: number[] = [];
  const m: number[] = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) d[i] = (ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  }
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) {
      m[i] = 0;
      m[i + 1] = 0;
      continue;
    }
    const a = m[i] / d[i];
    const b = m[i + 1] / d[i];
    const s2 = a * a + b * b;
    if (s2 > 9) {
      const k = 3 / Math.sqrt(s2);
      m[i] = k * a * d[i];
      m[i + 1] = k * b * d[i];
    }
  }
  return (x: number) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * ys[i] +
      (t3 - 2 * t2 + t) * h * m[i] +
      (-2 * t3 + 3 * t2) * ys[i + 1] +
      (t3 - t2) * h * m[i + 1]
    );
  };
}

const easePan = bez(0.45, 0.6, 0.65, 1);
const easeHead = bez(0.3, 0.15, 0.2, 1);
const easeBuild = bez(0.25, 0.75, 0.2, 1);
const easeExit = bez(0.5, 0, 0.75, 0.4);
const easePush = bez(0.45, 0, 0.55, 1);
const easeCard = bez(0.25, 0.75, 0.2, 1);
const lnSOf = monotone(
  [9.0, 9.2, 9.5, 9.8, 10.1, 10.4, 10.63, 10.8, 10.97, 11.1, 11.3],
  [1.93, 1.749, 1.526, 1.253, 0.956, 0.642, 0.358, 0.166, 0.058, 0, 0]
);

const CARDS = [
  {
    title: "Invisible Grills",
    sub: "Safety without blocking the view",
    detail: "Marine-grade SS 316 wire with aluminium ferrules for precision tensioning. Keeps balconies and windows safe for children, pets and elderly family members, without blocking your view.",
    href: "/services/invisible-grills",
    img: "/images/services/invisible-grills.webp",
  },
  {
    title: "Mosquito Nets",
    sub: "Custom fit, fresh air without insects",
    detail: "Standard, pleated and sliding window nets, custom-fitted to your exact window or door, so fresh air comes in and insects stay out.",
    href: "/services/mosquito-nets",
    img: "/images/services/mosquito-nets.webp",
  },
  {
    title: "Honeycomb Nets",
    sub: "Premium mesh, seamless fold",
    detail: "Premium honeycomb mesh with a seamless fold. A neat, modern net for doors and large openings.",
    href: "/services/mosquito-nets",
    img: "/images/services/honeycomb-nets.webp",
  },
  {
    title: "PVC Folding Doors",
    sub: "Smart partitions for flexible spaces",
    detail: "Smart partitions for flexible spaces. Fold them open when you want the room wide, close them when you need privacy.",
    href: "/services/pvc-doors",
    img: "/images/services/pvc-doors.webp",
  },
];

const PHONE_EXTRA = 4.6; // extra scroll (reel seconds) for the phone card stack
const CARD_START = 13.0;
const CARD_GAP = 1.15;

const WHATSAPP_URL =
  "https://wa.me/918755620718?text=Hi%2C%20I%27d%20like%20a%20free%20measurement%20for%20my%20home.";

const layerCls = "absolute left-0 top-0 origin-top-left will-change-transform";

export default function StoryHero() {
  const storyRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const plateRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const towerRef = useRef<HTMLDivElement>(null);
  const towerPlateRef = useRef<HTMLDivElement>(null);
  const scriptRef = useRef<HTMLDivElement>(null);
  const scriptTextRef = useRef<HTMLSpanElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
  const roomRef = useRef<HTMLCanvasElement>(null);
  const roomImgRef = useRef<HTMLImageElement>(null);
  const buildRef = useRef<HTMLDivElement>(null);
  const paraRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const bridgeRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const pcardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const endHintRef = useRef<HTMLDivElement>(null);
  const finaleRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(-1);

  useEffect(() => {
    CARDS.forEach((c) => preload(c.img, { as: "image" }));
  }, []);
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  useEffect(() => {
    const story = storyRef.current;
    const stage = stageRef.current;
    const view = viewRef.current;
    const plate = plateRef.current;
    const head = headRef.current;
    const word = wordRef.current;
    const tower = towerRef.current;
    const towerPlate = towerPlateRef.current;
    const script = scriptRef.current;
    const scriptText = scriptTextRef.current;
    const shade = shadeRef.current;
    const room = roomRef.current;
    const roomImg = roomImgRef.current;
    const build = buildRef.current;
    const para = paraRef.current;
    const hint = hintRef.current;
    const stats = statsRef.current;
    const bridge = bridgeRef.current;
    const backdrop = backdropRef.current;
    const pcards = pcardRefs.current.filter((c): c is HTMLDivElement => c !== null);
    const endHint = endHintRef.current;
    const finale = finaleRef.current;
    const cards = cardRefs.current.filter(
      (c): c is HTMLAnchorElement => c !== null
    );
    if (
      !story || !stage || !view || !plate || !head || !word ||
      !tower || !towerPlate || !script || !scriptText || !shade || !room || !roomImg ||
      !build || !para || !hint || !stats || !bridge || !backdrop || !endHint || !finale || cards.length < 4 || pcards.length < 4
    ) {
      return;
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    type CardPos = { x: number; y: number; w: number; side: "l" | "r"; row: 0 | 1 };
    const L = {
      W: 0, H: 0, s: 1, phone: false, sc: 1, ox: 0, oy: 0,
      gx: 0, gy: 0, gw: 0, gh: 0, sEnd: 1, gyEnd: 0, range: 6.6,
      cards: [] as CardPos[],
      dpr: 1,
    };

    const fit = (el: HTMLElement, target: number) => {
      el.style.fontSize = "100px";
      const w = el.getBoundingClientRect().width || 1;
      const fs = (100 * target) / w;
      el.style.fontSize = `${fs}px`;
      return fs;
    };

    /* The room is painted on a screen-sized canvas: phones fail to render
       one huge scaled-up HTML layer and show only pieces of it. */
    const ctx = room.getContext("2d");
    let roomKey = "";
    const drawRoom = (S: number, gy: number) => {
      const ready = roomImg.complete && roomImg.naturalWidth > 0;
      const key = `${S}|${gy}|${ready}`;
      if (!ctx || !ready || key === roomKey) return;
      roomKey = key;
      const { dpr, sc, gx, ox, oy } = L;
      const pw = PW * sc;
      const ph = PH * sc;
      const far = 4000;
      const fill = (x: number, y: number, w: number, h: number, style: string | CanvasGradient) => {
        ctx.fillStyle = style;
        ctx.fillRect(x, y, w, h);
      };
      const vertical = (y: number, h: number, colors: string[]) => {
        const g = ctx.createLinearGradient(0, y, 0, y + h);
        colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
        return g;
      };

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, room.width, room.height);
      ctx.setTransform(dpr * S, 0, 0, dpr * S, dpr * (gx - S * (gx - ox)), dpr * (gy - S * (L.gy - oy)));

      fill(-far, -far, pw + 2 * far, far + 1, ROOM_TOP);
      const floor = ctx.createLinearGradient(0, ph, 0, ph + 700);
      floor.addColorStop(0, ROOM_BOTTOM);
      floor.addColorStop(1, "#14110d");
      fill(-far, ph - 1, pw + 2 * far, far, floor);
      fill(-far, 0, far + 1, ph, vertical(0, ph, ROOM_LEFT));
      fill(pw - 1, 0, far, ph, vertical(0, ph, ROOM_RIGHT));

      const lw = Math.max(0.8, 1.1 * sc);
      const right = (GLASS.cx + GLASS.w / 2) * sc;
      for (let x = (GLASS.cx - GLASS.w / 2) * sc; x < right; x += 12 * sc) {
        fill(x, (GLASS.cy - GLASS.h / 2) * sc, lw, GLASS.h * sc, "rgba(232,238,250,0.55)");
      }
      ctx.drawImage(roomImg, 0, 0, pw, ph);
    };

    const layout = () => {
      const W = document.documentElement.clientWidth;
      const H = stage.clientHeight;
      const phone = W < 768 || H > 1.15 * W;
      const s = phone
        ? Math.min(W / 390, H / 700, 1.9)
        : clamp(Math.min(W / 1440, H / 900), 0.62, 1.35);
      stage.style.setProperty("--s", String(s));
      const range = 6.6 + (phone ? PHONE_EXTRA : 0);
      L.range = range;
      story.style.height = `${H + 3.4 * H * (range / 6.6)}px`;

      const sc = Math.max(W / PW, H / PH);
      const pw = PW * sc;
      const ph = PH * sc;
      const ox = (W - pw) / 2;
      const oy = (H - ph) / 2;
      const gx = ox + GLASS.cx * sc;
      const gy = oy + GLASS.cy * sc;
      const gw = GLASS.w * sc;
      const gh = GLASS.h * sc;

      Object.assign(L, { W, H, s, phone, sc, ox, oy, gx, gy, gw, gh });

      for (const el of [view, tower]) {
        el.style.width = `${W}px`;
        el.style.height = `${H}px`;
      }
      for (const el of [plate, towerPlate]) {
        el.style.left = `${ox}px`;
        el.style.top = `${oy}px`;
        el.style.width = `${pw}px`;
        el.style.height = `${ph}px`;
      }
      L.dpr = Math.min(window.devicePixelRatio || 1, 2);
      room.width = Math.round(W * L.dpr);
      room.height = Math.round(H * L.dpr);
      roomKey = "";

      /* Headline: "VIEW" (behind the tower), script and kicker (in front) */
      const wordW = phone ? W - 40 * s : Math.min(W * 0.6, H * 1.55);
      const fs = fit(word, wordW);
      const wordLeft = (W - wordW) / 2;
      const scriptW = phone ? Math.min(W * 0.7, 300 * s) : wordW * 0.6;
      const f = fit(scriptText, scriptW);

      /* Copy block sizing (set first so we can measure it) */
      build.style.setProperty("--bt", `${phone ? Math.max(28, 34 * s) : Math.min(Math.max(30, 50 * s), H * 0.056)}px`);
      const ghost = build.querySelector<HTMLElement>(".sh-ghost");
      if (ghost) ghost.style.display = phone ? "none" : "inline-flex";
      stats.style.display = phone ? "none" : "flex";
      stats.style.left = `${(W * 93) / 1418}px`;
      stats.style.bottom = `${Math.max(24, H * 0.05)}px`;
      build.style.cssText += phone
        ? `;left:${20 * s}px;top:84px;right:auto`
        : `;left:${(W * 93) / 1418}px;top:${Math.max(112, H * 0.145)}px;right:auto`;

      let capTop: number;
      let scriptTextTop: number;
      if (phone) {
        scriptTextTop = 84 + build.offsetHeight + 40 * s;
        capTop = scriptTextTop + 0.98 * f;
      } else {
        capTop = H * 0.47;
        scriptTextTop = capTop - 0.98 * f;
        const buildBottom = parseFloat(build.style.top) + build.offsetHeight;
        if (scriptTextTop < buildBottom + 18) {
          scriptTextTop = buildBottom + 18;
          capTop = scriptTextTop + 0.98 * f;
        }
      }
      word.parentElement!.style.top = `${capTop - 0.1365 * fs}px`;
      script.style.top = `${scriptTextTop - scriptText.offsetTop}px`;
      script.style.left = `${wordLeft}px`;
      {
        const kicker = script.querySelector<HTMLElement>("p");
        if (kicker) {
          const buildBottom = parseFloat(build.style.top) + build.offsetHeight;
          const kickerTop = scriptTextTop - scriptText.offsetTop;
          kicker.style.visibility = buildBottom + 10 > kickerTop ? "hidden" : "visible";
        }
      }

      /* Paragraph */
      para.style.cssText += phone
        ? `;left:${20 * s}px;right:${20 * s}px;top:auto;bottom:${H * 0.045}px;text-align:left`
        : `;right:${(W * 68) / 1418}px;top:${Math.max(112, H * 0.145) + 8}px;left:auto;bottom:auto;text-align:left`;
      para.dataset.phone = phone ? "1" : "0";
      shade.style.display = phone ? "block" : "none";

      /* Cards */
      const setCs = (cs: number) =>
        cards.forEach((c) => c.style.setProperty("--cs", String(cs)));
      const gap = phone ? 10 * s : 12 * s;
      let cs = s;
      let cw = 266 * s;
      if (phone) {
        cw = Math.min(266 * s * 0.9, (W - 32 * s - gap) / 2);
        cs = cw / 266;
      }
      setCs(cs);
      let h = cards[0].offsetHeight;
      const top = 96;
      const bottom = H - (phone ? Math.max(16 * s, 92) : 12 * s);
      {
        let guard = 0;
        let phF = 1;
        const limit = phone ? 0.46 * H : bottom - top;
        const minCs = phone ? 0.45 : s * 0.5;
        cards.forEach((c) => c.style.setProperty("--ph", "1"));
        while (2 * h + gap > limit && guard++ < 30) {
          if (cs > minCs) {
            cs *= 0.94;
            setCs(cs);
          } else if (phF > 0.45) {
            phF -= 0.08;
            cards.forEach((c) => c.style.setProperty("--ph", String(phF)));
          } else {
            break;
          }
          h = cards[0].offsetHeight;
        }
        cw = 266 * cs;
      }
      const maxH = Math.max(...cards.map((c) => c.offsetHeight));
      h = maxH;

      let pos: CardPos[];
      if (phone) {
        const y2 = bottom - h;
        const y1 = y2 - h - gap;
        const x1 = (W - 2 * cw - gap) / 2;
        const x2 = x1 + cw + gap;
        pos = [
          { x: x1, y: y1, w: cw, side: "l", row: 0 },
          { x: x2, y: y1, w: cw, side: "r", row: 0 },
          { x: x1, y: y2, w: cw, side: "l", row: 1 },
          { x: x2, y: y2, w: cw, side: "r", row: 1 },
        ];
      } else {
        const y1 = Math.min(Math.max(top, (H * 195) / 998), bottom - 2 * h - gap);
        const y2 = Math.max(Math.min(bottom - h, (H * 581) / 998), y1 + h + gap);
        pos = [
          { x: (W * 79) / 1418, y: y1, w: cw, side: "l", row: 0 },
          { x: (W * (1351 - 12)) / 1418 - cw, y: y1, w: cw, side: "r", row: 0 },
          { x: (W * 212) / 1418, y: y2, w: cw, side: "l", row: 1 },
          { x: (W * (1221 - 12)) / 1418 - cw, y: y2, w: cw, side: "r", row: 1 },
        ];
      }
      L.cards = pos;

      /* Final window position / scale */
      L.sEnd = phone ? Math.min(1, (1.04 * W) / gw) : 1;
      L.gyEnd = gy;
      if (phone) {
        const minGy = 90 + 10 * s + (gh * L.sEnd) / 2;
        L.gyEnd = Math.max(minGy, H * 0.48);
      }
      cards.forEach((c) => {
        c.style.display = phone ? "none" : "block";
      });
      pcards.forEach((c) => {
        c.style.display = phone ? "block" : "none";
        c.style.left = "12px";
        c.style.top = "76px";
        c.style.width = `${W - 24}px`;
        c.style.height = `${H - 76 - 14}px`;
      });
      backdrop.style.display = phone ? "block" : "none";
      endHint.style.display = phone ? "flex" : "none";
    };

    /* ------------------------------ render loop ------------------------------ */
    let raf = 0;
    let last = performance.now();
    let t0 = 0;
    let started = reduce;
    let pCur = 0;

    const put = (el: HTMLElement, prop: "visibility" | "pointerEvents", v: string) => {
      if (el.style[prop] !== v) el.style[prop] = v;
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!L.W) return;
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;

      const I = reduce ? 99 : started ? (now - t0) / 1000 : -1;
      const Ic = Math.max(I, 0);
      const rect = story.getBoundingClientRect();
      const pT = clamp(-rect.top / Math.max(1, rect.height - L.H));
      if (reduce) {
        pCur = pT;
      } else {
        pCur += (pT - pCur) * (1 - Math.exp(-dt / 0.187));
        if (Math.abs(pT - pCur) < 1e-4) pCur = pT;
      }
      const T = reduce ? (pCur < 0.5 ? 6 : L.phone ? 17.9 : 14) : 6.8 + pCur * L.range;
      const { W, H, s } = L;

      /* intro */
      const panE = easePan(win(Ic, 0, 2.6));
      const panY = lerp(0.355 * H, 0, panE);
      const panS = lerp(1.13, 1, panE);
      const headP = I < 0 ? 0 : easeHead(win(I, 2.6, 4.5));
      const scriptP = I < 0 ? 0 : easeHead(win(I, 2.75, 4.65));
      const buildP = I < 0 ? 0 : easeBuild(win(I, 5.2, 6.0));

      /* scroll */
      const exS = easeExit(win(T, 6.82, 7.25));
      const exH = easeExit(win(T, 7.0, 7.42));
      const exB = easeExit(win(T, 6.85, 7.35));
      const push = easePush(win(T, 7.5, 8.35));
      const lnS = T <= 9 ? 1.93 : lnSOf(T);
      const q = clamp(1 - lnS / 1.93);
      const S = Math.exp(lnS) * Math.pow(L.sEnd, q);
      const gy = lerp(L.gy, L.gyEnd, q);

      const gw = L.gw * S;
      const gh = L.gh * S;
      const x0 = Math.max(0, L.gx - gw / 2);
      const x1 = Math.min(W, L.gx + gw / 2);
      const y0 = Math.max(0, gy - gh / 2);
      const y1 = Math.min(H, gy + gh / 2);
      const rw = Math.max(1, x1 - x0);
      const rh = Math.max(1, y1 - y0);
      const rcx = (x0 + x1) / 2;
      const rcy = (y0 + y1) / 2;
      const kc = Math.max(rw / W, rh / H);
      const pz = 1 + 0.3 * push * (1 - q);

      /* Phone: shrink and lift the city so the whole skyline sits in the window */
      const m = L.phone ? q : 0;
      const kv = lerp(kc, Math.max(rw / (PW * L.sc), (rh / H) * 1.5), m);
      const cy = lerp(rcy, y1 - 0.14 * rh - 0.36 * H * kv, m);

      const vt = `translate(${rcx}px, ${y1}px) scale(${pz}) translate(${-rcx}px, ${-y1}px) translate(${rcx}px, ${cy + panY}px) scale(${kv * panS}) translate(${-W / 2}px, ${-H / 2}px)`;
      view.style.transform = vt;
      tower.style.transform = vt;

      head.style.opacity = String(1 - exH);
      head.style.transform = `translateY(${lerp(0.62 * H, 0, headP) + panY + 25 * s * exH}px)`;
      script.style.opacity = String(1 - exS);
      script.style.transform = `translateY(${lerp(0.62 * H, 0, scriptP) + panY + 25 * s * exS}px)`;

      const bo = buildP * (1 - exB);
      const by = lerp(18 * s, 0, buildP) + 25 * s * exB;
      for (const el of [build, para, hint, shade, stats]) {
        el.style.opacity = String(bo);
        el.style.transform = el === shade ? "none" : `translateY(${by}px)`;
        put(el, "visibility", bo > 0.002 ? "visible" : "hidden");
        put(el, "pointerEvents", el !== shade && bo > 0.6 ? "auto" : "none");
      }

      bridge.style.opacity = L.phone ? "0" : String(win(T, 11.6, 13.4));
      endHint.style.opacity = String(win(T, 12.0, 12.6) * (1 - win(T, CARD_START, CARD_START + 0.5)));
      finale.style.opacity = L.phone ? String(win(T, 11.3, 12.2) * (1 - win(T, CARD_START, CARD_START + 0.5))) : "0";
      if (L.phone) {
        backdrop.style.opacity = String(win(T, CARD_START, CARD_START + 0.9));
        pcards.forEach((el, i) => {
          const a = CARD_START + i * CARD_GAP;
          const t = easeCard(win(T, a, a + 0.9));
          const n = i < 3 ? easeCard(win(T, a + CARD_GAP, a + CARD_GAP + 0.9)) : 0;
          put(el, "visibility", t > 0.001 ? "visible" : "hidden");
          el.style.transform = `translate3d(0, ${lerp(H, 0, t)}px, 0) scale(${1 - 0.05 * n})`;
          el.style.opacity = String(1 - 0.45 * n);
          put(el, "pointerEvents", t > 0.95 && n < 0.5 ? "auto" : "none");
        });
      }

      /* room */
      const roomOn = T >= 8.98;
      room.style.visibility = roomOn ? "visible" : "hidden";
      if (roomOn) {
        drawRoom(S, gy);
      }

      /* cards */
      L.cards.forEach((c, i) => {
        const el = cards[i];
        const a = c.row === 0 ? 11.25 : 11.55;
        const b = c.row === 0 ? 13.1 : 13.3;
        const t = easeCard(win(T, a, b));
        const startX = c.side === "l" ? -(c.x + c.w + 40) : W + 40;
        put(el, "visibility", t > 0.001 ? "visible" : "hidden");
        el.style.transform = `translate3d(${lerp(startX, c.x, t)}px, ${c.y}px, 0)`;
        put(el, "pointerEvents", t > 0.95 ? "auto" : "none");
      });
    };

    layout();
    raf = requestAnimationFrame(frame);

    const begin = () => {
      if (started) return;
      started = true;
      t0 = performance.now();
    };
    const failsafe = window.setTimeout(begin, 3500);
    document.fonts.ready.then(() => {
      layout();
      begin();
    });

    const onResize = () => layout();
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(failsafe);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const csPx = (n: number) => `calc(${n}px * var(--cs))`;
  const sPx = (n: number, floor: number) => `max(${floor}px, calc(${n}px * var(--s)))`;

  return (
    <>
    <section ref={storyRef} id="top" style={{ height: "440vh" }} className="relative">
      <div
        ref={stageRef}
        className="sticky top-0 w-full overflow-hidden"
        style={{ height: "100svh", background: "#0f1838", ["--s" as string]: 1, ["--cs" as string]: 1 }}
      >
        {/* 1. View: the hero photo (extended upward so the pan never shows an edge) */}
        <div ref={viewRef} className={layerCls}>
          <div ref={plateRef} className="absolute">
            <div className="absolute left-0 w-full" style={{ bottom: "100%", height: "100%", background: HERO_TOP }} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/story/hero.webp"
              alt=""
              draggable={false}
              decoding="async"
              className="block h-full w-full select-none"
            />
          </div>
        </div>

        {/* 2. Headline word, sits behind the tower */}
        <div ref={headRef} className="absolute left-0 top-0 w-full will-change-transform">
          <div className="absolute left-0 w-full text-center">
            <span
              ref={wordRef}
              className="inline-block select-none whitespace-nowrap text-white"
              style={{
                fontFamily: "var(--font-body), system-ui, sans-serif",
                fontWeight: 200,
                lineHeight: 1,
                letterSpacing: "0.04em",
                paddingLeft: "0.04em",
              }}
            >
              VIEW
            </span>
          </div>
        </div>

        {/* 3. Tower cut-out, in front of the headline */}
        <div ref={towerRef} className={`${layerCls} pointer-events-none`}>
          <div ref={towerPlateRef} className="absolute">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/story/tower.webp"
              alt=""
              draggable={false}
              decoding="async"
              className="absolute block select-none"
              style={{
                left: `${(TOWER.x / PW) * 100}%`,
                top: `${(TOWER.y / PH) * 100}%`,
                width: `${(TOWER.w / PW) * 100}%`,
                height: `${(TOWER.h / PH) * 100}%`,
              }}
            />
          </div>
        </div>

        {/* 4. Script line + kicker, in front of the tower */}
        <div ref={scriptRef} className="pointer-events-none absolute left-0 top-0 will-change-transform">
          <p
            className="mb-3 flex items-center gap-3 whitespace-nowrap text-accent-gold"
            style={{ fontSize: sPx(12, 11), letterSpacing: "0.25em", fontWeight: 500 }}
          >
            <span className="h-px w-8 bg-accent-gold" />
            PROTECT YOUR HOME
          </p>
          <span
            ref={scriptTextRef}
            className="shimmer-text inline-block whitespace-nowrap font-display italic"
            style={{ lineHeight: 1 }}
          >
            Without Compromising the
          </span>
        </div>

        {/* 5. Bottom scrim (phones only) */}
        <div
          ref={shadeRef}
          className="pointer-events-none absolute inset-x-0 bottom-0"
          style={{ height: "34%", background: "linear-gradient(to top, rgba(15,10,40,.7), transparent)", display: "none" }}
        />

        {/* 6. Room photo (window keyed to transparent) with the grill wires behind it */}
        <canvas
          ref={roomRef}
          className="pointer-events-none absolute inset-0 h-full w-full"
          style={{ visibility: "hidden" }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={roomImgRef} src="/images/story/room.webp" alt="" className="hidden" />

        {/* Fade into the site background so the next section blends in */}
        <div
          ref={bridgeRef}
          className="pointer-events-none absolute inset-x-0 bottom-0"
          style={{
            opacity: 0,
            height: "26%",
            background:
              "linear-gradient(to top, #11191d 0%, rgba(17,25,29,.9) 35%, rgba(17,25,29,0) 100%)",
          }}
        />

        {/* 7. Intro copy block (left) */}
        <div ref={buildRef} className="absolute" style={{ opacity: 0 }}>
          <p
            className="text-white"
            style={{
              fontFamily: "var(--font-body), system-ui, sans-serif",
              fontWeight: 300,
              lineHeight: 1.04,
              letterSpacing: "-0.015em",
              fontSize: "var(--bt, 56px)",
            }}
          >
            Marine-Grade
            <br />
            <span className="text-white/65">Protection.</span>
          </p>
          <div className="mt-7 flex flex-wrap items-center" style={{ gap: sPx(14, 10) }}>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="gold-gradient inline-block rounded-sm font-semibold text-background"
              style={{ fontSize: sPx(14, 12), padding: `${sPx(15, 11)} ${sPx(30, 20)}` }}
            >
              Get Free Measurement
            </a>
            <Link
              href="/gallery"
              className="sh-ghost items-center rounded-sm border border-white/25 font-medium text-white backdrop-blur-sm transition-colors duration-300 hover:border-accent-gold hover:bg-white/5"
              style={{
                display: "inline-flex",
                gap: sPx(12, 8),
                fontSize: sPx(14, 12),
                padding: `${sPx(11, 8)} ${sPx(22, 14)} ${sPx(11, 8)} ${sPx(12, 8)}`,
              }}
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90">
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                  <path d="M3 1.5v9l7.5-4.5z" fill="#0b1114" />
                </svg>
              </span>
              Watch Our Work
            </Link>
          </div>
        </div>

        {/* 8. Paragraph (right) */}
        <div
          ref={paraRef}
          className="absolute max-w-[26rem] text-white/85"
          style={{
            opacity: 0,
            fontFamily: "var(--font-body), system-ui, sans-serif",
            fontWeight: 300,
            lineHeight: 1.65,
            fontSize: sPx(16, 13),
          }}
        >
          <span className="mb-4 block h-px w-12 bg-accent-gold" />
          Marine-grade SS 316 invisible grills, mosquito nets &amp; PVC folding
          doors — trusted by 1000+ homes and businesses across Mumbai &amp; Thane.
        </div>

        {/* trust strip (bottom left) */}
        <div
          ref={statsRef}
          className="glass-panel absolute items-center whitespace-nowrap"
          style={{
            opacity: 0,
            display: "flex",
            background: "rgba(11,17,20,.5)",
            backdropFilter: "blur(10px)",
            gap: sPx(22, 14),
            padding: `${sPx(12, 9)} ${sPx(24, 16)}`,
            fontFamily: "var(--font-body), system-ui, sans-serif",
          }}
        >
          {[
            ["6+", "Years"],
            ["1000+", "Clients"],
            ["SS 316", "Marine Grade"],
          ].map(([n, l], i) => (
            <div key={l} className="flex items-center" style={{ gap: sPx(22, 14) }}>
              {i > 0 && <span className="h-7 w-px bg-white/15" />}
              <div className="text-center">
                <p
                  className={`font-display font-semibold ${i === 2 ? "text-accent-gold" : "text-white"}`}
                  style={{ fontSize: sPx(20, 16) }}
                >
                  {n}
                </p>
                <p className="mt-0.5 text-white/60" style={{ fontSize: sPx(11, 10) }}>
                  {l}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* scroll hint (bottom right) */}
        <div
          ref={hintRef}
          className="pointer-events-none absolute bottom-8 right-10 hidden flex-col items-center gap-2 md:flex"
          style={{ opacity: 0 }}
        >
          <span className="text-xs tracking-widest text-white/70">SCROLL</span>
          <span className="block h-10 w-px bg-accent-gold/80" />
        </div>

        {/* Phone: full-screen cards that stack up one after another, tap to open */}
        <div
          ref={backdropRef}
          className="pointer-events-none absolute inset-0"
          style={{ opacity: 0, background: "#11191d", display: "none" }}
        />
        {CARDS.map((c, i) => {
          const isOpen = open === i;
          return (
            <div
              key={`phone-${c.title}`}
              ref={(el) => {
                pcardRefs.current[i] = el;
              }}
              className="absolute origin-top overflow-hidden rounded-3xl border border-accent-gold/20 will-change-transform"
              style={{
                display: "none",
                visibility: "hidden",
                backgroundImage: `url(${c.img}), linear-gradient(135deg,#2a2650,#c98a52)`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                aria-label={`${c.title} details`}
                onClick={() => setOpen(isOpen ? -1 : i)}
                className="absolute inset-0 h-full w-full"
              >
                <span
                  className="absolute inset-0 transition-all duration-500"
                  style={{
                    background: isOpen
                      ? "linear-gradient(to top, rgba(8,12,22,.96) 20%, rgba(8,12,22,.62) 68%, rgba(8,12,22,.3))"
                      : "linear-gradient(to top, rgba(8,12,22,.9) 0%, rgba(8,12,22,.15) 55%, transparent)",
                  }}
                />
              </button>

              <div className="pointer-events-none absolute inset-x-0 bottom-0 p-5">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium tracking-[0.25em] text-accent-gold">
                      {String(i + 1).padStart(2, "0")} / 04
                    </p>
                    <h3 className="mt-1 font-display text-3xl leading-tight text-white">
                      {c.title}
                    </h3>
                    <p className="mt-1 text-sm text-white/75">{c.sub}</p>
                  </div>
                  <span
                    aria-hidden="true"
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/40 bg-black/30 text-2xl font-light text-white transition-transform duration-300 ${isOpen ? "rotate-45" : ""}`}
                  >
                    +
                  </span>
                </div>

                <div
                  className="grid transition-[grid-template-rows] duration-500 ease-out"
                  style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
                >
                  <div className="overflow-hidden">
                    <div className="pointer-events-auto pt-5">
                      <p className="text-[15px] leading-relaxed text-white/85">{c.detail}</p>
                      <div className="mt-5 flex gap-3">
                        <Link
                          href={c.href}
                          className="gold-gradient flex-1 rounded-sm py-3.5 text-center text-sm font-semibold text-background"
                        >
                          Know More
                        </Link>
                        <a
                          href={WHATSAPP_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 rounded-sm border border-white/35 py-3.5 text-center text-sm font-medium text-white"
                        >
                          Free Measurement
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* 9. Service cards (desktop) */}
        {CARDS.map((c, i) => (
          <Link
            key={c.title}
            href={c.href}
            ref={(el) => {
              cardRefs.current[i] = el;
            }}
            className="absolute left-0 top-0 block max-md:hidden! origin-top-left bg-white"
            style={{
              visibility: "hidden",
              width: csPx(266),
              borderRadius: csPx(24),
              padding: `${csPx(12)} ${csPx(12)} ${csPx(18)}`,
              boxShadow: `0 ${csPx(14)} ${csPx(40)} rgba(8,10,40,.35)`,
            }}
          >
            <div
              style={{
                height: `calc(150px * var(--cs) * var(--ph, 1))`,
                borderRadius: csPx(18),
                backgroundImage: `url(${c.img}), linear-gradient(135deg,#2a2650,#c98a52)`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            />
            <div style={{ padding: `${csPx(10)} ${csPx(6)} 0` }}>
              <p
                className="font-medium text-[#24233a]"
                style={{ fontSize: `max(13px, ${csPx(15)})`, fontFamily: "var(--font-body), system-ui, sans-serif" }}
              >
                {c.title}
              </p>
              <p
                className="text-[#8d8ca0]"
                style={{ marginTop: csPx(3), fontSize: `max(11px, ${csPx(12.5)})`, fontFamily: "var(--font-body), system-ui, sans-serif" }}
              >
                {c.sub}
              </p>
              <p
                className="font-semibold text-[#a9742a]"
                style={{ marginTop: csPx(12), fontSize: `max(11px, ${csPx(12)})`, letterSpacing: "0.14em", fontFamily: "var(--font-body), system-ui, sans-serif" }}
              >
                EXPLORE &rarr;
              </p>
            </div>
          </Link>
        ))}

        {/* Phone only: headline and trust numbers around the finished room */}
        <div ref={finaleRef} className="pointer-events-none absolute inset-0 md:hidden" style={{ opacity: 0 }}>
          <div className="absolute inset-x-0 top-[76px] px-5 text-center">
            <p className="text-[11px] font-medium tracking-[0.25em] text-accent-gold">INVISIBLE GRILLS</p>
            <p className="mt-2 font-display text-[min(30px,3.9svh)] leading-tight text-white">
              Safety you can&apos;t see.
              <br />
              <span className="italic text-accent-gold">A view you keep.</span>
            </p>
          </div>
          <div className="absolute inset-x-4 bottom-24 flex justify-around rounded-2xl border border-accent-gold/20 bg-black/55 py-3 text-center">
            {[["6+", "Years"], ["1000+", "Clients"], ["SS 316", "Marine Grade"]].map(([n, l]) => (
              <div key={l}>
                <p className="font-display text-xl font-semibold text-white">{n}</p>
                <p className="mt-0.5 text-[11px] text-white/65">{l}</p>
              </div>
            ))}
          </div>
        </div>

        <div
          ref={endHintRef}
          className="pointer-events-none absolute inset-x-0 bottom-8 flex-col items-center gap-2"
          style={{ opacity: 0, display: "none" }}
        >
          <span className="text-xs tracking-[0.25em] text-white/80">OUR SOLUTIONS</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#c89a4a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </div>

      </div>
    </section>
    </>
  );
}