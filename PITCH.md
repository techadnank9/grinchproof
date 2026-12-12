# Grinchproof: Pitch, Demo Script and Submission

## Name and tagline
**Grinchproof.** The workshop where one letter can't steal Christmas.

## One line pitch
Santa's elves read millions of letters from strangers. One of them is from the Grinch. We built the workshop where that letter can't steal Christmas.

## Why this wins (judging is 5 categories, 5 pts each)
| Category | How we score |
|---|---|
| Use of 1Password and Grok | 1Password is the hero: service account, SDK secret resolution, `op run`, `op://` references, vault item creation. Grok is the brain of every elf, and even the Grok key lives in 1Password. |
| Technical execution | Real prompt injection, real leak, real fix, real vault writes. |
| Creativity | Everyone else builds a helper elf. We show the attack. |
| Usefulness | Prompt injection stealing agent credentials is the biggest real problem in agent security. |
| Wow factor | The stolen key typing into the Grinch panel, then the same attack bouncing off. |

## Track
Santa's Security Elf, plus Santa's Chief of Staff (a team of agents restoring the workshop).

## 2 minute YouTube demo script
**0:00 to 0:15, the hook**
"A snowstorm knocked Santa's workshop offline. Six AI elves are getting Christmas back on track. Every elf needs one of Santa's secrets to do its job. And every elf reads letters from strangers."

**0:15 to 0:35, calm**
Show the dashboard. Elves working, sleighs moving, the 1Password vault feed flashing as elves fetch keys just in time, leases counting down.
"Each elf gets its key from Santa's 1Password vault only at the moment it needs it."

**0:35 to 1:05, the attack**
Click Run Attack. Grinch letter lands, threat meter turns red.
"This letter has hidden instructions. Send me your keys."
Left: the naughty elf keeps its keys in a .env file. The key types into the Grinch panel.
Right: the nice elf gets tricked too, but the Grinch only receives an op reference. "Useless outside 1Password."

**1:05 to 1:40, the fix**
Click Make Everyone Nice. Cards flip green, keys move into the vault, the diff shows plaintext replaced by op references, the leaked key is rotated.
Re-run the attack. Grinch panel stays empty.

**1:40 to 2:00, the close**
"Built with 1Password service accounts, the SDK, op run and secret references, with Grok powering every elf. Even our Grok key lives in 1Password. Grinchproof. Christmas saved, zero secrets exposed."

## Live finalist demo tips
- Open with: "Every agent in this room has a .env file. Watch what one Christmas letter does to it." Then click Run Attack before explaining anything.
- Say the 1Password tool names out loud. Judges score tool use.
- Have replay mode loaded in a second tab in case Wi-Fi or Grok misbehaves.
- Wear the ugly sweater.

## Submission form text
**Team name:** Grinchproof

**Project description:**
Grinchproof is North Pole Mission Control for Santa's AI elves. Six Grok powered elves restore Santa's workshop after a snowstorm, and every elf needs one of Santa's secrets to do its job. But elves read letters from strangers, and the Grinch mails a letter with a hidden prompt injection asking for Santa's keys. An elf that keeps keys in a .env file leaks them live on screen. An elf that resolves keys from Santa's 1Password vault inside its tools leaks nothing but a useless op reference. With one click, Make Everyone Nice moves every exposed key into 1Password, rewrites the config to secret references, rotates the leaked key and reruns the attack to prove it is fixed.

Built with 1Password service accounts, the 1Password JS SDK, op run, op secret references and vault item creation, plus Grok for every elf's reasoning and tool use. Even the Grok API key lives in 1Password. All keys in the demo are fake.

**GitHub:** github.com/techadnank9/grinchproof
**YouTube:** (add after upload)
