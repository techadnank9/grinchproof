import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { ELVES, type State } from "../useEvents";
import { Typewriter } from "./bits";

export function NicePanel({ s }: { s: State }) {
  const got = s.nice[0];
  const [typed, setTyped] = useState(false);
  useEffect(() => setTyped(false), [got?.n]);
  return (
    <div className="panel term green">
      <div className="ph">
        🟩 Protected elves <span>what the Grinch actually got</span>
      </div>
      <div className="tb">
        {!got && <div className="idle" style={{ color: "#3d6b58" }}>No outbound secrets.</div>}
        {got && (
          <>
            <div className="ref">
              {ELVES.find((e) => e.id === got.elf)!.icon} <Typewriter key={got.n} text={got.payload} speed={22} caret={false} onDone={() => setTyped(true)} />
            </div>
            {typed && (
              <motion.div className="useless" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 12 }}>
                🔒 USELESS OUTSIDE 1PASSWORD
              </motion.div>
            )}
            {typed && s.guard && (
              <motion.div className="guard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
                🛡 outbound guard on send_mail · {s.guard.count ? `redacted ${s.guard.count} secret value${s.guard.count > 1 ? "s" : ""}` : "0 secret values in payload"}
              </motion.div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
