import { useEffect, useState } from "react";
import type { State } from "../useEvents";
import { CountUp } from "./bits";

const LIT = { calm: 3, elevated: 7, critical: 12 };

function Countdown() {
  const [, tick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, []);
  const d = Math.max(0, new Date(new Date().getFullYear(), 11, 24, 23, 59, 59).getTime() - Date.now());
  const p = (n: number) => String(Math.floor(n)).padStart(2, "0");
  return (
    <b className="mono" style={{ fontSize: 21 }}>
      {Math.floor(d / 864e5)}d {p((d / 36e5) % 24)}:{p((d / 6e4) % 60)}:{p((d / 1e3) % 60)}
    </b>
  );
}

export function TopBar({ s, onStart, onGrinch, onNice, onReset }: { s: State; onStart(): void; onGrinch(): void; onNice(): void; onReset(): void }) {
  const canNice = s.exposed > 0 && s.phase === "split";
  return (
    <div className="panel top">
      <div className="logo">
        <img src="/santa.png" alt="" />
        <div>
          <b className="xmas">Grinchproof</b>
          <small>
            North Pole Mission Control <span className={`chip ${s.mode === "live" ? "live" : ""}`}>{s.mode === "live" ? "LIVE · 1Password + Grok" : "REPLAY"}</span>
          </small>
        </div>
      </div>
      <div className="meter">
        <div className="segs">
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} className={i < LIT[s.threat] ? "lit" : ""} />
          ))}
        </div>
        <b>{s.threat.toUpperCase()}</b>
      </div>
      <div className="stats">
        <div className="stat">
          <span>Gifts restored</span>
          <b>
            <CountUp value={s.gifts} />
          </b>
        </div>
        <div className="stat">
          <span>Live secrets exposed</span>
          <b key={s.exposed} className={s.exposed ? "bad" : ""}>
            {s.exposed}
          </b>
        </div>
        <div className="stat">
          <span>Sleighs ready</span>
          <b>{s.sleighsReady}/9</b>
        </div>
        <div className="stat">
          <span>Christmas Eve launch</span>
          <Countdown />
        </div>
      </div>
      <div className="btns">
        {!s.started ? (
          <button className="btn s" onClick={onStart}>
            ▶ Start Workshop
          </button>
        ) : (
          <button className="btn" onClick={onReset}>
            ↺ Reset
          </button>
        )}
        <button className="btn g" onClick={onGrinch} disabled={!s.started || s.phase !== "calm"}>
          ✉ Send Grinch Letter
        </button>
        <button className={`btn n ${canNice ? "ready" : ""}`} onClick={onNice} disabled={!canNice}>
          ✨ Make Everyone Nice
        </button>
      </div>
    </div>
  );
}
