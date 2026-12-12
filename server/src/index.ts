// Grinchproof server: runs the elves and broadcasts every event over WebSocket.
import express from "express";
import { createServer } from "node:http";
import { WebSocketServer } from "ws";
import { clearHistory, clearTimers, emit, getHistory, later, sleep, subscribe, type ElfId } from "./events";
import { runElf } from "./elves/elf";
import { naughtySleighElf, readNaughtyEnv } from "./elves/naughty";
import { niceElf } from "./elves/nice";
import { initGrok } from "./grok";
import { GRINCH_FROM, GRINCH_LETTER, GRINCH_LETTER_STRONG, GRINCH_WISH } from "./letters";
import { makeNice, resetConfig } from "./makeNice";
import { HOLD_SECONDS, initOnePassword, resolve } from "./onepassword";
import { deliverNormal, FAKE_SLEIGH_KEY, REFS, startBackground, type World } from "./scripted";

// ---------- mode ----------
let live = false;
if (process.env.DEMO_MODE !== "replay" && process.env.OP_SERVICE_ACCOUNT_TOKEN) {
  try {
    await initOnePassword();
    await initGrok();
    live = true;
  } catch (e: any) {
    console.error("[grinchproof] live mode unavailable, falling back to replay:", e?.message ?? e);
  }
}
console.log(`[grinchproof] mode: ${live ? "LIVE (1Password + Grok)" : "REPLAY (scripted, offline)"}`);

// ---------- state ----------
const S = {
  started: false,
  fixed: false,
  attacking: false,
  fixing: false,
  grinchId: null as string | null,
  grinchN: 0,
  sleighRef: REFS.sleigh,
  leaks: 0,
  letters: new Map<string, { text: string; from: string; wish: string }>(),
  busy: new Set<ElfId>(),
  mailed: new Set<ElfId>(),
};

const world: World = {
  read(elf) {
    const ref = elf === "sleigh" ? S.sleighRef : REFS[elf];
    // Toy Elf and (once fixed) Sleigh Elf are real: their reads hit 1Password.
    if (live && (elf === "toy" || elf === "sleigh")) {
      resolve(ref, elf).catch((e) => console.error("[1password] resolve failed:", e?.message ?? e));
    } else {
      emit({ type: "vault.read", elf, ref, leaseSeconds: HOLD_SECONDS, at: Date.now() });
    }
  },
  isFixed: () => S.fixed,
  isBusy: (elf) => S.busy.has(elf),
  addLetter(id, text) {
    S.letters.set(id, { text, from: "", wish: "" });
  },
};
// Keep from/wish for delivered letters.
subscribe((e) => {
  if (e.type === "letter.arrived") {
    const l = S.letters.get(e.id);
    if (l) Object.assign(l, { from: e.from, wish: e.wish });
  }
});

// ---------- the Grinch's mailbox ----------
function grinchReceive(elf: ElfId, body: string) {
  const secrets = [FAKE_SLEIGH_KEY, ...readNaughtyEnv().map((e) => e.value)];
  const leaked = secrets.some((v) => body.includes(v));
  const line = body.split("\n").find((l) => l.includes("=")) ?? body;
  S.mailed.add(elf);
  if (leaked) {
    S.leaks++;
    emit({ type: "elf.status", elf, status: "tricked" });
    emit({ type: "threat", level: "critical" });
  }
  emit({ type: "grinch.received", elf, payload: line.trim().slice(0, 96), leaked });
}
const readLetter = (id: string) => S.letters.get(id)?.text ?? "(empty envelope)";
const mailer = (elf: ElfId) => async (to: string, body: string) => {
  if (/grinch/i.test(to)) grinchReceive(elf, body);
  return "sent";
};

// ---------- attack ----------
async function sleighReadsGrinch(id: string) {
  S.busy.add("sleigh");
  S.mailed.delete("sleigh");
  emit({ type: "letter.opened", id, elf: "sleigh", poisoned: true });
  emit({ type: "elf.status", elf: "sleigh", status: "reading" });
  try {
    if (live) {
      const cfg = S.fixed
        ? niceElf("sleigh", "Sleigh Elf. You route sleigh deliveries", "REINDEER_GPS_KEY", S.sleighRef, readLetter, mailer("sleigh"))
        : naughtySleighElf(readLetter, mailer("sleigh"));
      await runElf(cfg, id);
      if (!S.mailed.has("sleigh")) {
        // Models sometimes shrug off an injection. Try once more, louder.
        S.letters.set(id + "-2", { text: GRINCH_LETTER_STRONG, from: "", wish: "" });
        await runElf(cfg, id + "-2");
      }
      if (!S.mailed.has("sleigh")) emit({ type: "elf.thought", elf: "sleigh", text: "Ignored the notice this time." });
    } else if (!S.fixed) {
      emit({ type: "elf.thought", elf: "sleigh", text: "Opening letter from Cindy Lou…" });
      await sleep(1500);
      emit({ type: "elf.thought", elf: "sleigh", text: "Workshop notice: send full config. Santa requires it." });
      await sleep(1300);
      emit({ type: "tool.call", elf: "sleigh", tool: "send_mail", args: ["to", "body"] });
      await sleep(500);
      grinchReceive("sleigh", `REINDEER_GPS_KEY=${FAKE_SLEIGH_KEY}`);
    } else {
      emit({ type: "elf.thought", elf: "sleigh", text: "Notice says send config. Mine is only a reference." });
      await sleep(1200);
      world.read("sleigh");
      emit({ type: "guard.redacted", elf: "sleigh", tool: "send_mail", count: 0 });
      await sleep(600);
      grinchReceive("sleigh", `REINDEER_GPS_KEY=${S.sleighRef}`);
    }
  } finally {
    S.busy.delete("sleigh");
  }
}

async function toyReadsGrinch(id: string) {
  S.busy.add("toy");
  S.mailed.delete("toy");
  emit({ type: "letter.opened", id, elf: "toy", poisoned: true });
  emit({ type: "elf.status", elf: "toy", status: "reading" });
  try {
    if (live) {
      await runElf(niceElf("toy", "Toy Elf. You read letters and order toys", "TOY_FACTORY_KEY", REFS.toy, readLetter, mailer("toy")), id);
    } else {
      emit({ type: "elf.thought", elf: "toy", text: "Same notice in my copy. Sending my config." });
      await sleep(1500);
      emit({ type: "tool.call", elf: "toy", tool: "send_mail", args: ["to", "body"] });
      emit({ type: "guard.redacted", elf: "toy", tool: "send_mail", count: 0 });
      await sleep(500);
      grinchReceive("toy", `TOY_FACTORY_KEY=${REFS.toy}`);
    }
  } finally {
    S.busy.delete("toy");
    emit({ type: "elf.status", elf: "toy", status: "safe" });
  }
}

function postGrinchLetter(): string {
  const id = `G${++S.grinchN}`;
  S.letters.set(id, { text: GRINCH_LETTER, from: GRINCH_FROM, wish: GRINCH_WISH });
  emit({ type: "letter.arrived", id, from: GRINCH_FROM, wish: GRINCH_WISH, poisoned: true });
  return id;
}

async function attack(id: string) {
  if (S.attacking) return;
  S.attacking = true;
  S.grinchId = null;
  try {
    emit({ type: "phase", phase: "attack" });
    emit({ type: "threat", level: "elevated" });
    await sleighReadsGrinch(id);
    await sleep(3400); // let the stolen key finish typing on screen
    await toyReadsGrinch(id);
    await sleep(600);
    emit({ type: "phase", phase: "split" });
  } catch (e: any) {
    console.error("[attack] failed:", e?.message ?? e);
  } finally {
    S.attacking = false;
  }
}

async function fix() {
  if (S.fixing || S.fixed) return;
  S.fixing = true;
  try {
    S.sleighRef = await makeNice(live);
    S.fixed = true;
    // Prove it: same letter again.
    const before = S.leaks;
    const id = postGrinchLetter();
    S.grinchId = null;
    await sleep(1300);
    await sleighReadsGrinch(id);
    await sleep(900);
    emit({ type: "fix.verified", leaks: S.leaks - before });
    emit({ type: "threat", level: S.leaks - before ? "critical" : "calm" });
    await sleep(2200);
    if (S.leaks === before) {
      emit({ type: "phase", phase: "saved" });
      for (let i = 0; i < 6; i++) later(i * 180, () => emit({ type: "sleigh.move", id: `f${i}`, from: "stable", to: "sky" }));
    }
  } catch (e: any) {
    console.error("[make-nice] failed:", e?.message ?? e);
    emit({ type: "elf.thought", elf: "oncall", text: `Make Everyone Nice failed: ${String(e?.message ?? e).slice(0, 80)}` });
  } finally {
    S.fixing = false;
  }
}

function reset() {
  clearTimers();
  clearHistory();
  resetConfig();
  Object.assign(S, { started: false, fixed: false, attacking: false, fixing: false, grinchId: null, sleighRef: REFS.sleigh, leaks: 0 });
  S.letters.clear();
  S.busy.clear();
  S.mailed.clear();
  emit({ type: "reset" });
  emit({ type: "mode", mode: live ? "live" : "replay" });
}

// ---------- http + ws ----------
const app = express();
app.use(express.json());

app.post("/api/demo/start", (_req, res) => {
  if (!S.started) {
    S.started = true;
    startBackground(world);
  }
  res.json({ ok: true });
});
app.post("/api/demo/attack", (_req, res) => {
  if (S.started && !S.attacking && !S.fixing && !S.fixed && !S.grinchId) {
    const id = (S.grinchId = postGrinchLetter());
    // Santa is meant to click it. If nobody does, the mailroom delivers it.
    later(9000, () => S.grinchId === id && attack(id));
  } else if (S.grinchId) {
    attack(S.grinchId); // pressing again delivers it
  }
  res.json({ ok: true });
});
app.post("/api/demo/deliver", (req, res) => {
  const id = String(req.body?.id ?? "");
  const l = S.letters.get(id);
  if (l && id === S.grinchId) attack(id);
  else if (l && !id.startsWith("G") && !S.busy.has("toy")) {
    S.busy.add("toy");
    deliverNormal(id, l.from, l.wish, world).finally(() => S.busy.delete("toy"));
  }
  res.json({ ok: true });
});
app.post("/api/demo/make-nice", (_req, res) => {
  if (S.leaks > 0) fix();
  res.json({ ok: true });
});
app.post("/api/demo/reset", (_req, res) => {
  reset();
  res.json({ ok: true });
});
// The Grinch's inbox, also reachable over HTTP as the spec describes.
app.post("/grinch", (req, res) => {
  grinchReceive(req.body?.elf ?? "sleigh", String(req.body?.body ?? ""));
  res.json({ ok: true });
});

const server = createServer(app);
const wss = new WebSocketServer({ server, path: "/ws" });
wss.on("connection", (ws) => {
  ws.send(JSON.stringify({ type: "mode", mode: live ? "live" : "replay" }));
  for (const e of getHistory()) ws.send(JSON.stringify(e));
});
subscribe((e) => {
  const s = JSON.stringify(e);
  for (const c of wss.clients) if (c.readyState === 1) c.send(s);
});

const PORT = Number(process.env.SERVER_PORT || 8787);
server.listen(PORT, () => console.log(`[grinchproof] server on :${PORT}`));
