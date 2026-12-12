import confetti from "canvas-confetti";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import type { State } from "../useEvents";

export function Finale({ s }: { s: State }) {
  const on = s.phase === "saved";
  useEffect(() => {
    if (!on) return;
    const colors = ["#F5C76B", "#2FD38C", "#BFE3FF", "#D6283B", "#ffffff"];
    const end = Date.now() + 3500;
    const t = setInterval(() => {
      if (Date.now() > end) return clearInterval(t);
      confetti({ particleCount: 60, spread: 80, origin: { x: Math.random(), y: Math.random() * 0.4 }, colors, scalar: 1.2 });
    }, 280);
    return () => clearInterval(t);
  }, [on]);
  return (
    <AnimatePresence>
      {on && (
        <motion.div className="fin" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }} transition={{ type: "spring", stiffness: 220, damping: 16 }}>
          <img src="/santa.png" alt="" />
          <h2 className="xmas">
            Christmas saved.
            <br />
            Zero secrets exposed.
          </h2>
          <p>
            <span>
              <b>{s.delivered + 1204}</b>letters read
            </span>
            <span>
              <b>6</b>elves on 1Password
            </span>
            <span>
              <b>{s.fix.verified === 0 ? 1 : 0}</b>Grinch attempts blocked
            </span>
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
