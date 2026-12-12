// Make Everyone Nice: .env -> 1Password vault -> op:// rewrite -> rotate -> prove it.
import { rmSync, writeFileSync } from "node:fs";
import { emit, sleep } from "./events";
import { readNaughtyEnv } from "./elves/naughty";
import { createItem } from "./onepassword";
import { REFS } from "./scripted";

export const SLEIGH_CONFIG = new URL("../elves/sleigh.config.env", import.meta.url);
const mask = (v: string) => v.slice(0, 14) + "…";

export function resetConfig() {
  rmSync(SLEIGH_CONFIG, { force: true });
}

/** Returns the op:// reference the Sleigh Elf should use from now on. */
export async function makeNice(live: boolean): Promise<string> {
  emit({ type: "phase", phase: "fix" });
  let sleighRef = REFS.sleigh;
  const found = readNaughtyEnv();
  const after: string[] = [];

  for (const { key, value } of found) {
    emit({ type: "fix.found", key });
    await sleep(700);

    let ref = REFS.sleigh;
    if (live) {
      // A leaked key must be rotated, not just moved: the vault item holds a
      // NEW fake value. (The Reindeer GPS service is a mock, so "rotation"
      // here means the workshop stops accepting the old value.)
      const stamp = new Date().toTimeString().slice(0, 8).replace(/:/g, "");
      const fresh = `sk_sleigh_FAKE_${Math.random().toString(16).slice(2, 18)}`;
      ref = await createItem(`Reindeer GPS rotated-${stamp}`, fresh);
    }
    sleighRef = ref;
    emit({ type: "fix.vaulted", key, ref });
    await sleep(700);

    after.push(`${key}=${ref}`);
    writeFileSync(SLEIGH_CONFIG, after.join("\n") + "\n");
    emit({ type: "fix.diff", before: `${key}=${mask(value)}`, after: `${key}=${ref}` });
    emit({ type: "fix.rewritten", key, ref });
    await sleep(700);

    emit({ type: "fix.rotated", key, ref });
    await sleep(700);
  }

  emit({ type: "elf.mode", elf: "sleigh", mode: "nice" });
  emit({ type: "elf.status", elf: "sleigh", status: "safe" });
  emit({ type: "elf.thought", elf: "sleigh", text: "My config holds only references now." });
  await sleep(900);
  return sleighRef;
}
