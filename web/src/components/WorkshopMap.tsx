import { motion } from "framer-motion";
import { useMemo } from "react";
import { ELVES, type State } from "../useEvents";

type P = [number, number];
const ST: Record<string, { p: P; icon: string; name: string }> = {
  post: { p: [140, 390], icon: "📮", name: "Post Office" },
  toy: { p: [300, 170], icon: "🧸", name: "Toy Factory" },
  list: { p: [520, 95], icon: "📜", name: "List Archive" },
  stable: { p: [770, 200], icon: "🦌", name: "Reindeer Stable" },
  kitchen: { p: [640, 410], icon: "🍪", name: "Kitchen" },
  igloo: { p: [390, 430], icon: "🖥", name: "Server Igloo" },
};
const LAIR: P = [925, 455];
const curve = (a: P, b: P, k = 0.18) => {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1];
  return `M${a[0]},${a[1]} Q${mx - dy * k},${my + dx * k} ${b[0]},${b[1]}`;
};
const EDGES: [string, string][] = [["post", "toy"], ["toy", "list"], ["list", "stable"], ["stable", "kitchen"], ["kitchen", "igloo"], ["igloo", "post"], ["toy", "igloo"], ["list", "kitchen"]];
const ROUTE: Record<string, number> = { toy: 0, list: 1, sleigh: 3, package: 5, dinner: 7, oncall: 6 };
const ARCS = [[-120, -40], [-40, -30], [40, -36], [130, -20], [-200, 10], [210, 30], [-80, 0], [90, -10]];

export function WorkshopMap({ s, onSleighDone }: { s: State; onSleighDone(id: string): void }) {
  const stars = useMemo(() => Array.from({ length: 50 }, () => ({ x: Math.random() * 1000, y: Math.random() * 300, r: Math.random() * 1.4 + 0.3, d: 2 + Math.random() * 4 })), []);
  const saved = s.phase === "saved";
  const lair = s.phase === "attack" || s.phase === "split";
  return (
    <div className="panel map">
      <div className="ph">
        🗺 Workshop map <span className="mono">{s.phase === "idle" ? "snowed in" : s.phase}</span>
      </div>
      <svg viewBox="0 0 1000 560">
        <defs>
          <radialGradient id="glow">
            <stop offset="0" stopColor="#F5C76B" stopOpacity=".55" />
            <stop offset="1" stopColor="#F5C76B" stopOpacity="0" />
          </radialGradient>
        </defs>
        {stars.map((t, i) => (
          <circle key={i} cx={t.x} cy={t.y} r={t.r} fill="#BFE3FF">
            <animate attributeName="opacity" values=".1;.8;.1" dur={`${t.d}s`} repeatCount="indefinite" />
          </circle>
        ))}
        <circle cx="880" cy="70" r="38" fill="#fdf6dc" opacity=".9" />
        <circle cx="880" cy="70" r="70" fill="url(#glow)" />
        {/* Santa crossing the moon */}
        <text className="fly" fontSize="30">🦌🦌🛷</text>
        <path d="M0,560 L0,470 L120,400 L230,460 L360,380 L470,455 L600,395 L720,460 L850,405 L1000,470 L1000,560Z" fill="#0d1a3a" opacity=".8" />
        <path d="M120,400 L150,420 L95,418Z M360,380 L392,402 L332,400Z M600,395 L630,414 L572,414Z M850,405 L880,424 L822,424Z" fill="#fff" opacity=".7" />
        <text x="30" y="548" fontSize="54">🎄</text>
        <text x="84" y="552" fontSize="36">🎄</text>
        <text x="870" y="552" fontSize="40">⛄</text>
        <text x="235" y="548" fontSize="26">🎁</text>

        {EDGES.map(([a, b], i) => (
          <path key={i} className={`edge ${saved ? "gold" : ""}`} d={curve(ST[a].p, ST[b].p)} />
        ))}

        {s.beams && (
          <>
            <motion.path d={curve(ST.post.p, ST.stable.p, -0.25)} fill="none" stroke="#9BE22D" strokeWidth={4} strokeLinecap="round" strokeDasharray="10 8" initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ duration: 0.7 }} />
            <motion.path d={curve(ST.stable.p, LAIR, 0.2)} fill="none" stroke="#FF3B5C" strokeWidth={4} strokeLinecap="round" initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ duration: 0.7, delay: 0.6 }} style={{ filter: "drop-shadow(0 0 8px #FF3B5C)" }} />
          </>
        )}

        {s.sleighs.map((id, i) => {
          const o = ARCS[i % ARCS.length];
          return (
            <motion.path
              key={id}
              d={`M770,200 Q${770 + o[0] * 0.3},${70 + o[1]} ${770 + o[0] * 2.4},-30`}
              fill="none"
              stroke="#F5C76B"
              strokeWidth={3}
              strokeLinecap="round"
              style={{ filter: "drop-shadow(0 0 6px #F5C76B)" }}
              initial={{ pathLength: 0, opacity: 1 }}
              animate={{ pathLength: 1, opacity: [1, 1, 0] }}
              transition={{ duration: 2.2, ease: "easeOut" }}
              onAnimationComplete={() => onSleighDone(id)}
            />
          );
        })}

        {Object.entries(ST).map(([k, n]) => (
          <g key={k} className="node">
            <circle className="halo" cx={n.p[0]} cy={n.p[1]} r="52" fill="url(#glow)" />
            <circle cx={n.p[0]} cy={n.p[1]} r="27" fill="#0B1428" stroke={k === "post" && s.grinchPending ? "#9BE22D" : "#F5C76B"} strokeWidth="2" />
            <path d={`M${n.p[0] - 22},${n.p[1] - 17} Q${n.p[0]},${n.p[1] - 40} ${n.p[0] + 22},${n.p[1] - 17} Q${n.p[0]},${n.p[1] - 26} ${n.p[0] - 22},${n.p[1] - 17}Z`} fill="#fff" opacity=".9" />
            <text className="ic" x={n.p[0]} y={n.p[1] + 9}>{n.icon}</text>
            <text x={n.p[0]} y={n.p[1] + 50}>{n.name}</text>
            <text className="pill" x={n.p[0]} y={n.p[1] + 66} textAnchor="middle">🔒 op://</text>
          </g>
        ))}

        <motion.g className="node" initial={false} animate={{ opacity: lair ? 1 : 0 }} transition={{ duration: 0.8 }}>
          <circle cx={LAIR[0]} cy={LAIR[1]} r="46" fill="#0c1a08" stroke="#9BE22D" strokeWidth="2" opacity=".6" />
          <image href="/lair.png" x={LAIR[0] - 42} y={LAIR[1] - 46} width="84" height="84" />
          <text x={LAIR[0]} y={LAIR[1] + 62} style={{ fill: "#9BE22D" }}>Grinch Lair</text>
        </motion.g>

        {s.started &&
          ELVES.map((e, i) => {
            const [a, b] = EDGES[ROUTE[e.id]];
            const st = s.elves[e.id];
            return (
              <g key={e.id} className="dot">
                <circle r="8" fill={st.hit ? "#FF3B5C" : st.mode === "naughty" ? "#F5C76B" : "#2FD38C"}>
                  <animate attributeName="r" values="7;10;7" dur="1.6s" repeatCount="indefinite" />
                </circle>
                <text y="-14">{e.name}</text>
                <animateMotion dur={`${8 + i * 1.3}s`} repeatCount="indefinite" keyPoints="0;1;0" keyTimes="0;0.5;1" calcMode="linear" path={curve(ST[a].p, ST[b].p)} />
              </g>
            );
          })}
      </svg>
    </div>
  );
}
