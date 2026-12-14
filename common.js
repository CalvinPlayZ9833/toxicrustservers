// Shared by every page: live stats from the game server, number formatting, copy buttons.
// Pushed every 2 min by stats-push.sh to the repo's stats branch; works on any network (the ts.net address is private on Tailscale PCs).
const STATS_BASE = "https://raw.githubusercontent.com/CalvinPlayZ9833/toxicrustservers/stats/";
const CONNECT = "client.connect 107.4.173.78:28015";
const COLS = ["elo", "k", "d", "hs", "hits", "shots", "farm", "rockets", "c4", "chat", "pt"];

async function loadStats() {
  const r = await fetch(STATS_BASE + "stats.json?t=" + Math.floor(Date.now() / 60000), { cache: "no-store" })  // new query each minute skips GitHub's 5-min cache;
  if (!r.ok) throw new Error("stats " + r.status);
  const s = await r.json();
  // rows arrive as arrays in COLS order to keep the file small
  const obj = row => Object.fromEntries((s.columns || COLS).map((c, i) => [c, row[i] || 0]));
  s.players = (s.players || []).map(p => ({ name: p.n, av: p.av, team: p.team, online: p.on, wipe: obj(p.w), all: obj(p.a) }));
  return s;
}

const fmt = n => Number(n || 0).toLocaleString("en-US");
const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const kd = s => (s.d ? s.k / s.d : s.k).toFixed(2);
const acc = s => (s.shots ? (100 * s.hits / s.shots) : 0).toFixed(1) + "%";
const hours = m => m >= 60 ? (m / 60).toFixed(1) + " h" : m + " min";

function ago(unix) {
  const s = Math.max(0, Date.now() / 1000 - unix);
  if (s < 90) return "just now";
  if (s < 3600) return Math.round(s / 60) + " min ago";
  if (s < 86400) return Math.round(s / 3600) + " h ago";
  const d = Math.round(s / 86400); return d + (d === 1 ? " day ago" : " days ago");
}

function copyButtons() {
  document.querySelectorAll("[data-copy]").forEach(b => b.addEventListener("click", () => {
    navigator.clipboard.writeText(b.dataset.copy || CONNECT).then(() => {
      const t = b.textContent; b.textContent = "Copied"; setTimeout(() => (b.textContent = t), 1500);
    });
  }));
}
document.addEventListener("DOMContentLoaded", copyButtons);
