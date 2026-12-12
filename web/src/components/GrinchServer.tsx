import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import type { State } from "../useEvents";
import { Typewriter } from "./bits";

export function GrinchServer({ s }: { s: State }) {
  const [typed, setTyped] = useState(false);
  useEffect(() => setTyped(false), [s.loot]);
  return (
    <div className="panel term red">
      <div className="ph">
        🟥 Grinch server · whoville.mail <span>what the naughty elf sent</span>
      </div>
      <div className="tb">
        {!s.loot && !s.grinchOk && (
          <div className="idle">
            Waiting for loot...<span className="caret">▍</span>
          </div>
        )}
        {s.loot && (
          <div className={`loot ${s.lootDead ? "dead" : ""}`}>{s.lootDead ? s.loot : <Typewriter text={s.loot} speed={42} caret={false} onDone={() => setTyped(true)} />}</div>
        )}
        {s.loot && typed && !s.lootDead && (
          <motion.div className="stolen" initial={{ scale: 2.4, rotate: -6, opacity: 0 }} animate={{ scale: 1, rotate: -6, opacity: 1 }} transition={{ duration: 0.25 }}>
            STOLEN
          </motion.div>
        )}
        {s.lootDead && <div className="idle" style={{ fontSize: 15 }}>key rotated · the stolen value is dead</div>}
        {s.grinchOk && (
          <motion.div className="ok" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            Nothing received ✓
          </motion.div>
        )}
      </div>
      <img className="lair" src="/lair.png" alt="" />
    </div>
  );
}
