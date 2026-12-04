import { useEffect, useState } from "react";

const GLYPHS = "0123456789ABCDEF/#$%*アイウエオカキクケコ電脳核";

type ScrambleTextProps = {
  text: string;
  active: boolean;
  disabled?: boolean;
  duration?: number;
};

/** Decodes text from cybernetic glyphs when a depth layer becomes active. */
export function ScrambleText({
  text,
  active,
  disabled = false,
  duration = 560,
}: ScrambleTextProps) {
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    if (!active || disabled) {
      setDisplay(text);
      return;
    }

    let frame = 0;
    const start = performance.now();
    const chars = Array.from(text);

    function step(now: number) {
      const progress = Math.min(1, (now - start) / duration);
      const revealed = Math.floor(progress * chars.length);

      let out = "";
      for (let i = 0; i < chars.length; i++) {
        const ch = chars[i];
        if (ch === " " || ch === "\n" || i < revealed) {
          out += ch;
        } else {
          out += GLYPHS[(Math.floor(now / 28) + i * 7) % GLYPHS.length];
        }
      }
      setDisplay(out);

      if (progress < 1) {
        frame = requestAnimationFrame(step);
      } else {
        setDisplay(text);
      }
    }

    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [text, active, disabled, duration]);

  return <>{display}</>;
}
