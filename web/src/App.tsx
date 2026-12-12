import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { DiffView } from "./components/DiffView";
import { ElfFleet } from "./components/ElfFleet";
import { Finale } from "./components/Finale";
import { GrinchServer } from "./components/GrinchServer";
import { Mailroom } from "./components/Mailroom";
import { NicePanel } from "./components/NicePanel";
import { TopBar } from "./components/TopBar";
import { VaultFeed } from "./components/VaultFeed";
import { WorkshopMap } from "./components/WorkshopMap";
import { api, useEvents, type State } from "./useEvents";

/** 120 flakes, 3 depths, always falling. */
function Snow() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cx = ref.current!.getContext("2d")!;
    const fl = Array.from({ length: 120 }, (_, i) => ({ x: Math.random() * 1920, y: Math.random() * 1080, z: i % 3, w: Math.random() * 6 }));
    let raf = 0;
    const draw = () => {
      cx.clearRect(0, 0, 1920, 1080);
      cx.fillStyle = "#BFE3FF";
      for (const f of fl) {
        f.y += (f.z + 1) * 0.35;
        f.x += Math.sin((f.y + f.w * 40) / 60) * 0.5;
        if (f.y > 1090) { f.y = -10; f.x = Math.random() * 1920; }
        cx.globalAlpha = 0.15 + f.z * 0.2;
        cx.beginPath();
        cx.arc(f.x, f.y, 1.2 + f.z, 0, 7);
        cx.fill();
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas ref={ref} className="snow" width={1920} height={1080} />;
}

/** The pointer is Santa. Clicks leave a puff of snow. */
function SantaCursor() {
  const ref = useRef<HTMLImageElement>(null);
  const [sparks, setSparks] = useState<{ id: number; x: number; y: number }[]>([]);
  useEffect(() => {
    let n = 0;
    const move = (e: MouseEvent) => { if (ref.current) ref.current.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; };
    const down = (e: MouseEvent) => {
      ref.current?.classList.add("down");
      const batch = Array.from({ length: 5 }, () => ({ id: ++n, x: e.clientX + (Math.random() - 0.5) * 50, y: e.clientY + (Math.random() - 0.5) * 30 }));
      setSparks((s) => [...s, ...batch]);
      setTimeout(() => setSparks((s) => s.filter((p) => !batch.includes(p))), 800);
    };
    const up = () => ref.current?.classList.remove("down");
    addEventListener("mousemove", move);
    addEventListener("mousedown", down);
    addEventListener("mouseup", up);
    return () => { removeEventListener("mousemove", move); removeEventListener("mousedown", down); removeEventListener("mouseup", up); };
  }, []);
  return (
    <>
      {sparks.map((p) => (
        <span key={p.id} className="spark" style={{ left: p.x, top: p.y }}>❄</span>
      ))}
      <img ref={ref} className="santa-cursor" src="/santa.png" alt="" style={{ transform: "translate(-200px,-200px)" }} />
    </>
  );
}

/** Tells Santa (the presenter) what to do next. */
function coachText(s: State): [string, string] | null {
  if (!s.connected) return ["Waking the workshop…", ""];
  if (!s.started) return ["Santa, the workshop is snowed in. Start it up!", "S"];
  if (s.phase === "calm" && s.grinchPending) return ["That letter looks odd… click it to hand it to an elf", "G"];
  if (s.phase === "calm" && s.delivered < 2) return ["Letters are coming in! Click a letter to hand it to an elf", ""];
  if (s.phase === "calm") return ["Nice work, Santa. Now see what one bad letter can do", "G"];
  if (s.phase === "split" && s.exposed > 0) return ["A key was stolen! Make everyone nice", "N"];
  if (s.phase === "saved") return ["Christmas saved. Reset to run it again", "R"];
  return null;
}

export default function App() {
  const [s, dispatch] = useEvents();
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const fit = () => setScale(Math.min(innerWidth / 1920, innerHeight / 1080));
    fit();
    addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  }, []);

  const act = useRef({ start: () => {}, grinch: () => {}, nice: () => {}, reset: () => {} });
  act.current = { start: () => api("start"), grinch: () => api("attack"), nice: () => api("make-nice"), reset: () => api("reset") };
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === "s") act.current.start();
      if (k === "g") act.current.grinch();
      if (k === "n") act.current.nice();
      if (k === "r") act.current.reset();
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);

  const coach = coachText(s);
  const danger = s.threat !== "calm";
  return (
    <div className="viewport">
      <div className={`stage t-${s.threat} ${danger ? "danger" : ""}`} style={{ transform: `scale(${scale})` }}>
        <div className="aurora" />
        <div className="aurora2" />
        <div className="lights">{Array.from({ length: 44 }, (_, i) => <i key={i} />)}</div>
        <div className="grid">
          <TopBar s={s} onStart={act.current.start} onGrinch={act.current.grinch} onNice={act.current.nice} onReset={act.current.reset} />
          <ElfFleet s={s} />
          <WorkshopMap s={s} onSleighDone={(id) => dispatch({ type: "_sleighDone", id })} />
          <VaultFeed s={s} />
          <Mailroom s={s} onDeliver={(id) => api("deliver", { id })} onGone={(id) => dispatch({ type: "_gone", id })} />
          <div className="bot">
            <GrinchServer s={s} />
            <NicePanel s={s} />
          </div>
        </div>
        <DiffView s={s} />
        <Finale s={s} />
        <AnimatePresence mode="wait">
          {coach && !s.fix.open && (
            <motion.div key={coach[0]} className="coach" initial={{ opacity: 0, y: -20, x: "-50%" }} animate={{ opacity: 1, y: 0, x: "-50%" }} exit={{ opacity: 0, y: -20, x: "-50%" }} style={s.phase === "saved" ? { top: 640 } : undefined}>
              <img src="/santa.png" alt="" />
              {coach[0]}
              {coach[1] && <kbd>{coach[1]}</kbd>}
            </motion.div>
          )}
        </AnimatePresence>
        <Snow />
        {s.flash > 0 && <motion.div key={s.flash} className="vig" initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0] }} transition={{ duration: 0.5, delay: 1.6 }} />}
        {!s.connected && <div className="offline">server offline · reconnecting</div>}
      </div>
      <SantaCursor />
    </div>
  );
}
