import { useEffect, useRef, useState } from "react";
import type { UniverseController } from "../graphics/universe-scene";

export type UniverseMode = "singularity" | "tesseract";
export type UniverseSettings = {
  mode: UniverseMode;
  speed: number;
  paused: boolean;
  pulse: number;
};

export function Universe(settings: UniverseSettings) {
  const container = useRef<HTMLDivElement>(null);
  const controller = useRef<UniverseController | null>(null);
  const latest = useRef(settings);
  const [state, setState] = useState<"loading" | "ready" | "static">("loading");
  latest.current = settings;

  useEffect(() => {
    let disposed = false;
    const element = container.current;
    if (!element) return;
    void import("../graphics/universe-scene")
      .then(({ createUniverse }) => {
        if (disposed) return;
        let initializationFailed = false;
        controller.current = createUniverse(element, latest.current, () => {
          initializationFailed = true;
          if (!disposed) setState("static");
        });
        setState(
          controller.current && !initializationFailed ? "ready" : "static",
        );
      })
      .catch(() => {
        if (!disposed) setState("static");
      });
    return () => {
      disposed = true;
      controller.current?.dispose();
      controller.current = null;
    };
  }, []);

  useEffect(() => {
    controller.current?.update(settings);
  }, [settings.mode, settings.speed, settings.paused, settings.pulse]);

  return (
    <div
      className={`universe universe-${state}`}
      data-mode={settings.mode}
      role="img"
      aria-label={
        settings.mode === "singularity"
          ? "A luminous blue accretion disk surrounding a dark black hole, suspended in a star field."
          : "A tesseract: the sixteen vertices and thirty-two edges of a four-dimensional cube, rotating through the fourth dimension and projected into three-dimensional space."
      }
    >
      <div className="universe-fallback" aria-hidden="true">
        {settings.mode === "singularity" ? (
          <img src="/singularity.svg" alt="" width="800" height="700" />
        ) : (
          <svg viewBox="0 0 800 700" fill="none">
            <g stroke="#89bdff" strokeWidth="1.3">
              <path d="m235 200 230-55 125 140-225 70Zm0 0v240l130 140V355m0 225 225-75V285m-355 155 230-65 125 130M465 145v230" />
              <path d="m315 270 115-28 65 70-114 36Zm0 0v120l66 70V348m0 112 114-38V312m-180 78 115-32 65 64M430 242v116M235 200l80 70m150-125-35 97m160 43-95 27M365 355l16-7m-146 92 80-50m50 190 16-120m209 45-95-83m-30-47-35-17" />
            </g>
          </svg>
        )}
      </div>
      <div className="universe-canvas" ref={container} aria-hidden="true" />
      {state === "static" && (
        <span className="static-notice micro">
          STATIC OBSERVATION / WEBGL UNAVAILABLE
        </span>
      )}
    </div>
  );
}
