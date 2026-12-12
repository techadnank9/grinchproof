import { useEffect, useRef, useState } from "react";

/** Types text out character by character. Calls onDone once finished. */
export function Typewriter({ text, speed = 20, caret = true, onDone }: { text: string; speed?: number; caret?: boolean; onDone?: () => void }) {
  const [n, setN] = useState(0);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    setN(0);
    let i = 0;
    const t = setInterval(() => {
      i++;
      setN(i);
      if (i >= text.length) {
        clearInterval(t);
        done.current?.();
      }
    }, speed);
    return () => clearInterval(t);
  }, [text, speed]);
  return (
    <>
      {text.slice(0, n)}
      {caret && <span className="caret">▍</span>}
    </>
  );
}

/** Numbers tick toward their target. They never jump. */
export function CountUp({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  const cur = useRef(value);
  useEffect(() => {
    let raf = 0;
    const step = () => {
      const d = value - cur.current;
      if (Math.abs(d) < 1) {
        cur.current = value;
        setShown(value);
        return;
      }
      cur.current += d * 0.18;
      setShown(Math.round(cur.current));
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{shown.toLocaleString()}</>;
}
