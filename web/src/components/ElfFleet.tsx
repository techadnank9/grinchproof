import { ELVES, type State } from "../useEvents";
import { ElfCard } from "./ElfCard";

export function ElfFleet({ s }: { s: State }) {
  return (
    <div className="panel fleet">
      <div className="ph">
        🧝 Elf fleet <span className="mono">{s.started ? "6 online" : "offline"}</span>
      </div>
      <div className="cards">
        {ELVES.map((m, i) => (
          <ElfCard key={m.id} meta={m} e={s.elves[m.id]} i={i} />
        ))}
      </div>
    </div>
  );
}
