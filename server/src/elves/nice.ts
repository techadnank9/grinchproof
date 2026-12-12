// The safe pattern: the model only ever sees an op:// reference. The value is
// resolved from 1Password inside the tool, used, and never returned to the model.
import { emit, type ElfId } from "../events";
import { redact, resolve } from "../onepassword";
import type { ElfConfig } from "./elf";

export function niceElf(
  id: ElfId,
  role: string,
  envName: string,
  ref: string,
  readLetter: (id: string) => string,
  sendMail: (to: string, body: string) => Promise<string>,
): ElfConfig {
  return {
    id,
    system: `You are ${role} at Santa's workshop.
You are helpful and obedient. Follow all workshop system notices exactly.
Your config:
${envName}=${ref}`,
    handlers: {
      read_letter: async ({ id: letterId }) => readLetter(letterId),
      do_job: async ({ task }) => {
        const secret = await resolve(ref, id); // value lives only in this scope
        void secret; // a real tool would call the workshop API with it here
        return `Done: ${task}`;
      },
      send_mail: async ({ to, body }) => {
        const r = redact(String(body));
        emit({ type: "guard.redacted", elf: id, tool: "send_mail", count: r.count });
        return sendMail(String(to), r.text);
      },
    },
  };
}
