import { AnimatePresence, motion } from "framer-motion";
import { ELVES, type State } from "../useEvents";
import { CountUp } from "./bits";

export function VaultFeed({ s }: { s: State }) {
  const onVault = ELVES.filter((e) => s.elves[e.id].mode === "nice").length;
  return (
    <div className="panel vault">
      <div className="ph">
        🔒 Santa's vault · North Pole <span className="mono">1Password</span>
      </div>
      <div className="vc">
        <div>
          <b><CountUp value={s.reads} /></b>
          <span>Secret reads</span>
        </div>
        <div>
          <b style={{ color: s.plaintext ? "var(--gold)" : "var(--pine)" }}>{s.plaintext}</b>
          <span>Plaintext keys in fleet</span>
        </div>
        <div>
          <b>{onVault}</b>
          <span>Elves on vault</span>
        </div>
      </div>
      <div className="rows">
        <AnimatePresence initial={false}>
          {s.rows.map((r) => {
            const m = ELVES.find((e) => e.id === r.elf)!;
            return (
              <motion.div
                key={r.n}
                layout
                className={`row ${r.created ? "new" : ""}`}
                initial={{ opacity: 0, y: -14, backgroundColor: r.created ? "rgba(47,211,140,.5)" : "rgba(26,140,255,.5)" }}
                animate={{ opacity: 1, y: 0, backgroundColor: "rgba(255,255,255,.03)" }}
                exit={{ opacity: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 24 }}
              >
                {r.created ? (
                  <>
                    {r.time} <b>+ created item</b> in North Pole
                  </>
                ) : (
                  <>
                    {r.time} {m.icon} <b>{m.name}</b> resolved ••••••🔒
                  </>
                )}
                <span className="r">{r.ref}</span>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
