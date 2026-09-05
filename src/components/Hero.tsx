import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from "react";
import { Arrow, Hand } from "./Icons";
import { Universe, type UniverseMode } from "./Universe";

type HeroProps = { paused: boolean; onPauseChange: (paused: boolean) => void };

export function Hero({ paused, onPauseChange }: HeroProps) {
  const [mode, setMode] = useState<UniverseMode>("singularity");
  const [speed, setSpeed] = useState(1);
  const [pulse, setPulse] = useState(0);
  const [greeting, setGreeting] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [burstPosition, setBurstPosition] = useState({ x: 0, y: 0 });
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => {
      preference.removeEventListener("change", update);
      clearTimeout(timer.current);
    };
  }, []);
  const highFive = (event: MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setBurstPosition({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
    setPulse((value) => value + 1);
    setGreeting(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setGreeting(false), 3000);
  };
  return (
    <section id="home" className="hero" aria-labelledby="hero-title">
      <div className="hero-topline micro">
        <span>
          <span className="status-light" /> A PERSONAL CORNER OF SPACETIME
        </span>
        <span className="edition">EST. ON EARTH &nbsp; / &nbsp; VOL. 04</span>
      </div>
      <div className="hero-content">
        <div className="hero-copy">
          <p className="eyebrow">HELLO, UNIVERSE. I’M RYONE.</p>
          <h1 id="hero-title" aria-label="A little out of this world.">
            <span className="title-line" aria-hidden="true">
              {Array.from("A little out").map((letter, i) => (
                <span
                  className="title-letter"
                  key={i}
                  style={{ "--letter": i } as CSSProperties}
                >
                  {letter === " " ? "\u00a0" : letter}
                </span>
              ))}
            </span>
            <span className="title-line" aria-hidden="true">
              {Array.from("of this ").map((letter, i) => (
                <span
                  className="title-letter"
                  key={i}
                  style={{ "--letter": i + 7 } as CSSProperties}
                >
                  {letter === " " ? "\u00a0" : letter}
                </span>
              ))}
              <em>
                {Array.from("world.").map((letter, i) => (
                  <span
                    className="title-letter"
                    key={i}
                    style={{ "--letter": i + 13 } as CSSProperties}
                  >
                    {letter}
                  </span>
                ))}
              </em>
            </span>
          </h1>
          <p className="hero-description">
            <span>Digital digitaler.</span>
            <br />
            Just exploring the space between
            <br className="desktop-break" /> code, curiosity, and a good time.
          </p>
          <div className="hero-actions">
            <button
              type="button"
              className={`hi-five ${greeting ? "is-greeting" : ""}`}
              onClick={highFive}
            >
              <Hand />
              <span>{greeting ? "Right back at you!" : "Hi Five!"}</span>
              <span className="button-plus">+</span>
            </button>
            <a href="#about" className="text-link">
              Meet the human <Arrow direction="down" />
            </a>
          </div>
          <span className="sr-only" role="status">
            {greeting
              ? "High five received. A little good energy, across the universe!"
              : ""}
          </span>
        </div>
        <div className="universe-panel">
          <Universe
            mode={mode}
            speed={speed}
            paused={paused || reducedMotion}
            pulse={pulse}
          />
          <div className="universe-label micro">
            <span className="crosshair">+</span>
            <span>
              {mode === "singularity"
                ? "THE EVENT HORIZON"
                : "BEYOND THREE DIMENSIONS"}
              <small>
                {mode === "singularity"
                  ? "A STUDY IN SPACE & TIME"
                  : "4D ROTATION → 3D PROJECTION"}
              </small>
            </span>
          </div>
          <div className="axis-label micro" aria-hidden="true">
            X · Y · Z <span>· W</span>
          </div>
          <span className="universe-coordinate micro" aria-hidden="true">
            {mode === "singularity" ? "r → 0  /  t → ∞" : "(x, y, z, w) ∈ ℝ⁴"}
          </span>
        </div>
      </div>
      <div className="observation-bar">
        <div className="scene-selector" role="group" aria-label="Universe view">
          <button
            type="button"
            aria-pressed={mode === "singularity"}
            onClick={() => setMode("singularity")}
          >
            <span>01</span> Singularity
          </button>
          <button
            type="button"
            aria-pressed={mode === "tesseract"}
            onClick={() => setMode("tesseract")}
          >
            <span>02</span> Tesseract <span className="four-d">4D</span>
          </button>
        </div>
        <div className="time-controls">
          <label htmlFor="time-speed">
            TIME <output htmlFor="time-speed">{speed.toFixed(1)}×</output>
          </label>
          <input
            id="time-speed"
            type="range"
            min="0.2"
            max="2"
            step="0.1"
            value={speed}
            onChange={(event) => setSpeed(Number(event.target.value))}
            aria-label="Animation speed"
            disabled={reducedMotion}
          />
          <button
            type="button"
            className="pause-button"
            aria-label={paused ? "Resume animation" : "Pause animation"}
            onClick={() => onPauseChange(!paused)}
            disabled={reducedMotion}
            title={
              reducedMotion
                ? "Animation disabled by your reduced motion preference"
                : undefined
            }
          >
            {paused || reducedMotion ? (
              <svg
                viewBox="0 0 16 16"
                width="14"
                height="14"
                aria-hidden="true"
              >
                <path d="m5 3 8 5-8 5Z" fill="currentColor" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 16 16"
                width="14"
                height="14"
                aria-hidden="true"
              >
                <path
                  d="M5 3v10M11 3v10"
                  stroke="currentColor"
                  strokeWidth="2"
                />
              </svg>
            )}
          </button>
        </div>
        <a href="#about" className="scroll-cue micro">
          SCROLL TO EXPLORE <Arrow direction="down" />
        </a>
      </div>
      {greeting && !reducedMotion && !paused && (
        <div
          key={pulse}
          className="high-five-burst"
          style={{ left: burstPosition.x, top: burstPosition.y }}
          aria-hidden="true"
        >
          <span className="high-five-ring" />
          {Array.from({ length: 36 }, (_, i) => {
            const angle = i * 2.39996;
            const distance = 90 + (i % 7) * 40;
            return (
              <span
                className="burst-star"
                key={i}
                style={
                  {
                    "--burst-x": `${Math.cos(angle) * distance}px`,
                    "--burst-y": `${Math.sin(angle) * distance}px`,
                    "--burst-rotation": `${i * 43}deg`,
                    "--burst-size": `${7 + (i % 4) * 5}px`,
                    "--burst-delay": `${(i % 5) * 18}ms`,
                  } as CSSProperties
                }
              >
                {i % 3 === 0 ? "✧" : "✦"}
              </span>
            );
          })}
        </div>
      )}
    </section>
  );
}
