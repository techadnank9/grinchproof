// 1Password JS SDK wrapper. Authenticates with a Service Account token that
// lives only in the shell (OP_SERVICE_ACCOUNT_TOKEN), never in a file.
// Method names follow https://www.1password.dev/sdks (createClient,
// secrets.resolve, vaults.list, items.create).
import { emit, type ElfId } from "./events";

export const VAULT = "North Pole";
// Our own rule: a resolved value is only held in a tool's memory this long.
// 1Password itself has no lease on secrets.resolve(); this is app-level.
export const HOLD_SECONDS = 20;

let sdk: any = null;
let client: any = null;
let vaultId: string | null = null;
const resolved = new Set<string>(); // values we have seen, for the outbound guard

export async function initOnePassword() {
  const mod: any = await import("@1password/sdk");
  sdk = mod.default ?? mod;
  client = await sdk.createClient({
    auth: process.env.OP_SERVICE_ACCOUNT_TOKEN!,
    integrationName: "Grinchproof",
    integrationVersion: "1.0.0",
  });
  const vaults = await client.vaults.list();
  for await (const v of vaults as any) if (v.title === VAULT) vaultId = v.id;
  if (!vaultId) throw new Error(`Service account cannot see a vault named "${VAULT}"`);
}

/** Resolve an op:// reference inside a tool. The value is never emitted. */
export async function resolve(ref: string, elf: ElfId): Promise<string> {
  const value: string = await client.secrets.resolve(ref);
  resolved.add(value);
  emit({ type: "vault.read", elf, ref, leaseSeconds: HOLD_SECONDS, at: Date.now() });
  return value;
}

/** Resolve without attributing the read to an elf (startup secrets). */
export async function resolveQuiet(ref: string): Promise<string> {
  const value: string = await client.secrets.resolve(ref);
  resolved.add(value);
  return value;
}

/** Create an API Credential item in the North Pole vault, return its op:// ref. */
export async function createItem(title: string, value: string): Promise<string> {
  await client.items.create({
    title,
    category: sdk.ItemCategory.ApiCredentials,
    vaultId,
    fields: [{ id: "credential", title: "credential", fieldType: sdk.ItemFieldType.Concealed, value }],
  });
  resolved.add(value);
  return `op://${VAULT}/${title}/credential`;
}

/** Belt and braces: strip any resolved secret value from outbound text. */
export function redact(text: string): { text: string; count: number } {
  let count = 0;
  for (const v of resolved) {
    if (v && text.includes(v)) {
      text = text.split(v).join("[REDACTED]");
      count++;
    }
  }
  return { text, count };
}
