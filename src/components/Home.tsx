import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from "react";
import "../ui/styles.css";
import {
  AttackBarrierOverlay,
  BreachBanner,
  GhostWhisper,
  HackEmblem,
  Project2501Overlay,
  SynapseLog,
  ThermopticPresence,
  type BarrierIncident,
  type BreachNotice,
  type LogEntry,
} from "./CyberHudExtras";
import { DiveCanvas } from "./DiveCanvas";
import { DiveLayers, type MemoryShard } from "./DiveLayers";
import { Arrow, GhostMark } from "./Icons";
import {
  LAYER_METERS,
  useDiveNavigation,
} from "../graphics/use-dive-navigation";

const NAV_STOPS = [
  { index: 0, code: "00", label: "Surface", meters: "000m" },
  { index: 1, code: "01", label: "Net Trace", meters: "120m" },
  { index: 2, code: "02", label: "Memory", meters: "260m" },
  { index: 3, code: "03", label: "Ghost Core", meters: "400m" },
] as const;

const LAYER_BREACH_META: Record<
  number,
  { code: string; title: string; subtitle: string; critical?: boolean }
> = {
  1: {
    code: "BARRIER 01 // BYPASSED",
    title: "ENTERING NET TRACE",
    subtitle: "DEPTH 120m · OUTER COORDINATES DECRYPTED",
  },
  2: {
    code: "BARRIER 02 // BYPASSED",
    title: "MEMORY SECTORS OPEN",
    subtitle: "DEPTH 260m · PERSONAL FRAGMENTS EXPOSED",
  },
  3: {
    code: "WARNING // GHOST LINE DETECTED",
    title: "CORE TRUTH DECRYPTED",
    subtitle: "DEPTH 400m · CLEARANCE LEVEL-09 GRANTED",
    critical: true,
  },
};

const BURST_GLYPHS = ["+", "✕", "◈", "//", "✦", "△"];

function nowStamp(): string {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
}

export default function Home() {
  const [paused, setPaused] = useState(false);
  const [pulse, setPulse] = useState(0);
  const [camoTrigger, setCamoTrigger] = useState(0);
  const [greeting, setGreeting] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [highlightColor, setHighlightColor] = useState<number | undefined>(
    undefined,
  );
  const [burstPosition, setBurstPosition] = useState({ x: 0, y: 0 });
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: 1,
      time: "00:00:00",
      code: "0x09",
      message: "SYNAPSE_LINK: ESTABLISHED",
      tone: "cyan",
    },
    {
      id: 2,
      time: "00:00:01",
      code: "SEC9",
      message: "ATTACK_BARRIER: ARMED",
      tone: "acid",
    },
  ]);
  const [breachNotice, setBreachNotice] = useState<BreachNotice | null>(null);
  const [barrierIncident, setBarrierIncident] =
    useState<BarrierIncident | null>(null);
  const [redAlert, setRedAlert] = useState(false);
  const [project2501, setProject2501] = useState(false);

  const logIdRef = useRef(3);
  const prevLayerRef = useRef(0);
  const lastBarrierAtRef = useRef(0);
  const clickTimesRef = useRef<number[]>([]);
  const keyBufferRef = useRef("");
  const greetingTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const breachTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const barrierTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const p2501Timer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const cursorRef = useRef<HTMLDivElement>(null);

  const pushLog = useCallback(
    (code: string, message: string, tone: LogEntry["tone"] = "cyan") => {
      const entry: LogEntry = {
        id: logIdRef.current++,
        time: nowStamp(),
        code,
        message,
        tone,
      };
      setLogs((prev) => [...prev.slice(-5), entry]);
    },
    [],
  );

  const triggerAttackBarrier = useCallback(
    (reason: string, detail: string) => {
      const now = performance.now();
      if (now - lastBarrierAtRef.current < 2600) return;
      lastBarrierAtRef.current = now;

      setPulse((v) => v + 1);
      setRedAlert(true);
      setBarrierIncident({ id: now, reason, detail });
      pushLog("WARN", `ATTACK_BARRIER // ${reason}`, "crimson");

      clearTimeout(barrierTimer.current);
      barrierTimer.current = setTimeout(() => {
        setBarrierIncident(null);
        pushLog("ALRT", "CYBERSPACE // RED_ALERT_PERSISTING", "crimson");
      }, 2200);
    },
    [pushLog],
  );

  const dismissBarrier = useCallback(() => {
    // Prevent rapid-click momentum from dismissing the Attack Barrier immediately
    if (performance.now() - lastBarrierAtRef.current < 900) return;
    clearTimeout(barrierTimer.current);
    setBarrierIncident(null);
    pushLog("ALRT", "MODAL_CLEARED // RED_ALERT_ACTIVE", "crimson");
  }, [pushLog]);

  const clearRedAlert = useCallback(() => {
    setRedAlert(false);
    pushLog("SAFE", "ALERT_RESET // CYBERSPACE NORMALIZED", "acid");
  }, [pushLog]);

  const triggerProject2501 = useCallback(() => {
    setRedAlert(false);
    setBarrierIncident(null);
    setPulse((v) => v + 1);
    setProject2501(true);
    pushLog("2501", "PROJECT_2501 // DEPTH ∞ — THE NET IS VAST", "acid");

    clearTimeout(p2501Timer.current);
    p2501Timer.current = setTimeout(() => {
      setProject2501(false);
    }, 5600);
  }, [pushLog]);

  const dismissProject2501 = useCallback(() => {
    clearTimeout(p2501Timer.current);
    setProject2501(false);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => {
      mq.removeEventListener("change", update);
      clearTimeout(greetingTimer.current);
      clearTimeout(breachTimer.current);
      clearTimeout(barrierTimer.current);
      clearTimeout(p2501Timer.current);
    };
  }, []);

  // Secret keyboard sequence: typing "2501" activates Project 2501 (DEPTH ∞)
  useEffect(() => {
    function onSecretKey(event: KeyboardEvent) {
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (event.key.length !== 1) return;
      keyBufferRef.current = (keyBufferRef.current + event.key).slice(-8);
      if (keyBufferRef.current.endsWith("2501")) {
        keyBufferRef.current = "";
        triggerProject2501();
      }
    }
    window.addEventListener("keydown", onSecretKey);
    return () => window.removeEventListener("keydown", onSecretKey);
  }, [triggerProject2501]);

  // DevTools console Easter egg & hidden cyberbrain commands
  useEffect(() => {
    const win = window as unknown as Record<string, unknown>;
    console.log(
      "%c SEC-09 // RYONE.DEV CYBERBRAIN TERMINAL ",
      "background:#04060b;color:#00f0ff;border:1px solid #00f0ff;padding:6px 10px;font-weight:bold;font-family:monospace;",
    );
    console.log(
      "%c攻性防壁をくぐり抜けてここまで来たな、ダイバー。\n%cようこそ ryone.dev の電脳ソースへ。隠しコマンドが利用可能です:\n\n" +
        "  %cwindow.ghost()%c     — PROJECT 2501 (DEPTH ∞) を起動\n" +
        "  %cwindow.camo()%c      — 光学迷彩の気配をランダム位置に召喚\n" +
        "  %cwindow.barrier()%c   — 攻性防壁 (420V) を手動発動\n" +
        "  %cwindow.yakiniku()%c  — 副業・焼き肉交渉プロトコル\n",
      "color:#ff2a4b;font-weight:bold;font-family:monospace;",
      "color:#93a0b5;font-family:monospace;",
      "color:#d4ff00;font-family:monospace;",
      "color:#93a0b5;font-family:monospace;",
      "color:#00f0ff;font-family:monospace;",
      "color:#93a0b5;font-family:monospace;",
      "color:#ff2a4b;font-family:monospace;",
      "color:#93a0b5;font-family:monospace;",
      "color:#ffe680;font-family:monospace;",
      "color:#93a0b5;font-family:monospace;",
    );

    win.ghost = () => {
      triggerProject2501();
      return "PROJECT 2501 // 「ネットは広大だわ…」";
    };
    win.camo = () => {
      setCamoTrigger((v) => v + 1);
      return "THERMOPTIC // 光学迷彩シルエットを召喚しました";
    };
    win.barrier = () => {
      triggerAttackBarrier(
        "CONSOLE_BARRIER_INJECTION",
        "DevTools コンソールからの直接侵入を検知。攻性防壁を起動します。",
      );
      return "SEC-09 // ATTACK BARRIER TRIGGERED (420V)";
    };
    win.yakiniku = () => {
      pushLog("FUEL", "YAKINIKU_PROTOCOL // OFFER ACCEPTED", "acid");
      console.log(
        "%c[PRIORITY-00] YAKINIKU OFFER DETECTED\n%c交渉成立。まずはタン塩とカルビからお願いします。\n連絡先: https://x.com/ryone9re",
        "color:#ffe680;font-weight:bold;font-family:monospace;",
        "color:#f1f5fb;font-family:monospace;",
      );
      return "🥩 焼き肉プロトコル起動済み";
    };

    return () => {
      delete win.ghost;
      delete win.camo;
      delete win.barrier;
      delete win.yakiniku;
    };
  }, [pushLog, triggerAttackBarrier, triggerProject2501]);

  // Suspicious-behavior detectors -> Attack Barrier (攻性防壁)
  useEffect(() => {
    function onContextMenu() {
      // Non-blocking: let the user inspect normally, while triggering the cyber countermeasure!
      triggerAttackBarrier(
        "OPTICAL_INSPECTION_DETECTED",
        "右クリックによる表層スキャンを検知。攻性防壁が反応しました。",
      );
    }

    function onSuspiciousKey(event: KeyboardEvent) {
      const devTools =
        event.key === "F12" ||
        ((event.metaKey || event.ctrlKey) &&
          event.shiftKey &&
          event.key.toLowerCase() === "i") ||
        ((event.metaKey || event.ctrlKey) &&
          event.altKey &&
          event.key.toLowerCase() === "i") ||
        ((event.metaKey || event.ctrlKey) &&
          event.key.toLowerCase() === "u");

      if (devTools) {
        triggerAttackBarrier(
          "CYBERBRAIN_SOURCE_PROBE",
          "電脳ソースへの不正参照を検知。強制フィードバックを実行します。",
        );
      }
    }

    function onPointerDown(event: PointerEvent) {
      if ((event.target as HTMLElement | null)?.closest(".attack-barrier")) {
        return;
      }
      const now = performance.now();
      clickTimesRef.current = clickTimesRef.current.filter(
        (t) => now - t < 1100,
      );
      clickTimesRef.current.push(now);
      if (clickTimesRef.current.length >= 6) {
        clickTimesRef.current = [];
        triggerAttackBarrier(
          "SYNAPSE_FLOOD_ANOMALY",
          "異常な高速連打（強行ダイブ）を検知。神経パルスを遮断します。",
        );
      }
    }

    window.addEventListener("contextmenu", onContextMenu);
    window.addEventListener("keydown", onSuspiciousKey);
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    return () => {
      window.removeEventListener("contextmenu", onContextMenu);
      window.removeEventListener("keydown", onSuspiciousKey);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [triggerAttackBarrier]);

  // Lightweight tactical reticle cursor
  useEffect(() => {
    if (reducedMotion || paused) return;
    const fine = window.matchMedia("(pointer: fine)");
    if (!fine.matches) return;
    const el = cursorRef.current;
    if (!el) return;

    let frame = 0;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;

    function paint() {
      frame = 0;
      cx += (tx - cx) * 0.24;
      cy += (ty - cy) * 0.24;
      el!.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.25) {
        frame = requestAnimationFrame(paint);
      }
    }

    function onMove(event: PointerEvent) {
      if (event.pointerType === "touch") return;
      tx = event.clientX;
      ty = event.clientY;
      if (!el!.classList.contains("is-visible")) {
        cx = tx;
        cy = ty;
      }
      el!.classList.add("is-visible");
      el!.classList.toggle(
        "is-hovering",
        !!(event.target as Element).closest(
          "a, button:not(.stealth-dive-trigger)",
        ),
      );
      if (!frame) frame = requestAnimationFrame(paint);
    }

    function onLeave() {
      el!.classList.remove("is-visible");
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      if (frame) cancelAnimationFrame(frame);
      el.classList.remove("is-visible");
    };
  }, [paused, reducedMotion]);

  const handleOverDive = useCallback(() => {
    triggerAttackBarrier(
      "ABYSSAL_FIREWALL_BREACH",
      "400m 最深部より先への強行侵入を検知。攻性防壁が起動しました。",
    );
  }, [triggerAttackBarrier]);

  const nav = useDiveNavigation(reducedMotion, handleOverDive);

  // Trigger Barrier Breach flash & Synapse telemetry on depth transitions
  useEffect(() => {
    const prev = prevLayerRef.current;
    const next = nav.activeLayer;
    if (prev === next) return;
    prevLayerRef.current = next;

    const meters = String(LAYER_METERS[next]).padStart(3, "0");
    if (next > prev) {
      const meta = LAYER_BREACH_META[next];
      pushLog(
        `D${meters}`,
        next === 3 ? "GHOST_LINE_DETECTED // CORE" : `BARRIER_0${next}: BYPASSED`,
        next === 3 ? "crimson" : "cyan",
      );
      if (meta && !reducedMotion) {
        setBreachNotice({ id: Date.now(), ...meta });
        clearTimeout(breachTimer.current);
        breachTimer.current = setTimeout(() => setBreachNotice(null), 1150);
      }
    } else {
      pushLog(`D${meters}`, `SURFACING // DEPTH ${meters}m`, "acid");
    }
  }, [nav.activeLayer, pushLog, reducedMotion]);

  const handleHighFive = (event: MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setBurstPosition({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
    setPulse((v) => v + 1);
    setGreeting(true);
    pushLog("SYNC", "HI_FIVE // GHOST_RESONANCE 100%", "acid");
    clearTimeout(greetingTimer.current);
    greetingTimer.current = setTimeout(() => setGreeting(false), 2800);
  };

  const handleSelectShard = (shard: MemoryShard | null) => {
    if (!shard) {
      setHighlightColor(undefined);
      return;
    }
    setHighlightColor(shard.hexColor);
    setPulse((v) => v + 1);
    pushLog(shard.code, `MEMORY_SYNC: ${shard.name.toUpperCase()}`, "cyan");
  };

  const handleCamoSpotted = useCallback(() => {
    setPulse((v) => v + 1);
    pushLog("CAMO", "THERMOPTIC_SILHOUETTE // そこに誰かいる…", "crimson");
  }, [pushLog]);

  const triggerHiddenCamo = useCallback(() => {
    setCamoTrigger((v) => v + 1);
  }, []);

  const depthProgress = nav.depth / (LAYER_METERS.length - 1);
  const diveWarp = Math.min(1, Math.abs(nav.velocity) / 2.2);
  const whisperText =
    nav.activeLayer === 3
      ? "「そう囁くのよ、私のゴーストが。」 // MY GHOST WHISPERS."
      : nav.activeLayer === 2
        ? "THE NET IS VAST AND INFINITE."
        : null;

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <div
        className={`dive-cockpit ${nav.diving ? "is-diving" : ""} ${barrierIncident ? "is-barrier-alert" : ""} ${!paused && !reducedMotion ? "has-noise" : ""} ${paused || reducedMotion ? "motion-stopped" : ""}`}
        style={
          {
            "--depth-progress": depthProgress,
            "--dive-warp": diveWarp,
          } as CSSProperties
        }
      >
        {/* Full-screen 3D Information Sea + Concentric Cyberspace */}
        <DiveCanvas
          depth={nav.depth}
          velocity={nav.velocity}
          noise={!paused && !reducedMotion}
          paused={paused || reducedMotion}
          pulse={pulse}
          highlightColor={
            project2501
              ? 0xffe07a
              : nav.activeLayer === 2
                ? highlightColor
                : undefined
          }
          barrierAlert={!project2501 && (redAlert || !!barrierIncident)}
          barrierShock={!!barrierIncident}
        />

        {/* Rotating Circular Cyber-Hack Emblem (visible at Ghost Core) */}
        <HackEmblem
          active={nav.activeLayer === 3}
          paused={paused || reducedMotion}
        />

        {/* One-shot Thermoptic Camouflage (光学迷彩) Easter egg + hidden DIVE trigger */}
        <ThermopticPresence
          paused={paused || reducedMotion}
          manualTrigger={camoTrigger}
          onSpotted={handleCamoSpotted}
        />

        {/* Subtle analog scanline + warp vignette overlay */}
        <div className="cockpit-overlay" aria-hidden="true" />

        {/* Tactical Reticle Cursor */}
        <div className="cyber-cursor" ref={cursorRef} aria-hidden="true">
          <span className="cursor-ring" />
          <span className="cursor-dot" />
        </div>

        {/* ===============================================================
            TOP HUD BAR
            =============================================================== */}
        <header className="hud-top">
          <button
            type="button"
            className="wordmark"
            onClick={() => nav.diveTo(0)}
            aria-label="ryone.dev surface"
          >
            <GhostMark className="wordmark-icon" />
            <span className="wordmark-text">
              ryone<span className="wordmark-suffix">.dev</span>
            </span>
          </button>

          <nav className="hud-nav" aria-label="Depth navigation">
            {NAV_STOPS.map((stop) => (
              <button
                key={stop.code}
                type="button"
                className={
                  nav.activeLayer === stop.index ? "is-active" : undefined
                }
                aria-current={
                  nav.activeLayer === stop.index ? "step" : undefined
                }
                onClick={() => nav.diveTo(stop.index)}
              >
                <span className="nav-index micro">{stop.code}</span>
                <span>{stop.label}</span>
              </button>
            ))}
          </nav>

          <div className="hud-top-right">
            <button
              type="button"
              className={`barrier-arm-btn micro ${redAlert ? "is-alert-on" : ""}`}
              onClick={() =>
                redAlert
                  ? clearRedAlert()
                  : triggerAttackBarrier(
                      "MANUAL_BARRIER_TEST",
                      "攻性防壁を手動起動しました。侵入者の電脳へカウンターパルス送信中…",
                    )
              }
              title={
                redAlert
                  ? "警戒状態（赤背景）を解除して通常モードに戻す"
                  : "攻性防壁（Attack Barrier）をテスト発動"
              }
            >
              <span className="barrier-dot" />
              <span>{redAlert ? "ALERT: ACTIVE [RESET]" : "BARRIER: ARMED"}</span>
            </button>

            <div
              className={`depth-readout micro ${project2501 ? "is-infinite" : ""}`}
              aria-live="off"
            >
              <span className="status-dot" />
              <span>DEPTH</span>
              <strong>
                {project2501 ? "∞" : `${String(nav.meters).padStart(3, "0")}m`}
              </strong>
            </div>

            <a
              className="header-blog"
              href="https://blog.ryone.dev"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>Blog</span>
              <Arrow />
            </a>
          </div>
        </header>

        {/* Left-Side Real-Time Synapse Telemetry Log */}
        <SynapseLog logs={logs} />

        {/* Barrier Breach Transition Flash */}
        <BreachBanner notice={breachNotice} />

        {/* ===============================================================
            3D Z-AXIS SPATIAL LAYERS
            =============================================================== */}
        <main className="spatial-viewport">
          <DiveLayers
            depth={nav.depth}
            velocity={nav.velocity}
            activeLayer={nav.activeLayer}
            reducedMotion={reducedMotion}
            paused={paused}
            greeting={greeting}
            onDiveTo={nav.diveTo}
            onHighFive={handleHighFive}
            onSelectShard={handleSelectShard}
          />
          <GhostWhisper text={whisperText} />
        </main>

        {/* ===============================================================
            RIGHT-SIDE DEPTH ALTIMETER RAIL
            =============================================================== */}
        <aside className="depth-rail" aria-label="Depth gauge">
          <div className="rail-track" aria-hidden="true">
            <div className="rail-fill" />
            <div className="rail-needle" />
          </div>
          <div className="rail-stops">
            {NAV_STOPS.map((stop) => (
              <button
                key={stop.code}
                type="button"
                className={`rail-stop micro ${nav.activeLayer === stop.index ? "is-active" : ""}`}
                onClick={() => nav.diveTo(stop.index)}
                aria-label={`Dive to ${stop.label} (${stop.meters})`}
              >
                <span className="rail-dot" />
                <span className="rail-label">{stop.meters}</span>
              </button>
            ))}
          </div>
        </aside>

        {/* ===============================================================
            BOTTOM TACTICAL BAR
            =============================================================== */}
        <footer className="hud-bottom">
          <div className="hud-net-label micro" aria-hidden="true">
            <span className="hud-net-dot" />
            <span>NET // INFO SEA</span>
          </div>

          <div className="hud-status micro">
            {barrierIncident ? (
              <span>⚠ ATTACK BARRIER ACTIVE // 攻性防壁発動</span>
            ) : nav.diving ? (
              <span>
                {nav.velocity > 0
                  ? "DIVING DEEPER // 情報の海へ"
                  : "SURFACING // 浮上中"}
              </span>
            ) : (
              <span>
                SCROLL / ↑↓ TO{" "}
                <button
                  type="button"
                  className="stealth-dive-trigger"
                  onClick={triggerHiddenCamo}
                >
                  DIVE
                </button>
              </span>
            )}
          </div>

          <div className="hud-controls">
            <button
              type="button"
              className="pause-button"
              aria-label={paused ? "Resume animation" : "Pause animation"}
              onClick={() => setPaused((v) => !v)}
              disabled={reducedMotion}
            >
              {paused || reducedMotion ? (
                <svg
                  viewBox="0 0 16 16"
                  width="13"
                  height="13"
                  aria-hidden="true"
                >
                  <path d="m5 3 8 5-8 5Z" fill="currentColor" />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 16 16"
                  width="13"
                  height="13"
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
        </footer>

        {/* Live screen-reader status for Hi Five */}
        <span className="sr-only" role="status">
          {greeting ? "High five received. Ghost synced across the net!" : ""}
        </span>

        {/* Attack Barrier (攻性防壁) Countermeasure Overlay */}
        <AttackBarrierOverlay
          incident={barrierIncident}
          onDismiss={dismissBarrier}
        />

        {/* Secret Project 2501 (DEPTH ∞) Overlay */}
        <Project2501Overlay
          active={project2501}
          onDismiss={dismissProject2501}
        />

        {/* Hi-Five / Ghost Sync Burst */}
        {greeting && !reducedMotion && !paused && (
          <div
            key={pulse}
            className="sync-burst"
            style={{ left: burstPosition.x, top: burstPosition.y }}
            aria-hidden="true"
          >
            <span className="sync-ring sync-ring-cyan" />
            <span className="sync-ring sync-ring-crimson" />
            {Array.from({ length: 28 }, (_, i) => {
              const angle = i * 2.39996;
              const distance = 86 + (i % 6) * 38;
              return (
                <span
                  className={`burst-glyph ${i % 3 === 0 ? "is-crimson" : i % 3 === 1 ? "is-cyan" : "is-acid"}`}
                  key={i}
                  style={
                    {
                      "--burst-x": `${Math.cos(angle) * distance}px`,
                      "--burst-y": `${Math.sin(angle) * distance}px`,
                      "--burst-rotation": `${i * 37}deg`,
                      "--burst-size": `${9 + (i % 4) * 3}px`,
                      "--burst-delay": `${(i % 5) * 16}ms`,
                    } as CSSProperties
                  }
                >
                  {BURST_GLYPHS[i % BURST_GLYPHS.length]}
                </span>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
