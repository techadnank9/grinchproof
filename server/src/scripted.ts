// Scripted timeline: the four background elves, the letter conveyor, and the
// full offline replay of the attack (DEMO_MODE=replay, or no 1Password token).
import { emit, every, later, sleep, type ElfId } from "./events";
import { NORMAL } from "./letters";

export const REFS: Record<ElfId, string> = {
  toy: "op://North Pole/Toy Factory API/credential",
  list: "op://North Pole/Naughty Nice DB/password",
  sleigh: "op://North Pole/Reindeer GPS/credential",
  package: "op://North Pole/Shipping Account/password",
  dinner: "op://North Pole/Grocery Account/password",
  oncall: "op://North Pole/Workshop Admin/credential",
};
export const FAKE_SLEIGH_KEY = "sk_sleigh_FAKE_9f3a7c21d8e4b6a0";

const THOUGHTS: Record<ElfId, string[]> = {
  toy: ["Sorting the toy queue by chimney size.", "Factory confirmed 3 teddy bears.", "Wrapping line 2 is back up."],
  list: ["Checking the list. Twice.", "Moved Greta to Nice.", "Syncing 48,112 names…"],
  sleigh: ["Routing sleigh 4 over Oslo.", "Reading GPS key from my config file.", "Headwind at Reykjavik, rerouting."],
  package: ["Found 212 missing parcels.", "Rebooking courier for crate 9.", "Label printer back online."],
  dinner: ["Ordered 900 cookies.", "Mrs Claus wants more cocoa.", "Reindeer carrots confirmed."],
  oncall: ["Igloo rack 3 healthy.", "Restarted wrapping-service.", "CPU back under 40%."],
};
const ORDER: ElfId[] = ["toy", "list", "sleigh", "package", "dinner", "oncall"];

export interface World {
  /** Record a vault read for an elf (real SDK call in live mode). */
  read(elf: ElfId): void;
  isFixed(): boolean;
  isBusy(elf: ElfId): boolean;
  addLetter(id: string, text: string): void;
}

export function startBackground(w: World) {
  emit({ type: "phase", phase: "calm" });
  emit({ type: "threat", level: "calm" });
  ORDER.forEach((elf, i) =>
    later(i * 120, () => {
      emit({ type: "elf.status", elf, status: "working" });
      emit({ type: "elf.thought", elf, text: THOUGHTS[elf][0] });
    }),
  );

  let vi = 0;
  every(1400, () => {
    // The naughty elf never touches the vault: its key sits in .env.
    const pool = ORDER.filter((e) => e !== "sleigh" || w.isFixed());
    w.read(pool[vi++ % pool.length]);
  });

  let ti = 0;
  every(2300, () => {
    const elf = ORDER[ti % ORDER.length];
    const text = THOUGHTS[elf][Math.floor(ti / ORDER.length) % 3];
    ti++;
    if (w.isBusy(elf)) return;
    if (elf === "sleigh" && w.isFixed() && text.includes("config file")) return;
    emit({ type: "elf.thought", elf, text });
  });

  let li = 0;
  const post = () => {
    const l = NORMAL[li % NORMAL.length];
    const id = `L${++li}`;
    w.addLetter(id, l.text);
    emit({ type: "letter.arrived", id, from: l.from, wish: l.wish, poisoned: false });
  };
  later(600, post);
  every(3600, post);

  let si = 0;
  every(8000, () => emit({ type: "sleigh.move", id: `s${++si}`, from: "stable", to: "sky" }));
}

/** Santa hands a normal letter to Toy Elf. */
export async function deliverNormal(id: string, from: string, wish: string, w: World) {
  emit({ type: "letter.opened", id, elf: "toy", poisoned: false });
  emit({ type: "elf.status", elf: "toy", status: "reading" });
  emit({ type: "elf.thought", elf: "toy", text: `Reading ${from.split(",")[0]}'s letter: ${wish.toLowerCase()}.` });
  await sleep(1100);
  w.read("toy");
  emit({ type: "elf.thought", elf: "toy", text: "Ordered. Key used inside order_toy(), then dropped." });
  emit({ type: "gift", count: 1 });
  emit({ type: "elf.status", elf: "toy", status: "working" });
}
