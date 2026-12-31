import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const MARKETS = { gold: ["Gold", "gold (XAU/USD)"], bitcoin: ["Bitcoin", "bitcoin (BTC/USD)"], oil: ["Oil", "WTI crude oil"] };
let data = {};
try { data = JSON.parse(readFileSync("signals.json", "utf8")); } catch {}

const num = (v) => typeof v === "number" && v > 0;
function valid(s) {
  if (s.action === "WAIT") return true;
  const levels = [s.sl, s.entry, s.tp1, s.tp2, s.tp3];
  if (!["BUY", "SELL"].includes(s.action) || !levels.every(num)) return false;
  const up = s.action === "BUY";
  return levels.every((v, i) => i === 0 || (up ? v > levels[i - 1] : v < levels[i - 1]));
}

let ok = 0;
for (const [key, [name, label]] of Object.entries(MARKETS)) {
  const question = `Do a technical analysis of ${label} using the latest market data and news, and give the best short-term entry now. Answer WAIT if the setup is weak or the data is stale or missing. Never invent a price. End with one JSON object on its own line, numbers without commas: {"action":"BUY|SELL|WAIT","price":0,"entry":0,"sl":0,"tp1":0,"tp2":0,"tp3":0}`;
  try {
    const out = execFileSync("tradingagents", ["-p", question], { encoding: "utf8", timeout: 15 * 60 * 1000 });
    const found = out.match(/\{[^{}]*"action"[^{}]*\}/g);
    if (!found) throw new Error("no JSON in answer");
    const s = JSON.parse(found.at(-1));
    if (!valid(s)) throw new Error("levels do not make sense");
    data[key] = { ...s, name, updated: new Date().toISOString() };
    ok++;
  } catch (e) {
    console.error(`${name}: ${e.message}`);
  }
}
writeFileSync("signals.json", JSON.stringify(data, null, 2));
if (!ok) process.exit(1);
