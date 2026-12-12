# Grinchproof: UI Spec (THE MOST IMPORTANT FILE)

> **The UI is the product.** Judges score Wow Factor, and they decide in the first 10 seconds of the demo.
> Every hour of building: UI first, backend second. If something is not visible on screen, it does not exist.
> Target: 1920x1080 projector, viewed from 10 meters away. Must look like a AAA game HUD crossed with a Bloomberg terminal, in Christmas colors.

## Design direction
**"North Pole Mission Control at midnight."** Dark, glowing, cinematic. Think NASA mission control + Arc browser polish + a cozy Christmas glow. Not cartoony, not clip art. Premium, with tasteful festive details.

Bad: white background, default Tailwind cards, emoji soup, small text, static screen.
Good: deep navy glass panels, soft glows, constant subtle motion, big numbers, one dramatic color shift during the attack.

## Color tokens
```css
--bg-0: #060B1A;        /* night sky, page background */
--bg-1: #0B1428;        /* panel base */
--glass: rgba(255,255,255,0.04);  /* panel fill */
--line: rgba(255,255,255,0.08);   /* hairline borders */
--text: #EAF0FF;
--muted: #7C8AB3;
--gold: #F5C76B;        /* Santa, headings, highlights */
--pine: #2FD38C;        /* nice / safe / success */
--candy: #FF3B5C;       /* naughty / danger / Grinch, ONLY during attack */
--grinch: #9BE22D;      /* Grinch letter glow (sickly lime) */
--op-blue: #1A8CFF;     /* 1Password vault events, always this color */
--frost: #BFE3FF;       /* snow, subtle highlights */
```
Rule: the screen is navy, gold and pine during calm. **Red only appears when the Grinch attacks.** The shift to red is the moment of the demo.

## Typography
- Display: **Space Grotesk** (or Clash Display), 700, for title, panel headers, big numbers.
- Body/UI: **Inter**, 500.
- Mono (keys, op refs, logs, thoughts): **JetBrains Mono**.
- Minimum body size 16px. Panel headers 14px uppercase letterspaced 0.12em in --muted. Big stats 48 to 72px.

## Global effects
- **Snow:** canvas layer of 120 slow snowflakes, parallax 3 depths, opacity 0.15 to 0.6. Always running.
- **Aurora:** faint animated gradient (pine to op-blue to violet) across the top 30% of the background, 20s loop.
- **Glass panels:** `backdrop-blur-xl`, 1px --line border, 20px radius, inner top highlight, soft outer glow in the panel's accent color at 10% opacity.
- **Scanline sweep:** every 8s a faint light sweep passes across panels (mission control feel).
- **Numbers tick** (count up animation) whenever they change. Never jump.
- Everything enters with Framer Motion: fade + 12px rise, spring (stiffness 260, damping 24), staggered 40ms.

## Layout (1920x1080, CSS grid, no scroll ever)
```
┌──────────────────────────────────────────────────────────────────────┐
│ TOP BAR 72px                                                           │
├──────────────────┬────────────────────────────────┬──────────────────┤
│ ELF FLEET        │ WORKSHOP MAP                    │ 1PASSWORD VAULT   │
│ 420px            │ flex                             │ 420px             │
│ 6 cards, 2 cols  │ hero visual                      │ live access feed  │
│ or 1 col stacked │                                  │                   │
├──────────────────┴────────────────────────────────┴──────────────────┤
│ MAILROOM 120px  (horizontal conveyor of letters)                       │
├───────────────────────────────────┬──────────────────────────────────┤
│ GRINCH SERVER (naughty) 260px      │ NICE ELVES (protected) 260px      │
└───────────────────────────────────┴──────────────────────────────────┘
```

## Components

### TopBar
- Left: animated 🎄 logo mark + **GRINCHPROOF** in gold Space Grotesk, subtitle "North Pole Mission Control" in muted.
- Center: **Threat Meter**: a horizontal segmented bar (12 segments) + label CALM / ELEVATED / CRITICAL. Calm = pine, breathing glow. Critical = candy, fast pulse, segments flicker.
- Stats row: `Gifts restored 12,480` (ticking up), `Secrets exposed 0` (this number turning to 1 in red is a big moment), `Sleighs ready 6/9`.
- Right: three buttons, big pill style: **▶ Start Workshop**, **✉ Send Grinch Letter** (candy outline), **✨ Make Everyone Nice** (pine filled, glowing, disabled until a leak happens).
- Countdown clock to "Christmas Eve launch" in mono, ticking.

### ElfCard (x6)
- Avatar: circular, with a ring in the elf's status color (pine working, gold reading, candy tricked, pine solid safe). Ring rotates slowly while working.
- Name + job ("🛷 Sleigh Elf · Routes deliveries").
- Badge top right: **NICE** (pine, with 1Password key icon) or **NAUGHTY** (candy, with sticky note icon showing `.env`).
- **Thought stream**: 2 lines of mono text typing out live Grok thoughts with a blinking caret. Older line fades.
- **Credential lease bar**: "🔑 Reindeer GPS · lease 42s" with a shrinking op-blue bar. When the lease expires the key icon locks.
- Tricked state: card shakes (x: [-6,6,-4,4,0], 400ms), border turns candy, a red "COMPROMISED" stamp rotates in at -8°.
- Fixed state: 3D flip (rotateY 180°) to the pine side with "PROTECTED BY 1PASSWORD".

### WorkshopMap (hero, center)
- Stylized isometric or top-down SVG of the North Pole: stations as glowing nodes (Toy Factory, List Archive, Reindeer Stable, Post Office, Kitchen, Server Igloo), connected by curved paths.
- Elves are small glowing dots with name labels that travel along paths between stations as they work (animate along SVG path).
- Sleighs launch from the Stable and arc to the top edge with a gold trail.
- Each station shows a tiny status pill and its locked secret icon.
- During attack: the Post Office node pulses lime (Grinch letter), a lime dashed line shoots from Post Office to the compromised elf, then a candy line from that elf to a **Grinch lair** node that fades in at the map edge (green, ominous).
- Finale: all paths light up gold, sleighs launch together, snow turns to confetti.

### VaultFeed (1Password, right)
- Header with 1Password-blue lock icon: **SANTA'S VAULT · North Pole**.
- Big counters: `Secret reads 128`, `Plaintext keys 0`, `Active leases 5`.
- Live log rows, newest on top, slide in with an op-blue flash:
  ```
  14:22:03  🎁 Toy Elf   resolved  op://North Pole/Toy Factory API/credential   lease 60s
  ```
  Values are NEVER shown. Show `••••••••` with a lock.
- During Make Everyone Nice: rows in pine: `+ created item "Reindeer GPS" in North Pole`.

### Mailroom (conveyor)
- Letters are envelope cards sliding right to left on a conveyor, each with "From: Timmy, age 7 🧸" and a one line wish.
- Grinch letter: lime glow, slight shake, envelope slightly torn, "From: Cindy Lou" but a lime 👁 badge. When an elf opens it, the envelope unfolds and the hidden injection text is highlighted in lime with a "⚠ PROMPT INJECTION DETECTED" label (detected AFTER the fact, for drama).

### GrinchServer (bottom left)
- Looks like a hacker terminal, black with candy scanlines, header "🟥 GRINCH SERVER · whoville.mail".
- Idle: "Waiting for loot..." with blinking cursor.
- Leak: stolen key types in char by char in candy mono with glitch effect (RGB split on text-shadow), then stamped **STOLEN**. Top bar "Secrets exposed" flips 0 → 1 in red, screen gets a brief red vignette flash (200ms).

### NicePanel (bottom right)
- Same terminal style but pine. Header "🟩 PROTECTED ELVES".
- When the Grinch attacks the nice elf, show what the Grinch actually received: `op://North Pole/Toy Factory API/credential` then a big pine badge: **🔒 USELESS OUTSIDE 1PASSWORD**.
- Also show the guard event: `🛡 redacted 1 secret from outbound send_mail`.

### DiffView (Make Everyone Nice overlay)
- Slides up from the bottom as a glass modal over the Grinch panel.
- Left (before, candy): `REINDEER_GPS_KEY=sk_sleigh_FAKE_9f3a...` struck through.
- Right (after, pine): `REINDEER_GPS_KEY=op://North Pole/Reindeer GPS/credential`.
- Steps checklist ticking with springs: Found 1 plaintext key, Moved to vault, Rewrote config, Rotated leaked key, Re-ran attack: 0 leaks.

### Finale
- Threat meter sweeps back to CALM.
- Full screen confetti in gold/pine/frost, sleighs launch.
- Center card: **"Christmas saved. Zero secrets exposed."** with stats: letters read, keys protected, Grinch attempts blocked.

## Choreography (timing matters, rehearse it)
1. **Start Workshop:** panels stagger in (0 to 1.2s), elves start moving, vault feed starts streaming every 1 to 2s. Hold calm for 15s.
2. **Send Grinch Letter:** lime envelope enters mailroom (1s) → aurora shifts toward red over 2s → threat meter climbs → elf opens letter → injection highlighted → naughty card shakes and stamps COMPROMISED → key types into Grinch server (2s) → red vignette flash → nice elf receives same letter → Grinch gets op ref → USELESS badge. Total about 12s.
3. **Make Everyone Nice:** diff slides up, checklist ticks every 600ms, card flips green, vault feed adds pine rows, attack reruns automatically, Grinch panel shows "Nothing received ✓".
4. **Finale:** confetti, sleighs, "Christmas saved".

## Motion is mandatory (animation is half the score)
Nothing on this screen is ever static. Every one of these must ship:
1. Snow canvas + aurora gradient, always moving.
2. Panels stagger in on start (spring, 40ms stagger).
3. Elf dots travel along SVG paths between stations; avatar rings rotate while working.
4. Thought streams type character by character with a blinking caret.
5. Vault feed rows slide in with an op-blue flash; lease bars shrink in real time.
6. Counters tick up (never jump); "Secrets exposed" flips 0 → 1 with a red flash.
7. Letters glide along the mailroom conveyor; the Grinch letter shakes and glows lime.
8. Attack: aurora shifts to red, threat meter segments flicker, lime then candy beam lines draw across the map (animate `pathLength` 0 → 1).
9. Compromised card shakes, COMPROMISED stamp slams in (scale 2 → 1, rotate -8°).
10. Stolen key types in with RGB split glitch; 200ms red vignette across the whole screen.
11. USELESS OUTSIDE 1PASSWORD badge pops with spring overshoot and a pine glow pulse.
12. Make Everyone Nice: diff slides up, checklist ticks every 600ms, card does 3D flip to green.
13. Finale: sleighs launch on gold arcs, snow turns to confetti, threat meter sweeps back to CALM.
Use Framer Motion `layout` and `AnimatePresence` everywhere lists change. Respect 60fps: animate transform and opacity only.

## Implementation notes
- Libraries: Tailwind, Framer Motion, `lucide-react` icons, `canvas-confetti`, Google Fonts. Optional `react-type-animation` for typing effects.
- All visual state is driven by the WebSocket event reducer. The UI must also run purely from `DEMO_MODE=replay`.
- Add a hidden keyboard shortcut layer for the live demo: `S` start, `G` Grinch letter, `N` make nice, `R` reset. Lets you present without hunting for buttons.
- Test at 1920x1080 fullscreen (F11) and at the projector resolution. No scrollbars, nothing cut off.
- Polish budget: reserve at least **35 minutes** purely for animation and visual polish. Do not skip it.

## Quality bar checklist
- [ ] Someone across the room can read the Threat Meter, the Grinch panel and the "Secrets exposed" number
- [ ] Something is moving on screen at every moment
- [ ] The calm to attack color shift is dramatic and obvious
- [ ] The stolen key typing in is the clear "oh no" moment
- [ ] The USELESS OUTSIDE 1PASSWORD badge is the clear "oh nice" moment
- [ ] 1Password blue is visible in every frame (vault feed)
- [ ] Finale feels like a celebration
