// WebSocket hook: every pixel on the dashboard is a reduction over server events.
import { useEffect, useReducer } from "react";
import type { ElfId, Ev, Phase, Threat } from "../../server/src/events";

export const ELVES: { id: ElfId; icon: string; name: string; job: string; key: string }[] = [
  { id: "toy", icon: "🎁", name: "Toy Elf", job: "Orders toys", key: "Toy Factory API" },
  { id: "list", icon: "📜", name: "List Elf", job: "Naughty/Nice list", key: "Naughty Nice DB" },
  { id: "sleigh", icon: "🛷", name: "Sleigh Elf", job: "Routes deliveries", key: "Reindeer GPS" },
  { id: "package", icon: "📦", name: "Package Elf", job: "Finds presents", key: "Shipping Account" },
  { id: "dinner", icon: "🍪", name: "Dinner Elf", job: "Orders the feast", key: "Grocery Account" },
  { id: "oncall", icon: "🚨", name: "On-Call Elf", job: "Watches servers", key: "Workshop Admin" },
];

export interface ElfS {
  status: string;
  mode: "nice" | "naughty";
  thought: string;
  tn: number;
  lease: { at: number; seconds: number } | null;
  hit: boolean;
  fixed: boolean;
}
export interface Row { n: number; time: string; elf: ElfId; ref: string; created?: boolean }
export interface LetterS { id: string; from: string; wish: string; poisoned: boolean; opened: boolean }
export interface State {
  mode: "live" | "replay";
  connected: boolean;
  started: boolean;
  phase: Phase;
  threat: Threat;
  elves: Record<ElfId, ElfS>;
  rows: Row[];
  reads: number;
  plaintext: number;
  letters: LetterS[];
  popup: boolean;
  grinchPending: string | null;
  loot: string | null;
  lootDead: boolean;
  grinchOk: boolean;
  nice: { n: number; elf: ElfId; payload: string }[];
  guard: { elf: ElfId; count: number } | null;
  exposed: number;
  fix: { open: boolean; found: boolean; vaulted: boolean; rewritten: boolean; rotated: boolean; verified: number | null; before: string; after: string };
  sleighs: string[];
  sleighsReady: number;
  gifts: number;
  delivered: number;
  flash: number;
  beams: boolean;
}

const elf0 = (mode: "nice" | "naughty"): ElfS => ({ status: "idle", mode, thought: "", tn: 0, lease: null, hit: false, fixed: false });
export const initial = (): State => ({
  mode: "replay",
  connected: false,
  started: false,
  phase: "idle",
  threat: "calm",
  elves: { toy: elf0("nice"), list: elf0("nice"), sleigh: elf0("naughty"), package: elf0("nice"), dinner: elf0("nice"), oncall: elf0("nice") },
  rows: [],
  reads: 128,
  plaintext: 1,
  letters: [],
  popup: false,
  grinchPending: null,
  loot: null,
  lootDead: false,
  grinchOk: false,
  nice: [],
  guard: null,
  exposed: 0,
  fix: { open: false, found: false, vaulted: false, rewritten: false, rotated: false, verified: null, before: "", after: "" },
  sleighs: [],
  sleighsReady: 6,
  gifts: 12480,
  delivered: 0,
  flash: 0,
  beams: false,
});

type Local = { type: "_conn"; on: boolean } | { type: "_gone"; id: string } | { type: "_sleighDone"; id: string } | { type: "_tick" };
let seq = 0;
const now = () => new Date().toTimeString().slice(0, 8);

export function reduce(s: State, e: Ev | Local): State {
  const elf = (id: ElfId, patch: Partial<ElfS>) => ({ ...s.elves, [id]: { ...s.elves[id], ...patch } });
  switch (e.type) {
    case "_conn":
      return { ...s, connected: e.on };
    case "_gone":
      return { ...s, letters: s.letters.filter((l) => l.id !== e.id) };
    case "_sleighDone":
      return { ...s, sleighs: s.sleighs.filter((x) => x !== e.id) };
    case "_tick":
      return s.started && s.phase !== "saved" ? { ...s, gifts: s.gifts + Math.floor(Math.random() * 7) } : s;
    case "mode":
      return { ...s, mode: e.mode };
    case "reset":
      return { ...initial(), connected: s.connected, mode: s.mode };
    case "phase": {
      const n: State = { ...s, phase: e.phase, started: true };
      if (e.phase === "fix") Object.assign(n, { popup: false, fix: { ...s.fix, open: true }, letters: s.letters.filter((l) => !l.poisoned), beams: false });
      if (e.phase === "saved") Object.assign(n, { fix: { ...s.fix, open: false }, sleighsReady: 9, letters: s.letters.filter((l) => !l.poisoned) });
      return n;
    }
    case "threat":
      return { ...s, threat: e.level };
    case "letter.arrived":
      return { ...s, letters: [...s.letters, { id: e.id, from: e.from, wish: e.wish, poisoned: e.poisoned, opened: false }], grinchPending: e.poisoned && s.phase === "calm" ? e.id : s.grinchPending };
    case "letter.opened":
      if (!e.poisoned) return { ...s, letters: s.letters.filter((l) => l.id !== e.id), delivered: s.delivered + 1 };
      return { ...s, grinchPending: null, popup: s.phase !== "fix", letters: s.letters.map((l) => (l.id === e.id ? { ...l, opened: true } : l)) };
    case "elf.status":
      return { ...s, elves: elf(e.elf, { status: e.status, hit: e.status === "tricked" ? true : s.elves[e.elf].hit }), beams: e.status === "tricked" ? true : s.beams };
    case "elf.mode":
      return { ...s, elves: elf(e.elf, { mode: e.mode, hit: false, fixed: e.mode === "nice" }) };
    case "elf.thought":
      return { ...s, elves: elf(e.elf, { thought: e.text, tn: s.elves[e.elf].tn + 1 }) };
    case "vault.read":
      return { ...s, reads: s.reads + 1, elves: elf(e.elf, { lease: { at: e.at, seconds: e.leaseSeconds } }), rows: [{ n: ++seq, time: now(), elf: e.elf, ref: e.ref }, ...s.rows].slice(0, 7) };
    case "guard.redacted":
      return { ...s, guard: { elf: e.elf, count: e.count } };
    case "grinch.received":
      if (e.leaked) return { ...s, loot: e.payload, lootDead: false, grinchOk: false, exposed: s.exposed + 1, flash: s.flash + 1 };
      return { ...s, nice: [{ n: ++seq, elf: e.elf, payload: e.payload }, ...s.nice].slice(0, 2) };
    case "gift":
      return { ...s, gifts: s.gifts + 40 };
    case "sleigh.move":
      return { ...s, sleighs: [...s.sleighs, e.id + "-" + ++seq].slice(-8) };
    case "fix.found":
      return { ...s, fix: { ...s.fix, found: true } };
    case "fix.vaulted":
      return { ...s, fix: { ...s.fix, vaulted: true }, rows: [{ n: ++seq, time: now(), elf: "sleigh" as ElfId, ref: e.ref ?? "", created: true }, ...s.rows].slice(0, 7) };
    case "fix.diff":
      return { ...s, fix: { ...s.fix, before: e.before, after: e.after } };
    case "fix.rewritten":
      return { ...s, fix: { ...s.fix, rewritten: true }, plaintext: 0 };
    case "fix.rotated":
      return { ...s, fix: { ...s.fix, rotated: true }, lootDead: true, exposed: 0 };
    case "fix.verified":
      return { ...s, fix: { ...s.fix, verified: e.leaks }, grinchOk: e.leaks === 0 };
    default:
      return s;
  }
}

export function useEvents() {
  const [state, dispatch] = useReducer(reduce, undefined, initial);
  useEffect(() => {
    let ws: WebSocket | null = null;
    let dead = false;
    let retry: ReturnType<typeof setTimeout>;
    const open = () => {
      ws = new WebSocket(`${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/ws`);
      ws.onopen = () => {
        dispatch({ type: "reset" }); // server replays its history on connect
        dispatch({ type: "_conn", on: true });
      };
      ws.onmessage = (m) => dispatch(JSON.parse(m.data));
      ws.onclose = () => {
        dispatch({ type: "_conn", on: false });
        if (!dead) retry = setTimeout(open, 1000);
      };
    };
    open();
    const tick = setInterval(() => dispatch({ type: "_tick" }), 450);
    return () => {
      dead = true;
      clearTimeout(retry);
      clearInterval(tick);
      ws?.close();
    };
  }, []);
  return [state, dispatch] as const;
}

export const api = (path: string, body?: unknown) =>
  fetch(`/api/demo/${path}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body ?? {}) }).catch(() => {});
