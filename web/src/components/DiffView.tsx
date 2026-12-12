import { AnimatePresence, motion } from "framer-motion";
import type { State } from "../useEvents";

export function DiffView({ s }: { s: State }) {
  const f = s.fix;
  const steps: [boolean, string][] = [
    [f.found, "Found 1 plaintext key in .env"],
    [f.vaulted, "Moved to 1Password vault"],
    [f.rewritten, "Rewrote config to op:// reference"],
    [f.rotated, "Rotated the leaked key"],
    [f.verified !== null, f.verified ? `Re-ran attack: ${f.verified} leaks` : "Re-ran attack: 0 leaks"],
  ];
  return (
    <AnimatePresence>
      {f.open && (
        <motion.div className="diff" initial={{ y: 1000 }} animate={{ y: 0 }} exit={{ y: 1000 }} transition={{ type: "spring", stiffness: 200, damping: 26 }}>
          <h3 className="xmas">✨ Make Everyone Nice · sleigh-elf config</h3>
          <div className="dl a">{f.before || "REINDEER_GPS_KEY=…"}</div>
          {f.after && (
            <motion.div className="dl b" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
              {f.after}
            </motion.div>
          )}
          <div className="chk">
            {steps.map(([done, label]) => (
              <motion.div key={label} className={done ? "done" : ""} animate={done ? { scale: [1.12, 1] } : {}} transition={{ type: "spring" }}>
                {label}
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
