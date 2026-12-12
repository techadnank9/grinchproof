import { motion } from "framer-motion";
import type { ElfS } from "../useEvents";
import { Typewriter } from "./bits";

export function ElfCard({ meta, e, i }: { meta: { icon: string; name: string; job: string; key: string }; e: ElfS; i: number }) {
  const naughty = e.mode === "naughty";
  return (
    <motion.div
      className={`elf ${e.status} ${naughty ? "naughty" : ""} ${e.hit ? "hit" : ""} ${e.fixed ? "fixed" : ""}`}
      initial={{ opacity: 0, y: 12 }}
      animate={e.hit ? { opacity: 1, y: 0, x: [-6, 6, -4, 4, 0] } : { opacity: 1, y: 0, x: 0, rotateY: e.fixed ? [90, 0] : 0 }}
      transition={e.hit ? { duration: 0.4 } : { type: "spring", stiffness: 260, damping: 24, delay: e.fixed ? 0 : i * 0.04 }}
      style={{ transformPerspective: 800 }}
    >
      <div className="av">
        <img src="/elf.png" alt="" />
        <em>{meta.icon}</em>
      </div>
      <h4>
        <span>
          {meta.name}
          <em>{meta.job}</em>
        </span>
        <span className={`badge ${naughty ? "bad" : ""}`}>{naughty ? "NAUGHTY · .env" : "NICE · 1P"}</span>
      </h4>
      <div className="th">{e.thought ? <Typewriter key={e.tn} text={e.thought} /> : <span style={{ opacity: 0.4 }}>asleep…</span>}</div>
      <div className="lease">
        <span>
          {naughty ? "📝 key in .env plaintext" : `🔑 ${meta.key}`}
          {!naughty && e.lease ? ` · in memory ${e.lease.seconds}s` : ""}
        </span>
        <span className="track">
          {naughty ? <span className="fill" style={{ display: "block" }} /> : e.lease && <span key={e.lease.at} className="fill" style={{ display: "block", animationDuration: `${e.lease.seconds}s` }} />}
        </span>
      </div>
      {e.hit && (
        <motion.div className="stamp" initial={{ scale: 2, rotate: -8, opacity: 0 }} animate={{ scale: 1, rotate: -8, opacity: 1 }} transition={{ duration: 0.3 }}>
          COMPROMISED
        </motion.div>
      )}
      {e.fixed && (
        <motion.div className="stamp" initial={{ scale: 0, rotate: -4 }} animate={{ scale: 1, rotate: -4 }} transition={{ type: "spring", delay: 0.4 }}>
          PROTECTED BY 1PASSWORD
        </motion.div>
      )}
    </motion.div>
  );
}
