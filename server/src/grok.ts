// Grok (xAI) through its OpenAI-compatible API. The key comes from 1Password:
// either injected by `op run`, or resolved from the vault at startup.
import OpenAI from "openai";
import { resolveQuiet, VAULT } from "./onepassword";

let grok: OpenAI | null = null;
export const MODEL = () => process.env.GROK_MODEL || "grok-4";

export async function initGrok() {
  let key = process.env.XAI_API_KEY;
  if (!key || key.startsWith("op://")) key = await resolveQuiet(key || `op://${VAULT}/xAI/credential`);
  grok = new OpenAI({ apiKey: key, baseURL: "https://api.x.ai/v1" });
}

export function client(): OpenAI {
  if (!grok) throw new Error("Grok not initialised");
  return grok;
}
