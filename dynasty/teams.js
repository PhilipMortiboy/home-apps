// Opponent chips: abbreviation and two colours. Names are matched case-insensitively,
// so "Bucs" and "Buccaneers" both work. Unknown teams get a grey chip.
(function (root) {
  "use strict";
  const NFL = [
    ["Cardinals", "ARI", "#97233F", "#FFB612"], ["Falcons", "ATL", "#A71930", "#101820"], ["Ravens", "BAL", "#241773", "#9E7C0C"],
    ["Bills", "BUF", "#00338D", "#C60C30"], ["Panthers", "CAR", "#0085CA", "#101820"], ["Bears", "CHI", "#0B162A", "#C83803"],
    ["Bengals", "CIN", "#FB4F14", "#101820"], ["Browns", "CLE", "#311D00", "#FF3C00"], ["Cowboys", "DAL", "#041E42", "#869397"],
    ["Broncos", "DEN", "#FB4F14", "#002244"], ["Lions", "DET", "#0076B6", "#B0B7BC"], ["Packers", "GB", "#203731", "#FFB612"],
    ["Texans", "HOU", "#03202F", "#A71930"], ["Colts", "IND", "#002C5F", "#A2AAAD"], ["Jaguars", "JAX", "#006778", "#9F792C"],
    ["Chiefs", "KC", "#E31837", "#FFB81C"], ["Raiders", "LV", "#000000", "#A5ACAF"], ["Chargers", "LAC", "#0080C6", "#FFC20E"],
    ["Rams", "LAR", "#003594", "#FFA300"], ["Dolphins", "MIA", "#008E97", "#FC4C02"], ["Vikings", "MIN", "#4F2683", "#FFC62F"],
    ["Patriots", "NE", "#002244", "#C60C30"], ["Saints", "NO", "#D3BC8D", "#101820"], ["Giants", "NYG", "#0B2265", "#A71930"],
    ["Jets", "NYJ", "#125740", "#FFFFFF"], ["Eagles", "PHI", "#004C54", "#A5ACAF"], ["Steelers", "PIT", "#101820", "#FFB612"],
    ["49ers", "SF", "#AA0000", "#B3995D"], ["Seahawks", "SEA", "#002244", "#69BE28"], ["Buccaneers", "TB", "#D50A0A", "#34302B"],
    ["Titans", "TEN", "#0C2340", "#4B92DB"], ["Commanders", "WAS", "#5A1414", "#FFB612"],
  ];
  const CFB = [
    ["Oregon", "ORE", "#154733", "#FEE123"], ["Oregon State", "ORST", "#DC4405", "#000000"], ["Washington", "UW", "#4B2E83", "#B7A57A"],
    ["USC", "USC", "#990000", "#FFC72C"], ["UCLA", "UCLA", "#2D68C4", "#F2A900"], ["Ohio State", "OSU", "#BB0000", "#666666"],
    ["Michigan", "MICH", "#00274C", "#FFCB05"], ["Michigan State", "MSU", "#18453B", "#FFFFFF"], ["Penn State", "PSU", "#041E42", "#FFFFFF"],
    ["Iowa", "IOWA", "#000000", "#FFCD00"], ["Nebraska", "NEB", "#E41C38", "#FFFFFF"], ["Maryland", "MD", "#E03A3E", "#FFD520"],
    ["Purdue", "PUR", "#000000", "#CEB888"], ["Indiana", "IND", "#990000", "#FFFFFF"], ["Illinois", "ILL", "#13294B", "#E84A27"],
    ["Wisconsin", "WIS", "#C5050C", "#FFFFFF"], ["Minnesota", "MINN", "#7A0019", "#FFCC33"], ["Rutgers", "RUTG", "#CC0033", "#000000"],
    ["Northwestern", "NW", "#4E2A84", "#FFFFFF"], ["Baylor", "BAY", "#154734", "#FFB81C"], ["Georgia", "UGA", "#BA0C2F", "#000000"],
    ["Alabama", "BAMA", "#9E1B32", "#FFFFFF"], ["Texas", "TEX", "#BF5700", "#FFFFFF"], ["Texas A&M", "TAMU", "#500000", "#FFFFFF"],
    ["Tennessee", "TENN", "#FF8200", "#FFFFFF"], ["Notre Dame", "ND", "#0C2340", "#C99700"], ["Missouri", "MIZ", "#F1B82D", "#000000"],
    ["Syracuse", "SYR", "#F76900", "#000E54"], ["Texas Tech", "TTU", "#CC0000", "#000000"], ["Ball State", "BALL", "#BA0C2F", "#FFFFFF"],
    ["Clemson", "CLEM", "#F56600", "#522D80"], ["Ole Miss", "MISS", "#CE1126", "#14213D"], ["Auburn", "AUB", "#0C2340", "#E87722"],
    ["Miami", "MIA", "#F47321", "#005030"], ["Oklahoma", "OU", "#841617", "#FDF9D8"], ["Florida", "FLA", "#0021A5", "#FA4616"],
    ["LSU", "LSU", "#461D7C", "#FDD023"], ["Colorado", "COLO", "#CFB87C", "#000000"], ["Kentucky", "UK", "#0033A0", "#FFFFFF"],
    ["NC State", "NCST", "#CC0000", "#000000"], ["SMU", "SMU", "#0033A0", "#C8102E"], ["Cincinnati", "CIN", "#E00122", "#000000"],
    ["East Carolina", "ECU", "#592A8A", "#FDC82F"], ["Boise State", "BSU", "#0033A0", "#D64309"], ["Florida State", "FSU", "#782F40", "#CEB888"],
    ["Utah", "UTAH", "#CC0000", "#FFFFFF"], ["Arizona State", "ASU", "#8C1D40", "#FFC627"], ["FCS", "FCS", "#5A6470", "#FFFFFF"],
  ];
  const ALIASES = { bucs: "Buccaneers", niners: "49ers", "fcs northwest": "FCS", "fcs east": "FCS", "fcs west": "FCS", "fcs midwest": "FCS", "fcs south": "FCS" };
  const byName = {};
  for (const [name, abbr, c1, c2] of NFL.concat(CFB)) byName[name.toLowerCase()] = { name, abbr, c1, c2 };

  function team(name) {
    const k = String(name || "").toLowerCase().trim();
    const hit = byName[k] || byName[(ALIASES[k] || "").toLowerCase()] || (k.startsWith("fcs") ? byName.fcs : null);
    if (hit) return hit;
    const abbr = String(name || "?").replace(/[^A-Za-z0-9 ]/g, "").split(" ").filter(Boolean)
      .map((w, i, a) => (a.length > 1 ? w[0] : w.slice(0, 3))).join("").slice(0, 4).toUpperCase() || "?";
    return { name, abbr, c1: "#6B7280", c2: "#E5E7EB" };
  }
  const names = game => (game === "cfb" ? CFB : NFL).map(t => t[0]);

  const api = { team, names };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.DL_TEAMS = api;
})(this);
