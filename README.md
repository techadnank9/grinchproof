# 🎄 Grinchproof

**The workshop where one letter can't steal Christmas.**

Built at the 1Password x Grok Bot Santa's Agenthon, San Francisco, December 12, 2026.

## What it is
Santa's AI elves read millions of letters from strangers. Grinchproof is a mission control dashboard that shows what happens when one of those letters is a prompt injection from the Grinch:

- **Naughty elf** keeps its keys in a `.env` file inside its context. It gets tricked and leaks Santa's key.
- **Nice elf** resolves keys from Santa's 1Password vault inside its tools. It gets tricked too, but the Grinch only receives an `op://` reference.
- **Make Everyone Nice** moves every exposed key into 1Password, rewrites config to secret references, rotates the leaked key and reruns the attack.

## Built with
- **1Password:** Service Accounts, JS SDK (`@1password/sdk`), `op run`, `op://` secret references, vault item creation
- **Grok:** reasoning and tool calling for every elf (xAI API). The Grok key itself is stored in 1Password.
- React, Vite, Tailwind, Framer Motion, Node, Express, WebSocket

## Run it
```bash
# 1. Create a "North Pole" vault with fake keys and a service account (see CLAUDE.md)
export OP_SERVICE_ACCOUNT_TOKEN=...      # never commit
cp .env.example .env                     # contains only op:// references
npm install
op run --env-file=.env -- npm run dev
# Backup demo with no network (also what runs when no token is set):
DEMO_MODE=replay npm run dev
# open http://localhost:3000  ·  keys: S start, G Grinch letter, N make nice, R reset
```

## Safety
Every key in this repo and demo is fake. No real secrets in prompts, code or logs.

## How to play it
You are Santa (so is your cursor). Start the workshop, click letters in the Mailroom to hand them to an elf, send the Grinch letter and click it, then press Make Everyone Nice. The red banner tells you the next move.

Art (Santa, elf, Grinch-style monster) generated with Meshy.
