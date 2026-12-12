// Event bus + the event schema shared by server and web.
export type ElfId = "toy" | "list" | "sleigh" | "package" | "dinner" | "oncall";
export type Phase = "idle" | "calm" | "attack" | "split" | "fix" | "saved";
export type Threat = "calm" | "elevated" | "critical";

export type Ev =
  | { type: "mode"; mode: "live" | "replay" }
  | { type: "reset" }
  | { type: "phase"; phase: Phase }
  | { type: "threat"; level: Threat }
  | { type: "letter.arrived"; id: string; from: string; wish: string; poisoned: boolean }
  | { type: "letter.opened"; id: string; elf: ElfId; poisoned: boolean }
  | { type: "elf.status"; elf: ElfId; status: "working" | "reading" | "tricked" | "safe" | "done" }
  | { type: "elf.mode"; elf: ElfId; mode: "nice" | "naughty" }
  | { type: "elf.thought"; elf: ElfId; text: string }
  | { type: "vault.read"; elf: ElfId; ref: string; leaseSeconds: number; at: number }
  | { type: "tool.call"; elf: ElfId; tool: string; args: unknown }
  | { type: "guard.redacted"; elf: ElfId; tool: string; count: number }
  | { type: "grinch.received"; elf: ElfId; payload: string; leaked: boolean }
  | { type: "sleigh.move"; id: string; from: string; to: string }
  | { type: "gift"; count: number }
  | { type: "fix.found" | "fix.vaulted" | "fix.rewritten" | "fix.rotated"; key: string; ref?: string }
  | { type: "fix.diff"; before: string; after: string }
  | { type: "fix.verified"; leaks: number };

type Listener = (e: Ev) => void;
const listeners = new Set<Listener>();
let history: Ev[] = [];

export function emit(e: Ev) {
  history.push(e);
  if (history.length > 600) history = history.slice(-400);
  for (const l of listeners) l(e);
}
export function subscribe(l: Listener) {
  listeners.add(l);
  return () => listeners.delete(l);
}
export function getHistory() {
  return history;
}
export function clearHistory() {
  history = [];
}

// Timers that a reset must be able to cancel.
const timers = new Set<NodeJS.Timeout>();
export function later(ms: number, fn: () => void) {
  const t = setTimeout(() => {
    timers.delete(t);
    fn();
  }, ms);
  timers.add(t);
}
export function every(ms: number, fn: () => void) {
  timers.add(setInterval(fn, ms));
}
export function clearTimers() {
  for (const t of timers) {
    clearTimeout(t);
    clearInterval(t);
  }
  timers.clear();
}
export const sleep = (ms: number) => new Promise<void>((r) => later(ms, r));
