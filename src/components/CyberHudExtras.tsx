import { useEffect, useRef, useState, type CSSProperties } from "react";

export type LogEntry = {
  id: number;
  time: string;
  code: string;
  message: string;
  tone: "cyan" | "acid" | "crimson";
};

export type BreachNotice = {
  id: number;
  code: string;
  title: string;
  subtitle: string;
  critical?: boolean;
};

export type BarrierIncident = {
  id: number;
  reason: string;
  detail: string;
};

/** Left-side real-time Synapse Telemetry stream (pairs with right Depth Altimeter). */
export function SynapseLog({ logs }: { logs: LogEntry[] }) {
  return (
    <aside className="synapse-log" aria-hidden="true">
      <div className="synapse-log-head micro">
        <span className="status-dot" />
        <span>SYNAPSE // LOG</span>
      </div>
      <ul>
        {logs.map((entry) => (
          <li key={entry.id} className={`log-item log-${entry.tone} micro`}>
            <span className="log-time">{entry.time}</span>
            <span className="log-code">[{entry.code}]</span>
            <span className="log-msg">{entry.message}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}

/** Brief Barrier Breach flash when crossing into a deeper layer. */
export function BreachBanner({ notice }: { notice: BreachNotice | null }) {
  if (!notice) return null;
  return (
    <div
      key={notice.id}
      className={`breach-banner ${notice.critical ? "is-critical" : ""}`}
      aria-hidden="true"
    >
      <div className="breach-inner micro">
        <span className="breach-code">{notice.code}</span>
        <strong className="breach-title">{notice.title}</strong>
        <span className="breach-sub">{notice.subtitle}</span>
      </div>
    </div>
  );
}

/** Rotating circular cyber-hack emblem inspired by Ghost in the Shell iconography. */
export function HackEmblem({
  active,
  paused,
}: {
  active: boolean;
  paused: boolean;
}) {
  return (
    <div
      className={`hack-emblem ${active ? "is-visible" : ""} ${paused ? "is-paused" : ""}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 360 360" fill="none">
        <defs>
          <path
            id="hackRingPath"
            d="M 180,180 m -146,0 a 146,146 0 1,1 292,0 a 146,146 0 1,1 -292,0"
          />
        </defs>
        <circle
          cx="180"
          cy="180"
          r="164"
          stroke="currentColor"
          strokeOpacity="0.16"
          strokeDasharray="6 10"
        />
        <circle
          cx="180"
          cy="180"
          r="128"
          stroke="currentColor"
          strokeOpacity="0.12"
        />
        <text className="emblem-text">
          <textPath href="#hackRingPath" startOffset="0%">
            RYONE.DEV // DIGITAL DIGITALER // GO GHOST // THE NET IS VAST AND
            INFINITE // SEC-09 //
          </textPath>
        </text>
      </svg>
    </div>
  );
}

/** Subtle Ghost Whisper floating at deep layers. */
export function GhostWhisper({ text }: { text: string | null }) {
  if (!text) return null;
  return (
    <div className="ghost-whisper micro" aria-hidden="true">
      <span className="whisper-mark">//</span> {text}
    </div>
  );
}

/** Secret Project 2501 (DEPTH ∞) transmission overlay. */
export function Project2501Overlay({
  active,
  onDismiss,
}: {
  active: boolean;
  onDismiss: () => void;
}) {
  if (!active) return null;
  return (
    <div
      className="project2501-overlay"
      role="status"
      onClick={onDismiss}
    >
      <div className="project2501-card">
        <div className="p2501-head micro">
          <span>PROJECT 2501 // GHOST MERGE</span>
          <span>DEPTH ∞</span>
        </div>
        <p className="p2501-quote">「ネットは広大だわ…」</p>
        <p className="p2501-sub micro">THE NET IS VAST AND INFINITE.</p>
        <div className="p2501-foot micro">
          <span>SIGNAL: RYONE.DEV // MERGE COMPLETE</span>
          <span>[CLICK TO CLOSE]</span>
        </div>
      </div>
    </div>
  );
}

const STATIC_PALETTE = [
  "#ff18d0", // magenta
  "#00f5ff", // cyan
  "#ffe838", // yellow
  "#ffffff", // white
  "#ff3385", // hot pink
  "#38ff9c", // emerald
];

type CamoSpot = {
  side: "left" | "right";
  bottom: string;
  flip: boolean;
};

const CAMO_SPOTS: CamoSpot[] = [
  { side: "right", bottom: "58px", flip: false },
  { side: "right", bottom: "26%", flip: false },
  { side: "right", bottom: "48%", flip: false },
  { side: "left", bottom: "58px", flip: true },
  { side: "left", bottom: "28%", flip: true },
  { side: "left", bottom: "48%", flip: true },
];

/**
 * Thermoptic Camouflage (光学迷彩) one-shot Easter egg:
 * Appears once automatically per visit at a random peripheral spot, and can
 * also be manually re-triggered via the hidden "DIVE" trigger in the HUD.
 */
export function ThermopticPresence({
  paused,
  manualTrigger,
  onSpotted,
}: {
  paused: boolean;
  manualTrigger: number;
  onSpotted: () => void;
}) {
  const [visible, setVisible] = useState(false);
  const [dissolving, setDissolving] = useState(false);
  const [phase, setPhase] = useState(0);
  const [runId, setRunId] = useState(0);
  const [spotIndex, setSpotIndex] = useState(0);
  const spot = CAMO_SPOTS[spotIndex];
  const hasAppearedRef = useRef(false);
  const lastManualRef = useRef(manualTrigger);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const noiseCanvasRef = useRef<HTMLCanvasElement>(null);

  const fireAppearance = (randomizeSpot: boolean) => {
    clearTimeout(hideTimerRef.current);
    if (randomizeSpot) {
      setSpotIndex((prev) => {
        const offset = 1 + Math.floor(Math.random() * (CAMO_SPOTS.length - 1));
        return (prev + offset) % CAMO_SPOTS.length;
      });
    }
    setDissolving(false);
    setPhase(0);
    setVisible(true);
    setRunId((v) => v + 1);

    hideTimerRef.current = setTimeout(() => {
      setVisible(false);
    }, 1350);
  };

  // Automatic one-shot appearance per visit
  useEffect(() => {
    if (paused || hasAppearedRef.current) {
      return;
    }

    const waitMs = 3800 + Math.random() * 4200;
    const showTimer = setTimeout(() => {
      if (hasAppearedRef.current) return;
      hasAppearedRef.current = true;
      fireAppearance(true);
    }, waitMs);

    return () => {
      clearTimeout(showTimer);
    };
  }, [paused]);

  // Manual hidden trigger ("DIVE" click)
  useEffect(() => {
    if (manualTrigger === lastManualRef.current) return;
    lastManualRef.current = manualTrigger;
    if (paused) return;
    hasAppearedRef.current = true;
    fireAppearance(true);
  }, [manualTrigger, paused]);

  useEffect(() => {
    return () => clearTimeout(hideTimerRef.current);
  }, []);

  // Brief "ジジッ..." chromatic static noise flicker inside the silhouette
  useEffect(() => {
    if (!visible || paused) return;
    let raf = 0;
    let lastDraw = 0;
    const start = performance.now();
    const total = dissolving ? 420 : 1250;

    function animate(now: number) {
      const t = Math.min(1, (now - start) / total);
      setPhase(t);

      // Draw crisp horizontal chromatic static bricks inside silhouette canvas (~28fps)
      const canvas = noiseCanvasRef.current;
      if (canvas && now - lastDraw > 34) {
        lastDraw = now;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          ctx.clearRect(0, 0, w, h);

          const burst = dissolving
            ? 1 - t
            : t < 0.34
              ? Math.sin((t / 0.34) * Math.PI)
              : t > 0.64
                ? Math.sin(((t - 0.64) / 0.36) * Math.PI)
                : 0.14;

          if (burst > 0.04) {
            const count = Math.floor(90 + burst * 440);
            for (let i = 0; i < count; i++) {
              const bw = 3 + Math.floor(Math.random() * 16);
              const bh = 1 + Math.floor(Math.random() * 3);
              const bx = Math.floor(Math.random() * w);
              const by = Math.floor(Math.random() * h);
              ctx.fillStyle =
                STATIC_PALETTE[
                  Math.floor(Math.random() * STATIC_PALETTE.length)
                ];
              ctx.globalAlpha = (0.45 + Math.random() * 0.55) * burst;
              ctx.fillRect(bx, by, bw, bh);
            }
            ctx.globalAlpha = 1;
          }
        }
      }

      if (t < 1) raf = requestAnimationFrame(animate);
    }

    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [visible, dissolving, paused, runId]);

  const handleSpot = () => {
    if (!visible || dissolving) return;
    clearTimeout(hideTimerRef.current);
    setDissolving(true);
    onSpotted();
    hideTimerRef.current = setTimeout(() => {
      setVisible(false);
      setDissolving(false);
    }, 420);
  };

  const staticActive = dissolving || phase < 0.34 || phase > 0.64;
  const warpScale = staticActive ? 14 : 2;

  return (
    <button
      key={runId}
      type="button"
      className={`camo-presence camo-${spot.side} ${visible ? "is-shimmering" : ""} ${staticActive ? "is-static-burst" : ""} ${dissolving ? "is-spotted" : ""}`}
      style={
        {
          bottom: spot.bottom,
          "--camo-flip": spot.flip ? "-1" : "1",
        } as CSSProperties
      }
      onMouseEnter={handleSpot}
      onClick={handleSpot}
      tabIndex={-1}
      aria-hidden="true"
    >
      {/* Hidden SVG filter for real-time liquid thermoptic refraction */}
      <svg width="0" height="0" className="camo-filter-defs" aria-hidden="true">
        <defs>
          <filter
            id="thermopticArtworkWarp"
            x="-15%"
            y="-15%"
            width="130%"
            height="130%"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.02 0.048"
              numOctaves="3"
              seed="11"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale={warpScale}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <div className="camo-visual">
        <img
          src="/camo-silhouette.png"
          alt=""
          className="camo-img camo-img-echo"
          draggable={false}
        />
        <img
          src="/camo-silhouette.png"
          alt=""
          className="camo-img camo-img-main"
          draggable={false}
        />
        {/* Silhouette-masked iridescent liquid-mirror refraction sweep */}
        <div className="camo-mirror-layer" aria-hidden="true" />
        {/* Silhouette-masked chromatic digital static noise (magenta/cyan/yellow flicker) */}
        <canvas
          ref={noiseCanvasRef}
          width={140}
          height={140}
          className="camo-noise-layer"
          aria-hidden="true"
        />
      </div>
    </button>
  );
}

/** Attack Barrier (攻性防壁) neural-fry countermeasure overlay! */
export function AttackBarrierOverlay({
  incident,
  onDismiss,
}: {
  incident: BarrierIncident | null;
  onDismiss: () => void;
}) {
  const [canDismiss, setCanDismiss] = useState(false);

  useEffect(() => {
    if (!incident) {
      setCanDismiss(false);
      return;
    }
    setCanDismiss(false);
    const timer = setTimeout(() => setCanDismiss(true), 900);
    return () => clearTimeout(timer);
  }, [incident]);

  if (!incident) return null;

  return (
    <div
      key={incident.id}
      className={`attack-barrier ${canDismiss ? "can-dismiss" : "is-locked"}`}
      role="alert"
      onClick={canDismiss ? onDismiss : undefined}
    >
      {/* Crackling SVG Electric Arcs */}
      <svg
        className="barrier-arcs"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          className="arc arc-1"
          d="M0 160 L190 210 L260 130 L470 250 L640 175 L820 310 L1050 220 L1240 295 L1440 190"
        />
        <path
          className="arc arc-2"
          d="M0 710 L210 640 L370 730 L580 590 L790 690 L980 570 L1180 680 L1440 610"
        />
        <path
          className="arc arc-3"
          d="M280 0 L340 190 L260 340 L410 510 L320 690 L390 900"
        />
        <path
          className="arc arc-4"
          d="M1120 0 L1040 180 L1160 350 L1010 530 L1140 720 L1060 900"
        />
        <path
          className="arc arc-5"
          d="M140 440 L390 410 L560 475 L730 420 L920 485 L1180 430 L1380 460"
        />
      </svg>

      <div className="barrier-modal">
        <div className="barrier-stripe" aria-hidden="true" />
        <div className="barrier-head micro">
          <span>⚠ SEC-09 COUNTERMEASURE</span>
          <span>攻性防壁発動</span>
        </div>
        <h2 className="barrier-title">ATTACK BARRIER</h2>
        <p className="barrier-reason micro">{incident.reason}</p>
        <p className="barrier-detail">{incident.detail}</p>
        <div className="barrier-foot micro">
          <span>NEURAL FEEDBACK: 420V // SEVERING LINK...</span>
          <span className="barrier-dismiss">
            {canDismiss ? "[CLICK TO RECOVER]" : "[LOCKED // FRYING...]"}
          </span>
        </div>
        <div className="barrier-stripe" aria-hidden="true" />
      </div>
    </div>
  );
}
