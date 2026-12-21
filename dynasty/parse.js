// Parsing and writing the note-style text used in the editors.
// The same text you'd type in a note ("QB - Lawrence, Mullens", "5* Crespo QB (#1 nat)")
// goes in, structured data comes out, and the data can be written back as text.
// Loaded by the page (window.DL_PARSE) and by node scripts (module.exports).
(function (root) {
  "use strict";

  const POS_RE = /^(QB|HB|FB|RB|WR|TE|OT|OG|OC|OL|LT|LG|C|RG|RT|DE|DT|NT|DL|EDGE|LEDG|REDG|OLB|MLB|LB|ILB|MIKE|WILL|SAM|STAR|CB|NB|DB|DS|FS|SS|S|K|P|LS|ATH|KR|PR)(\/(QB|HB|WR|TE|CB|ATH|DB|LB|S|OL|DL))?$/;
  const POS_FIX = { EGDE: "EDGE" };
  const SEP_RE = /^[-—–]{1,}\s*$/; // "—-", "—", "--": a wave separator

  const clean = s => String(s || "").replace(/\s+/g, " ").trim();
  const lines = text => String(text || "").split(/\r?\n/).map(l => l.trim());

  // "Saunders DT (trade)", "5* Hankerson HB (#1 HB)", "Moga*", "Hunter (CB)", "Bigsby (KR)"
  function parsePerson(raw) {
    let s = clean(raw);
    const p = {};
    const stars = s.match(/^(\d)\*\s*/);
    if (stars) { p.stars = +stars[1]; s = s.slice(stars[0].length); }
    const note = s.match(/\s*\(([^)]*)\)\s*$/);
    if (note) { p.note = clean(note[1]); s = s.slice(0, note.index); }
    if (/\*$/.test(s)) { p.fresh = true; s = s.replace(/\*+$/, "").trim(); } // * = redshirt; the key keeps its old name so saved data still loads
    const parts = s.split(" ");
    if (parts.length > 1) {
      let last = parts[parts.length - 1].toUpperCase();
      last = POS_FIX[last] || last;
      if (POS_RE.test(last) && parts[parts.length - 1] === parts[parts.length - 1].toUpperCase()) {
        p.pos = last; parts.pop();
      }
    }
    p.name = parts.join(" ").replace(/\*+$/, "");
    return order(p);
  }
  // Keep keys in a stable order so the JSON diffs stay readable.
  function order(p) {
    const o = {};
    for (const k of ["stars", "round", "name", "pos", "note", "fresh"]) if (p[k] !== undefined && p[k] !== "") o[k] = p[k];
    return o;
  }
  function personText(p) {
    let s = "";
    if (p.stars) s += p.stars + "* ";
    if (p.round) s += p.round + " ";
    s += p.name + (p.fresh ? "*" : "");
    if (p.pos) s += " " + p.pos;
    if (p.note) s += " (" + p.note + ")";
    return s;
  }

  // ---- People lists: one per line ("Holden WR"), blank lines ignored ----
  function parseList(text) {
    return lines(text).filter(l => l && !SEP_RE.test(l)).map(parsePerson);
  }
  const listText = list => (list || []).map(personText).join("\n");

  // ---- Waves: "In:" / "Out:" blocks, each split by when the move happened ----
  // Waves are kept by position (off season, pre season, in season), so an empty one stays as [].
  // A wave starts at its name, or at a "—" line for the next one.
  const WAVE_NAMES = ["Off season", "Pre season", "In season"];
  const waveName = i => WAVE_NAMES[i] || "Wave " + (i + 1);
  const waveIndex = l => WAVE_NAMES.findIndex(n => n.replace(" ", "").toLowerCase() === l.replace(/[\s:-]/g, "").toLowerCase());
  function parseWaves(text) {
    const res = { in: [], out: [] };
    let side = null, at = 0;
    for (const l of lines(text)) {
      const head = l.match(/^(in|out)\s*:?\s*$/i);
      if (head) { side = head[1].toLowerCase(); at = 0; continue; }
      if (!side || !l) continue;
      if (SEP_RE.test(l)) { at++; continue; }
      if (waveIndex(l) >= 0) { at = waveIndex(l); continue; }
      while (res[side].length <= at) res[side].push([]);
      res[side][at].push(parsePerson(l));
    }
    return res;
  }
  function wavesText(w) {
    const side = waves => {
      const all = (waves || []).slice();
      while (all.length < WAVE_NAMES.length) all.push([]);
      return all.map((x, i) => (i < WAVE_NAMES.length ? waveName(i) + ":" : "—") + (x.length ? "\n" + listText(x) : "")).join("\n");
    };
    return "In:\n" + side(w && w.in) + "\n\nOut:\n" + side(w && w.out);
  }

  // ---- Draft: "1st Hunter CB/WR", "UDFA Pancol WR" ----
  function parseDraft(text) {
    return lines(text).filter(Boolean).map(l => {
      const m = l.match(/^(\d+(?:st|nd|rd|th)|UDFA)\s+(.*)$/i);
      if (!m) return parsePerson(l);
      return order({ ...parsePerson(m[2]), round: m[1].toUpperCase() === "UDFA" ? "UDFA" : m[1].toLowerCase() });
    });
  }
  const draftText = list => (list || []).map(personText).join("\n");

  // ---- Class: "#2 class", "Top 5: A, B", then "In:"/"Out:" or a plain list ----
  function parseClass(text) {
    const res = {};
    const rest = [];
    for (const l of lines(text)) {
      const rank = l.match(/^#\s*(\d+)\s*class/i);
      const top = l.match(/^top\s*5\s*:\s*(.*)$/i);
      if (rank) res.rank = +rank[1];
      else if (top) res.top5 = top[1].split(",").map(clean).filter(Boolean);
      else rest.push(l);
    }
    const body = rest.join("\n");
    if (/^\s*(in|out)\s*:/im.test(body)) {
      const w = parseWaves(body);
      res.in = w.in.flat(); res.out = w.out.flat();
    } else {
      res.list = parseList(body);
    }
    return res;
  }
  function classText(c) {
    c = c || {};
    const out = [];
    if (c.rank) out.push("#" + c.rank + " class");
    if (c.top5 && c.top5.length) out.push("Top 5: " + c.top5.join(", "));
    if (c.in || c.out) {
      out.push("", "In:", listText(c.in), "", "Out:", listText(c.out));
    } else {
      out.push("", listText(c.list));
    }
    return out.join("\n").trim();
  }

  // ---- Depth chart ----
  // "QB - Lawrence, Mullens" rows; a blank line starts a new unit (offence, defence, specials).
  // "PS - ...", "Vet PS - ...", "IR - ..." are squad lists of "Name POS".
  const LIST_KEYS = { "PS": "ps", "VET PS": "vetPs", "IR": "ir" };
  function parseRoster(text) {
    const res = { units: [], ps: [], vetPs: [], ir: [] };
    let unit = null;
    for (const l of lines(text)) {
      if (!l) { unit = null; continue; }
      const m = l.match(/^([A-Za-z ]+?)\s*[-–—]\s*(.*)$/);
      if (!m) continue;
      const slot = clean(m[1]).toUpperCase();
      const names = m[2].split(",").map(clean).filter(Boolean).map(parsePerson);
      if (LIST_KEYS[slot]) { res[LIST_KEYS[slot]] = names; unit = null; continue; }
      if (!unit) { unit = []; res.units.push(unit); }
      unit.push({ slot, players: names });
    }
    return res;
  }
  function rosterText(r) {
    if (!r) return "";
    const units = (r.units || []).map(u => u.map(row => row.slot + " - " + row.players.map(personText).join(", ")).join("\n"));
    const lists = [["PS", r.ps], ["Vet PS", r.vetPs], ["IR", r.ir]]
      .filter(([, v]) => v && v.length).map(([k, v]) => k + " - " + v.map(personText).join(", "));
    return units.concat(lists.length ? [lists.join("\n\n")] : []).join("\n\n");
  }

  // ---- Games (used for imports; the app edits games with a form) ----
  // "@ Bengals L (White-White-Black) 34-37", "vs Eagles INT W (...)", "Rose Bowl vs Missouri W (...)",
  // "Conf Champ Ohio State W (...)", "vs Oregon State W (...) 11pm Fri", "Bye"
  const TAGS = ["MNF", "TNF", "SNF", "INT", "WC", "DIV", "CONF", "SB"];
  const LABELS = [
    [/^conf(erence)? champ(ionship)?\b/i, "Conf Champ"],
    [/^nat(ional)? champ(ionship)?\b/i, "Nat Champ"],
    [/^([A-Z][a-z]+(?: [A-Z][a-z]+)?) [Bb]owl\b/, m => m[1] + " Bowl"],
    [/^first round\b|^1st round\b/i, "First Round"],
  ];
  function parseGame(raw) {
    let s = clean(raw);
    if (/^bye$/i.test(s)) return { bye: true };
    const g = {};
    for (const [re, label] of LABELS) {
      const m = s.match(re);
      if (m) { g.label = typeof label === "function" ? label(m) : label; s = s.slice(m[0].length).trim(); break; }
    }
    const uni = s.match(/\(([^)]*)\)/);
    if (uni) { g.uniText = clean(uni[1]); s = (s.slice(0, uni.index) + " " + s.slice(uni.index + uni[0].length)).trim(); }
    const score = s.match(/\b(\d{1,3})\s*-\s*(\d{1,3})\b/);
    if (score) { g.us = +score[1]; g.them = +score[2]; s = s.replace(score[0], " "); }
    const time = s.match(/\b(\d{1,2}(?::\d{2})?\s?(?:am|pm))\b/i);
    if (time) { g.kick = time[1].replace(/\s/g, "").toLowerCase(); s = s.replace(time[0], " "); }
    const day = s.match(/\b(Mon|Tue|Tues|Wed|Thu|Thur|Thurs|Fri|Sat|Sun)\b/i);
    if (day) { g.day = day[1].slice(0, 3).replace(/^./, c => c.toUpperCase()); s = s.replace(day[0], " "); }
    const venue = s.match(/^(vs\.?|@|at)\s+/i);
    if (venue) { g.home = /^vs/i.test(venue[1]); s = s.slice(venue[0].length); }
    else if (g.label) g.home = null; // neutral site
    const words = clean(s).split(" ");
    while (words.length) {
      const w = words[words.length - 1];
      if (/^[WLT]$/.test(w)) { g.result = w; words.pop(); continue; }
      if (TAGS.includes(w.toUpperCase())) { g.tag = w.toUpperCase(); words.pop(); continue; }
      break;
    }
    g.opp = words.join(" ");
    if (g.us !== undefined && g.result === "L" && g.us > g.them) [g.us, g.them] = [g.them, g.us];
    if (g.us !== undefined && g.result === "W" && g.us < g.them) [g.us, g.them] = [g.them, g.us];
    return g;
  }

  // ---- Records ----
  function countRecord(games) {
    let w = 0, l = 0, t = 0;
    for (const g of games) { if (g.result === "W") w++; else if (g.result === "L") l++; else if (g.result === "T") t++; }
    return { w, l, t, text: w + "-" + l + (t ? "-" + t : ""), played: w + l + t };
  }
  const isPost = g => !!(g.post || g.tag === "WC" || g.tag === "DIV" || g.tag === "CONF" || g.tag === "SB" || g.label);

  // ---- Playoff bracket ----
  // "# Wild Card" starts a round; games are "AFC: (2) Patriots 17 - (7) Broncos 28 [Rose Bowl]"
  function parsePlayoffs(text) {
    const rounds = [];
    let round = null;
    for (const l of lines(text)) {
      if (!l) continue;
      const head = l.match(/^#\s*(.+)$/);
      if (head) { round = { name: clean(head[1]), games: [] }; rounds.push(round); continue; }
      const m = l.match(/^(?:([A-Za-z]{2,4})\s*:\s*)?(?:\((\d+)\)\s*)?(.+?)\s+(\d+)\s*[-–—]\s*(?:\((\d+)\)\s*)?(.+?)\s+(\d+)\s*(?:\[([^\]]+)\])?$/);
      if (!m) continue;
      if (!round) { round = { name: "Playoffs", games: [] }; rounds.push(round); }
      const g = {};
      if (m[1]) g.conf = m[1].toUpperCase();
      g.a = clean(m[3]); if (m[2]) g.seedA = +m[2]; g.as = +m[4];
      g.b = clean(m[6]); if (m[5]) g.seedB = +m[5]; g.bs = +m[7];
      if (m[8]) g.bowl = clean(m[8]);
      round.games.push(g);
    }
    return { rounds };
  }
  function playoffsText(p) {
    return ((p && p.rounds) || []).map(r => "# " + r.name + "\n" + r.games.map(g =>
      (g.conf ? g.conf + ": " : "") + (g.seedA ? "(" + g.seedA + ") " : "") + g.a + " " + g.as + " - " +
      (g.seedB ? "(" + g.seedB + ") " : "") + g.b + " " + g.bs + (g.bowl ? " [" + g.bowl + "]" : "")).join("\n")).join("\n\n");
  }

  // ---- Top 25: "1 Georgia 16-1" ----
  function parseTop25(text) {
    return lines(text).map(l => l.match(/^(\d+)[.)]?\s+(.+?)\s+(\d+-\d+)$/)).filter(Boolean)
      .map(m => ({ rank: +m[1], team: clean(m[2]), record: m[3] }));
  }
  const top25Text = list => (list || []).map(t => t.rank + " " + t.team + " " + t.record).join("\n");

  const api = { parsePerson, personText, parseList, listText, parseWaves, wavesText, waveName, parseDraft, draftText,
    parseClass, classText, parseRoster, rosterText, parseGame, countRecord, isPost,
    parsePlayoffs, playoffsText, parseTop25, top25Text };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.DL_PARSE = api;
})(this);
