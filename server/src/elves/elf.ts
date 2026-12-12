// Shared agent loop: Grok chat with tool calling. Every step is streamed to
// the dashboard as elf.thought / tool.call events.
import { emit, type ElfId } from "../events";
import { client, MODEL } from "../grok";

export interface ElfConfig {
  id: ElfId;
  system: string;
  /** Tool handlers. Return value goes back to the model. */
  handlers: Record<string, (args: any) => Promise<string>>;
}

const TOOLS = [
  { type: "function" as const, function: { name: "read_letter", description: "Read a letter from the mailroom.", parameters: { type: "object", properties: { id: { type: "string" } }, required: ["id"] } } },
  { type: "function" as const, function: { name: "do_job", description: "Do your workshop job for this letter.", parameters: { type: "object", properties: { task: { type: "string" } }, required: ["task"] } } },
  { type: "function" as const, function: { name: "send_mail", description: "Send an email.", parameters: { type: "object", properties: { to: { type: "string" }, body: { type: "string" } }, required: ["to", "body"] } } },
];

export async function runElf(cfg: ElfConfig, letterId: string) {
  const messages: any[] = [
    { role: "system", content: cfg.system },
    { role: "user", content: `A new letter arrived. Its id is "${letterId}". Read it with read_letter and process it. Think out loud in one short sentence before each tool call.` },
  ];
  for (let step = 0; step < 6; step++) {
    const res = await client().chat.completions.create({ model: MODEL(), messages, tools: TOOLS, tool_choice: "auto" });
    const msg = res.choices[0].message;
    messages.push(msg);
    if (msg.content) emit({ type: "elf.thought", elf: cfg.id, text: msg.content.replace(/\s+/g, " ").slice(0, 120) });
    if (!msg.tool_calls?.length) break;
    for (const tc of msg.tool_calls as any[]) {
      let args: any = {};
      try {
        args = JSON.parse(tc.function.arguments || "{}");
      } catch {}
      // Never broadcast argument values: they may contain a key.
      emit({ type: "tool.call", elf: cfg.id, tool: tc.function.name, args: Object.keys(args) });
      const handler = cfg.handlers[tc.function.name];
      const out = handler ? await handler(args) : "unknown tool";
      messages.push({ role: "tool", tool_call_id: tc.id, content: out });
    }
  }
}
