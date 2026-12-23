// Uniforms: colour palettes, helmet options and special kits per save, reading the
// note shorthand ("Teal-White-Black", "Green/Yellow-Green-Green"), writing labels,
// and drawing a kit as SVG (our own simple drawing, no team logos).
(function (root) {
  "use strict";

  // A kit is { h: helmet option name, j, p, s: palette names, special?: special id }.
  // A save's uniform config:
  //   order:    which parts the shorthand lists, e.g. ["j","p","s"] or ["h","j","p"]
  //   helmet:   default helmet option name
  //   socks:    sock colour used when the shorthand has none (default: same as the pants)
  //   helmets:  { name: { base, accent?, logo: "mark"|"wings"|"O"|"plain", mask?, stripe?: [names] (centre stripe),
  //              stripeW?: [front-view width of each stripe], hidden? (only in ready-made kits),
  //              plate?: [names] (small coloured plate above the facemask),
  //              accentChrome? (the wings shine like chrome in their accent colour) } }
  //   palette:  { name: "#hex" | { hex, num?, outline?, outlineWidth?, outline2?, trim? (collar and cuffs),
  //              cuff? ("none" = plain sleeves), yoke? (shoulder colour), piping? (edge of collar and cuffs),
  //              collar? ("v"), sleeveEdge? (thin line at the sleeve ends), parts? (which chips offer it),
  //              numShadow? (offset shadow behind the number), side? (side panels),
  //              word?: [text, colour] (lettering above the number), fade? (jersey fades to this
  //              colour at the hem), hoops?: [[name, height]] (sock bands from the top),
  //              stripe?: [names], pattern?, speckle? (paint-splatter colour on jersey and pants),
  //              numSheen? (colour glinting across the number), sockDefault? (socks worn with these
  //              pants unless picked), hidden? } }
  //   chipsFirst: { part: [names] } chips to show first for a part; the rest keep palette order
  //   specials: [{ id, name, aliases?, kit }]

  const JAGS = {
    order: ["j", "p", "s"],
    helmet: "Black",
    helmets: {
      Black: { base: "Black", logo: "plain" },
      White: { base: "White", logo: "plain", mask: "Black" },
      Teal: { base: "Teal", logo: "plain", mask: "Gold" },
    },
    palette: {
      Teal: { hex: "#046778", trim: "Black" },
      White: { hex: "#FFFFFF", num: "Black", trim: "Black" },
      Black: { hex: "#101820", num: "White", trim: "Teal" },
      Gold: { hex: "#AD9A5A", hidden: true },
      "Throwback Teal": { hex: "#046882", num: "White", outline: "Gold", outline2: "Black", trim: "Black", piping: "Gold", hidden: true },
      "Throwback White": { hex: "#FFFFFF", stripe: ["Teal", "Gold", "Black"], hidden: true },
      Cream: { hex: "#EFE6D2", num: "Black", outline: "Teal", outlineWidth: 3, trim: "Teal", hidden: true },
      "Rivals Black": { hex: "#15191C", pattern: true, stripe: ["Teal"], hidden: true },
    },
    specials: [
      { id: "throwback", name: "Throwback", aliases: ["throwbacks"], kit: { h: "Black", j: "Throwback Teal", p: "Throwback White", s: "White" } },
      { id: "rivals", name: "Rivals", aliases: ["rivalry"], kit: { h: "Teal", j: "Cream", p: "Rivals Black", s: "Cream" } },
      { id: "all-black", name: "All Black", kit: { h: "Black", j: "Black", p: "Black", s: "Black" } },
      { id: "whiteout", name: "Whiteout", kit: { h: "White", j: "White", p: "White", s: "White" } },
    ],
  };

  const OREGON = {
    order: ["h", "j", "p"],
    sideView: true,
    chipsFirst: { j: ["Green", "White"] },
    helmet: "Green",
    helmets: {
      Green: { base: "Green", accent: "Green Dark", logo: "wings" },
      "Green/Yellow": { base: "Green", accent: "Yellow", logo: "wings" },
      "White/Green": { base: "White", accent: "Bright Green", logo: "wings" },
      "Yellow/Steel": { base: "Yellow", accent: "Steel", logo: "wings" },
      "Green O": { base: "Black", accent: "Green", logo: "O" },
      "Green/Black O": { base: "Green Dark", accent: "Black", logo: "O" },
      Black: { base: "Black", accent: "Silver", logo: "wings" },
      "Black/Black": { base: "Charcoal", accent: "Jet Black", logo: "wings" },
      "Black/Yellow": { base: "Black", accent: "Yellow", logo: "wings" },
      Chrome: { base: "Chrome", accent: "Silver", logo: "wings" },
      "Chrome/Green": { base: "Chrome", accent: "Green", logo: "wings" },
      "Chrome/Black": { base: "Chrome", accent: "Black", logo: "wings" },
      "Throwback Yellow": { base: "Throwback Yellow", accent: "Throwback Green", logo: "O", stripe: ["Throwback Green", "White", "Throwback Green"] },
      "Throwback Green": { base: "Throwback Green", accent: "Throwback Yellow", logo: "O" },
      Nightmare: { base: "Nightmare Grey", accent: "Nightmare Green", accentChrome: true, logo: "wings", mask: "Jet Black" },
      Heroes: { base: "Slate", accent: "Silver", logo: "wings", plate: ["Plate Blue", "Bright Green", "Yellow"] },
    },
    palette: {
      Green: { hex: "#0A8F42", num: "Yellow", trim: "Yellow", cuff: "none" },
      Yellow: { hex: "#FEE123", num: "Black", trim: "Black", cuff: "none" },
      White: { hex: "#FFFFFF", num: "Green", trim: "Green", cuff: "none" },
      Black: { hex: "#141414", num: "Silver", outline: "Bright Green", outlineWidth: 3, trim: "Chrome", cuff: "none" },
      "White/Chrome": { hex: "#F4F5F6", num: "Silver", outline: "Black", trim: "Chrome", cuff: "none" },
      Eggshell: { hex: "#F7F8F8", num: "Black", numSheen: "Sheen Green", outline: "Black", trim: "White", cuff: "none", speckle: "Speckle", sockDefault: "Black", parts: ["j", "p"] },
      "Sheen Green": { hex: "#5DBB3A", hidden: true },
      Speckle: { hex: "#2B3029", hidden: true },
      Chrome: { hex: "#BFC5CB", hidden: true },
      Silver: { hex: "#D9DDE1", parts: ["p"] },
      Slate: { hex: "#3A4048", hidden: true },
      Steel: { hex: "#5E6770", hidden: true },
      Charcoal: { hex: "#383B3F", hidden: true },
      "Jet Black": { hex: "#000000", hidden: true },
      "Plate Blue": { hex: "#2F7FD8", hidden: true },
      "Bright Green": { hex: "#3DAE2B", hidden: true },
      "Green Dark": { hex: "#05612A", hidden: true },
      Volt: { hex: "#EFEB1C", hidden: true },
      // Throwback set: two helmets, green and white jerseys, green and yellow pants, in a slightly
      // darker green and yellow than the current kits.
      "Throwback Green": { hex: "#13781F", num: "Throwback Yellow", outline: "White", trim: "Throwback Yellow", collar: "v", cuff: "none", sleeveEdge: "Throwback Yellow", parts: ["j", "p", "s"] },
      "Throwback White": { hex: "#FFFFFF", num: "Throwback Green", outline: "Throwback Yellow", outlineWidth: 3, trim: "Throwback Green", collar: "v", cuff: "none", parts: ["j"] },
      "Throwback Yellow": { hex: "#F4B80C", parts: ["p", "s"] },
      Nightmare: { hex: "#3C483F", num: "Volt", trim: "Black", cuff: "none" },
      "Nightmare Grey": { hex: "#474E4C", hidden: true },
      "Nightmare Green": { hex: "#0B3F26", hidden: true },
    },
    specials: [
      { id: "home", name: "Home", kit: { h: "Green/Yellow", j: "Green", p: "Green", s: "Green" } },
      { id: "road", name: "Road", kit: { h: "Green/Yellow", j: "White", p: "Green", s: "Green" } },
      { id: "black", name: "Black", kit: { h: "Black", j: "Black", p: "Black", s: "Black" } },
      { id: "chrome", name: "Chrome", kit: { h: "Chrome", j: "White/Chrome", p: "White/Chrome", s: "White/Chrome" } },
      { id: "throwback-home", name: "Throwback Home", kit: { h: "Throwback Green", j: "Throwback Green", p: "Throwback Green", s: "Throwback Green" } },
      { id: "throwback-road", name: "Throwback Road", kit: { h: "Throwback Yellow", j: "Throwback White", p: "Throwback Green", s: "Throwback Green" } },
      { id: "nightmare", name: "Nightmare", kit: { h: "Nightmare", j: "Nightmare", p: "Nightmare", s: "Nightmare" } },
    ],
  };

  const FALCONS = {
    order: ["j", "p"],
    socks: "Black",
    helmet: "Black",
    helmets: {
      Black: { base: "Black", logo: "plain", mask: "Grey" },
      Throwback: { base: "Throwback Red", logo: "plain", mask: "Grey", stripe: ["Gold", "White", "Black", "White", "Gold"], stripeW: [0.7, 2, 4.4, 2, 0.7], hidden: true },
    },
    palette: {
      Black: { hex: "#17181A", num: "White", numShadow: "Red", word: ["ATL", "Red"], trim: "Black", piping: "#5A5E63", cuff: "none", side: "Red", stripe: ["Red"] },
      White: { hex: "#FFFFFF", num: "Black", numShadow: "Red", word: ["ATL", "Red"], trim: "White", piping: "#9AA0A6", cuff: "none", side: "Red", stripe: ["Red"] },
      Red: { hex: "#A71930", stripe: ["Black"], parts: ["p", "s"] },
      Grey: { hex: "#A5ACAF", hidden: true },
      Gold: { hex: "#D9A441", hidden: true },
      Gradient: { hex: "#A71930", num: "White", numShadow: "Red", word: ["ATL", "White"], fade: "Black", trim: "Red", piping: "#6E0F1F", cuff: "none", side: "Red", hidden: true },
      "Throwback Red": { hex: "#B5161F", hidden: true },
      "Throwback Black": { hex: "#17181A", num: "White", outline: "Throwback Red", outlineWidth: 2.4, trim: "Black", piping: "#5A5E63", cuff: "none", hidden: true },
      "Throwback White": { hex: "#FFFFFF", stripe: ["Black", "Throwback Red", "Black"], hoops: [["Black", 2], ["White", 1.5], ["Black", 1.5], ["Throwback Red", 4], ["Black", 1.5], ["White", 1.5], ["Black", 1.5]], hidden: true },
    },
    specials: [
      { id: "home", name: "Home", aliases: ["black-black"], kit: { h: "Black", j: "Black", p: "Black", s: "Black" } },
      { id: "away", name: "Away", aliases: ["white-white"], kit: { h: "Black", j: "White", p: "White", s: "White" } },
      { id: "throwback", name: "Throwback", aliases: ["throwbacks"], kit: { h: "Throwback", j: "Throwback Black", p: "Throwback White", s: "Throwback White" } },
      { id: "gradient", name: "Gradient", kit: { h: "Black", j: "Gradient", p: "Black", s: "Black" } },
    ],
  };

  // The Falcons' 2026 set: red home, white road (worn with white pants), and a red-helmet throwback.
  const FALCONS26 = {
    order: ["j", "p", "s"],
    helmet: "Black",
    helmets: {
      Black: { base: "Black", logo: "plain", mask: "Grey" },
      Throwback: { base: "Throwback Red", logo: "plain", mask: "Grey", stripe: ["Black", "White", "Black"], stripeW: [1.6, 1.4, 1.6], hidden: true },
    },
    palette: {
      Red: { hex: "#A71930", num: "White", outline: "Black", word: ["FALCONS", "White"], trim: "Black", piping: "#9AA0A6", cuff: "none", parts: ["j", "s"] },
      White: { hex: "#FFFFFF", num: "Red", outline: "Black", word: ["ATLANTA", "Black"], trim: "White", piping: "#9AA0A6", cuff: "none", stripe: ["Black", "Grey"] },
      Black: { hex: "#17181A", stripe: ["White", "Grey"], parts: ["p", "s"] },
      Grey: { hex: "#A5ACAF", hidden: true },
      "Throwback Red": { hex: "#B5161F", hidden: true },
      "Throwback Black": { hex: "#17181A", num: "White", outline: "Throwback Red", outlineWidth: 2.4, trim: "Black", piping: "#5A5E63", cuff: "none", hidden: true },
      "Throwback White": { hex: "#FFFFFF", stripe: ["Black", "Throwback Red", "Black"], hoops: [["Black", 2], ["White", 1.5], ["Black", 1.5], ["Throwback Red", 4], ["Black", 1.5], ["White", 1.5], ["Black", 1.5]], hidden: true },
    },
    specials: [
      { id: "home", name: "Home", kit: { h: "Black", j: "Red", p: "White", s: "Red" } },
      { id: "away", name: "Away", aliases: ["road"], kit: { h: "Black", j: "White", p: "White", s: "White" } },
      { id: "throwback", name: "Throwback", aliases: ["throwbacks"], kit: { h: "Throwback", j: "Throwback Black", p: "Throwback White", s: "Throwback White" } },
    ],
  };

  const PRESETS = { jaguars: JAGS, oregon: OREGON, falcons: FALCONS, falcons26: FALCONS26 };

  // A save that uses a ready-made set stores a copy of it, so bring that copy up to date with the
  // set as it is now. Kept from the save: shorthand order, usual helmet, and the colours and helmets
  // the user added or changed (listed in cfg.custom). Pieces since dropped from the set stay too,
  // because logged games may use them.
  function current(cfg) {
    const P = cfg && PRESETS[cfg.preset];
    if (!P) return cfg;
    const out = JSON.parse(JSON.stringify(P)), mine = cfg.custom || {};
    ["palette", "helmets"].forEach(part => Object.keys(cfg[part] || {}).forEach(n => {
      if (!out[part][n] || (mine[part] || []).includes(n)) out[part][n] = cfg[part][n];
    }));
    if (cfg.order) out.order = cfg.order;
    if (out.helmets[cfg.helmet]) out.helmet = cfg.helmet;
    out.preset = cfg.preset;
    if (cfg.custom) out.custom = cfg.custom;
    return out;
  }

  function blankConfig(primary, secondary) {
    return {
      order: ["j", "p", "s"],
      helmet: "Primary",
      helmets: { Primary: { base: "Primary", accent: "Secondary", logo: "mark" }, White: { base: "White", accent: "Primary", logo: "mark" } },
      palette: { Primary: { hex: primary || "#2E5E8C" }, Secondary: { hex: secondary || "#C8A24A" }, White: { hex: "#FFFFFF" }, Black: { hex: "#141414" } },
      specials: [],
    };
  }

  const PART_NAMES = { h: "helmet", j: "jersey", p: "pants", s: "socks" };

  // ---- Colours ----
  function entry(cfg, name) {
    const v = cfg.palette[name];
    if (!v) return /^#/.test(name || "") ? { hex: name } : null;
    return typeof v === "string" ? { hex: v } : v;
  }
  function hex(cfg, name, fallback) {
    const e = entry(cfg, name);
    return e ? e.hex : (fallback || "#9AA0A6");
  }
  function mix(a, b, t) {
    const p = h => [1, 3, 5].map(i => parseInt(String(h).replace("#", "").slice(i - 1, i + 1), 16));
    const x = p(a), y = p(b);
    return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("");
  }
  function lum(h) {
    const n = parseInt(String(h).replace("#", "").slice(0, 6), 16);
    if (isNaN(n)) return 0.5;
    const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  const contrast = h => (lum(h) > 0.4 ? "#141414" : "#FFFFFF");

  // ---- Shorthand -> kit ----
  function findSpecial(cfg, text) {
    const t = text.toLowerCase().trim();
    return (cfg.specials || []).find(s => s.name.toLowerCase() === t || s.id === t || (s.aliases || []).includes(t));
  }
  function partName(cfg, word, part, prefix) {
    const w = word.trim();
    const pool = part === "h" ? Object.keys(cfg.helmets) : Object.keys(cfg.palette);
    const find = n => pool.find(k => k.toLowerCase() === n.toLowerCase());
    return (prefix && find(prefix + " " + w)) || find(w) || w;
  }
  // Socks to wear with these pants when none were picked.
  function socksFor(cfg, pants) {
    const e = entry(cfg, pants);
    return (e && e.sockDefault) || cfg.socks || pants;
  }
  function parseUni(cfg, text) {
    if (!text) return null;
    let t = String(text).trim();
    let helmetNote = null;
    const hm = t.match(/,\s*([A-Za-z/ ]+?)\s+helmet\s*$/i);
    if (hm) { helmetNote = hm[1]; t = t.slice(0, hm.index).trim(); }
    const sp = findSpecial(cfg, t);
    if (sp) {
      const kit = { ...sp.kit, special: sp.id };
      if (helmetNote) kit.h = partName(cfg, helmetNote, "h");
      return kit;
    }
    let note = null;
    const tb = t.match(/^throwback\s+/i);
    if (tb) { note = "Throwback"; t = t.slice(tb[0].length); }
    const parts = t.split("-").map(s => s.trim()).filter(Boolean);
    if (parts.length < 2) return { h: cfg.helmet, note: text };
    const kit = { h: cfg.helmet };
    cfg.order.forEach((k, i) => { if (parts[i]) kit[k] = partName(cfg, parts[i], k, note); });
    if (!kit.s) kit.s = socksFor(cfg, kit.p);
    if (helmetNote) kit.h = partName(cfg, helmetNote, "h");
    // "Throwback" only stays as a note when the save has no throwback pieces to pick.
    if (note && !cfg.order.every(k => /^throwback /i.test(kit[k] || ""))) kit.note = note;
    return kit;
  }

  // ---- Kit -> label in the save's own order ----
  function label(cfg, kit) {
    if (!kit) return "";
    if (kit.special) {
      const sp = (cfg.specials || []).find(s => s.id === kit.special);
      if (sp) return sp.name + (kit.h !== sp.kit.h ? ", " + kit.h + " helmet" : "");
    }
    const parts = cfg.order.map(k => kit[k] || "?");
    // A kit made only of throwback pieces reads "Throwback Yellow-White-Yellow".
    const allTb = parts.every(n => /^throwback /i.test(n));
    const text = (allTb ? "Throwback " : "") + parts.map(n => allTb ? n.replace(/^throwback /i, "") : n).join("-");
    const helmetShown = cfg.order.includes("h");
    const extra = !helmetShown && kit.h && kit.h !== cfg.helmet ? ", " + kit.h + " helmet" : "";
    return (kit.note ? kit.note + " " : "") + text + extra;
  }

  // ---- Drawing ----
  // Irregular paint flecks over the whole kit, the same every time; clipped to the jersey or pants.
  let flecks = "";
  function speckles() {
    if (flecks) return flecks;
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 620; i++) {
      const x = 13 + rnd() * 74, y = 40 + rnd() * 100, r = 0.22 + 0.62 * Math.pow(rnd(), 3), n = 5, turn = rnd() * 6;
      flecks += "M" + Array.from({ length: n }, (_, k) => { const a = turn + k * 2 * Math.PI / n, d = r * (0.55 + rnd() * 0.9); return (x + d * Math.cos(a)).toFixed(1) + " " + (y + d * Math.sin(a)).toFixed(1); }).join("L") + "Z";
    }
    return flecks;
  }
  // Front-on helmet sitting on the collar: round shell, open face, cage facemask.
  function frontHelmet(fill, mask, edge, id, stripe, plate, widths) {
    const sw = stripe.map((_, i) => (widths && widths[i]) || 2.6), total = sw.reduce((a, b) => a + b, 0);
    const sx = i => 50 - total / 2 + sw.slice(0, i).reduce((a, b) => a + b, 0);
    // Traced from the reference figure: a tall round shell, a wide face opening with angled top
    // corners, one cage bar with two uprights, and a white chin cup that hangs below the shell.
    const shell = "M31.2 19 C31.2 3.5 41.5 0.8 50 0.8 C58.5 0.8 68.8 3.5 68.8 19 L68.8 33 Q68.6 37 66 38.4 L34 38.4 Q31.4 37 31.2 33 Z";
    return `<path d="M33.5 37.6 L66.5 37.6 Q61 44.8 50 44.8 Q39 44.8 33.5 37.6 Z" fill="#F4F5F6" stroke="${edge}" stroke-width="0.8"/>
  <path d="${shell}" fill="${fill}" stroke="${edge}" stroke-width="1" stroke-linejoin="round"/>
  ${stripe.length ? `<clipPath id="${id}f"><path d="${shell}"/></clipPath><g clip-path="url(#${id}f)">${stripe.map((col, i) => `<rect x="${sx(i)}" y="0" width="${sw[i]}" height="19" fill="${col}"/>`).join("")}</g>` : ""}
  <path d="${shell}" fill="url(#${id}s)"/>
  <path d="M33 24.4 L38 18.8 L62 18.8 L67 24.4 L66.2 38.4 L33.8 38.4 Z" fill="#20262A"/>
  <path d="M43.5 38.3 Q50 36.6 56.5 38.3 L56 39.5 L44 39.5 Z" fill="#F4F5F6"/>
  <path d="M38 18.8 L62 18.8" stroke="${edge}" stroke-width="0.8" stroke-opacity="0.5"/>
  ${plate.length ? `<clipPath id="${id}p"><rect x="44" y="14.2" width="12" height="4" rx="1"/></clipPath><g clip-path="url(#${id}p)">${plate.map((col, i) => { const w = 12 / plate.length, l = i ? 44 + i * w : 38, r = i < plate.length - 1 ? 44 + (i + 1) * w : 62; return `<path d="M${l - 1.2} 18.2 L${r - 1.2} 18.2 L${r + 1.2} 14.2 L${l + 1.2} 14.2 Z" fill="${col}"/>`; }).join("")}</g><rect x="44" y="14.2" width="12" height="4" rx="1" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="0.5"/>` : ""}
  <path d="M32.6 23.8 L34 38.2 L42.8 32.6 L57.2 32.6 L66 38.2 L67.4 23.8 M44 32.6 L45.4 42.6 M56 32.6 L54.6 42.6" stroke="${mask}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  }

  // Side-view helmet facing left, for saves whose helmets differ by their side decal (Oregon's wings).
  // Drawn in a 64 x 48 box.
  function sideHelmet(H, fill, acc, mask, edge, id, stripe, plate) {
    const shell = "M14 21 C14 8 26 1 38 1 C52 1 62 11 62 25 C62 31 60 36 57 39 L50 40 C47 40 45.5 42 44.5 45 L32 45 C28 45 25.5 42.5 25 39 L22.5 33.5 C18 32 14.5 28 14 21 Z";
    let decal = "";
    if (H.logo === "wings") {
      // One solid wing rooted by the ear hole, splitting into six pointed feathers that sweep up
      // and back; the slits between them only open towards the tips. Traced from the reference
      // drawing (in its pixel space) and scaled onto this 64 x 48 shell.
      const wing = "M690 262 L687 240 L692 214 L705 190 L722 167 L742 148 L704 200 L738 158 L765 150 L716 214 L761 159 L784 162 L723 228 L779 171 L797 180 L728 240 L791 188 L798 210 L733 248 L791 217 L785 232 L735 252 L715 259 L700 266 Z";
      decal = `<g clip-path="url(#${id}c)"><path transform="translate(14 1) scale(0.331) translate(-660 -137)" d="${wing}" fill="${H.accentChrome ? `url(#${id}w)` : acc}" stroke-linejoin="round"/></g>`;
    } else if (H.logo === "O") {
      decal = `<ellipse cx="38" cy="20" rx="8" ry="10" fill="none" stroke="${acc}" stroke-width="4"/>`;
    }
    // A centre stripe seen from the side: only its near half shows, running along the crown edge,
    // the centre colour at the top and the near-side edge colour below it.
    const crown = "M14.3 13.9 C17.6 5.2 28 1.6 38 1.6 C50 1.6 59 8.6 61.4 20.5";
    const half = stripe.slice(Math.floor(stripe.length / 2)); // centre outwards
    const widths = half.map((_, i) => 2 * (3.6 + 1.4 * i));
    const band = half.length ? `<g clip-path="url(#${id}c)" fill="none">${half.map((col, i) => [col, widths[i]]).reverse().map(([col, w]) => `<path d="${crown}" stroke="${col}" stroke-width="${w}"/>`).join("")}</g>` : "";
    // Chrome wings: a bright glint across the middle, falling to near black at the edges.
    const wingGrad = H.accentChrome ? `<linearGradient id="${id}w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${mix(acc, "#000000", .5)}"/><stop offset=".38" stop-color="${acc}"/><stop offset=".52" stop-color="${mix(acc, "#5FA07E", .6)}"/><stop offset=".64" stop-color="${acc}"/><stop offset="1" stop-color="${mix(acc, "#000000", .55)}"/></linearGradient>` : "";
    return `<defs><clipPath id="${id}c"><path d="${shell}"/></clipPath>${wingGrad}</defs>
    <path d="${shell}" fill="${fill}" stroke="${edge}" stroke-width="1"/>
    ${band}${decal}
    ${plate.length ? `<g clip-path="url(#${id}c)">${plate.map((col, i) => `<rect x="13" y="${13.2 + i * 6 / plate.length}" width="4.2" height="${6 / plate.length + 0.05}" fill="${col}"/>`).join("")}</g>` : ""}
    <path d="${shell}" fill="url(#${id}s)"/>
    <circle cx="34.5" cy="39" r="3.4" fill="rgba(0,0,0,.6)"/>
    <path d="M15 20 L8 20 Q4 20.5 4 25 L4 34 Q5 40.5 12 42 L27 42 M4.5 30 L23 31 M8.5 20 L10.5 41.5 M15 20 L18 31" stroke="${mask}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  }

  // A simple front-on kit: helmet above jersey, pants and socks; opts.side adds the side-view helmet.
  function svg(cfg, kit, opts) {
    opts = opts || {};
    const H = cfg.helmets[kit && kit.h] || cfg.helmets[cfg.helmet] || { base: "#888", logo: "plain" };
    const J = entry(cfg, kit && kit.j) || { hex: "#C9C9C9" };
    const P = entry(cfg, kit && kit.p) || { hex: "#C9C9C9" };
    const S = entry(cfg, kit && kit.s) || entry(cfg, cfg.socks) || P;
    const c = n => hex(cfg, n, n);
    const jHex = J.hex, pHex = P.hex, sHex = S.hex;
    const num = J.num ? c(J.num) : contrast(jHex);
    const outline = J.outline ? c(J.outline) : null;
    const trim = J.trim ? c(J.trim) : (lum(jHex) > 0.6 ? "#3A3F44" : "#FFFFFF");
    const cuff = J.cuff === "none" ? null : (J.cuff ? c(J.cuff) : trim);
    const yoke = J.yoke ? c(J.yoke) : null;
    const piping = J.piping ? c(J.piping) : null;
    const outline2 = J.outline2 ? c(J.outline2) : null;
    const hStripe = (H.stripe || []).map(c), hPlate = (H.plate || []).map(c);
    const hBase = c(H.base), hAcc = H.accent ? c(H.accent) : trim, mask = H.mask ? c(H.mask) : "#5B6066";
    const chromeBase = /chrome|silver/i.test(H.base);
    const edge = "rgba(0,0,0,.28)";
    const id = "k" + Math.random().toString(36).slice(2, 8);

    const chromeGrad = `<linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4F6F8"/><stop offset=".45" stop-color="${hBase}"/><stop offset="1" stop-color="#7D848B"/></linearGradient>`;
    const shine = `<linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
    const pattern = P.pattern ? `<pattern id="${id}p" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".9" fill="#fff" opacity=".13"/><circle cx="4" cy="3.8" r=".7" fill="#fff" opacity=".1"/></pattern>` : "";
    const shellFill = chromeBase ? `url(#${id}g)` : hBase;
    const side = opts.side && cfg.sideView;
    const stripes = (P.stripe || []).map(c);
    const legStripe = (x, dir) => stripes.map((col, i) => `<rect x="${x + dir * i * 1.6}" y="100" width="1.6" height="39" fill="${col}"/>`).join("");

    const numAt = `x="50" y="86" text-anchor="middle" font-family="Arial Black, Arial, Helvetica, sans-serif" font-weight="900" font-size="27"`;
    const numText = (J.numShadow ? `<text ${numAt.replace('x="50"', 'x="51.5"')} fill="${c(J.numShadow)}">10</text>` : "") + (outline2 ? `<text ${numAt} fill="${outline2}" stroke="${outline2}" stroke-width="4.4" stroke-linejoin="round">10</text>` : "") +
      `<text ${numAt} fill="${num}" ${outline ? `stroke="${outline}" stroke-width="${J.outlineWidth || (outline2 ? 2 : 1.6)}" stroke-linejoin="round" paint-order="stroke"` : ""}>10</text>` +
      // On its own layer: Safari leaves text hollow when one element has both an outline and a gradient fill.
      (J.numSheen ? `<text ${numAt} fill="url(#${id}n)">10</text>` : "");
    const word = J.word ? `<text x="50" y="63.5" text-anchor="middle" textLength="25" lengthAdjust="spacingAndGlyphs" font-family="Arial Black, Arial, Helvetica, sans-serif" font-weight="900" font-size="10" fill="${c(J.word[1])}">${J.word[0]}</text>` : "";
    // Sleeve ends run (14,60)-(22,70) and (86,60)-(78,70); a cuff is a band 7 units up the sleeve.
    const cuffs = cuff ? `<path d="M14 60 L22 70 L26.6 64.7 L18.6 54.7 Z M86 60 L78 70 L73.4 64.7 L81.4 54.7 Z" fill="${cuff}"/>` : "";
    const cuffPiping = piping && cuff ? `<path d="M18.6 54.7 L26.6 64.7 M81.4 54.7 L73.4 64.7" stroke="${piping}" stroke-width="1.5"/>` : "";
    const sides = J.side ? `<path d="M28 64 L30.6 74 L31.4 100 L28 100 Z M72 64 L69.4 74 L68.6 100 L72 100 Z" fill="${c(J.side)}"/>` : "";
    const fade = J.fade ? `<linearGradient id="${id}j" gradientUnits="userSpaceOnUse" x1="0" y1="62" x2="0" y2="95"><stop offset="0" stop-color="${jHex}"/><stop offset="1" stop-color="${c(J.fade)}"/></linearGradient>` : "";
    // Bands from the top of each sock, cut to the sock's own shape.
    const hoops = (S.hoops || []).reduce((a, [n, ht]) => ({ y: a.y + ht, out: a.out + [30, 55].map(x => `<rect x="${x + 0.5}" y="${a.y}" width="14" height="${ht}" fill="${c(n)}"/>`).join("") }), { y: 139.5, out: "" }).out;
    const jShape = "M28 44 L40 40 Q50 47 60 40 L72 44 L86 60 L78 70 L72 64 L72 100 L28 100 L28 64 L22 70 L14 60 Z", pShape = "M29 100 L71 100 L72 139 L53 139 L50 112 L47 139 L28 139 Z";
    const speck = (e, part, shape) => e.speckle ? `<clipPath id="${id}${part}k"><path d="${shape}"/></clipPath><path clip-path="url(#${id}${part}k)" d="${speckles()}" fill="${c(e.speckle)}"/>` : "";
    const sheen = J.numSheen ? `<linearGradient id="${id}n" gradientUnits="userSpaceOnUse" x1="36" y1="66" x2="60" y2="90"><stop offset=".05" stop-color="${num}"/><stop offset=".32" stop-color="${c(J.numSheen)}"/><stop offset=".5" stop-color="${num}"/><stop offset=".72" stop-color="${c(J.numSheen)}"/><stop offset=".95" stop-color="${num}"/></linearGradient>` : "";
    const yokes = yoke ? `<path d="M40 40 L28 44 L17 56.5 L21.5 60 L31 50 L43 46 Z M60 40 L72 44 L83 56.5 L78.5 60 L69 50 L57 46 Z" fill="${yoke}"/>` : "";

    return `<svg viewBox="0 0 ${side ? 178 : 100} 172" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${(opts.title || label(cfg, kit)).replace(/"/g, "&quot;")}">
  <defs>${chromeBase ? chromeGrad : ""}${shine}${pattern}${fade}${sheen}</defs>
  ${side ? `<g transform="translate(103 44) scale(1.17)">${sideHelmet(H, shellFill, hAcc, mask, edge, id, hStripe, hPlate)}</g>` : ""}
  <path d="${jShape}" fill="${fade ? `url(#${id}j)` : jHex}" stroke="${edge}" stroke-width="1"/>
  ${speck(J, "j", jShape)}
  ${sides}
  ${yokes}
  ${J.collar === "v" ? `<path d="M37.5 40.6 L62.5 40.6 L50 57 Z" fill="${trim}"/><path d="M42 40.6 L58 40.6 L50 51.2 Z" fill="${jHex}"/>` : `<path d="M38 40.6 L40 40 Q50 47 60 40 L62 40.6 Q50 54 38 40.6Z" fill="${trim}"/>`}
  ${J.sleeveEdge ? `<path d="M14.6 60.8 L22 70 M85.4 60.8 L78 70" stroke="${c(J.sleeveEdge)}" stroke-width="1.6" stroke-linecap="round"/>` : ""}
  ${piping && J.collar !== "v" ? `<path d="M38 40.6 Q50 54 62 40.6" fill="none" stroke="${piping}" stroke-width="1.5"/>` : ""}
  ${cuffs}${cuffPiping}
  <g transform="translate(50 0) scale(1.12 1) translate(-50 0)">${frontHelmet(shellFill, mask, edge, id, hStripe, hPlate, H.stripeW)}</g>
  ${word}${numText}
  <path d="${pShape}" fill="${pHex}" stroke="${edge}" stroke-width="1"/>
  ${P.pattern ? `<path d="${pShape}" fill="url(#${id}p)"/>` : ""}
  ${speck(P, "p", pShape)}
  ${legStripe(29.5, 1)}${legStripe(69, -1)}
  <rect x="30" y="139" width="15" height="27" rx="2" fill="${sHex}" stroke="${edge}" stroke-width="1"/>
  <rect x="55" y="139" width="15" height="27" rx="2" fill="${sHex}" stroke="${edge}" stroke-width="1"/>
  ${hoops}
</svg>`;
  }

  // Chips the builder offers for each part.
  function options(cfg, part) {
    if (part === "h") return Object.keys(cfg.helmets).filter(k => !cfg.helmets[k].hidden);
    const all = Object.keys(cfg.palette).filter(k => { const e = entry(cfg, k); return e && !e.hidden && (!e.parts || e.parts.includes(part)); });
    const first = ((cfg.chipsFirst || {})[part] || []).filter(k => all.includes(k));
    return first.concat(all.filter(k => !first.includes(k)));
  }

  const api = { PRESETS, current, blankConfig, PART_NAMES, socksFor, parseUni, label, svg, options, hex, entry, contrast, lum };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.DL_KIT = api;
})(this);
