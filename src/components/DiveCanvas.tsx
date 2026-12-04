import { useEffect, useRef, useState } from "react";
import type {
  DiveController,
  DiveSceneState,
} from "../graphics/dive-scene";

export function DiveCanvas(state: DiveSceneState) {
  const container = useRef<HTMLDivElement>(null);
  const controller = useRef<DiveController | null>(null);
  const latest = useRef(state);
  const [status, setStatus] = useState<"loading" | "ready" | "static">(
    "loading",
  );
  latest.current = state;

  useEffect(() => {
    let disposed = false;
    const element = container.current;
    if (!element) return;
    void import("../graphics/dive-scene")
      .then(({ createDiveScene }) => {
        if (disposed) return;
        let failed = false;
        controller.current = createDiveScene(element, latest.current, () => {
          failed = true;
          if (!disposed) setStatus("static");
        });
        setStatus(controller.current && !failed ? "ready" : "static");
      })
      .catch(() => {
        if (!disposed) setStatus("static");
      });
    return () => {
      disposed = true;
      controller.current?.dispose();
      controller.current = null;
    };
  }, []);

  useEffect(() => {
    controller.current?.update(state);
  }, [
    state.depth,
    state.velocity,
    state.noise,
    state.paused,
    state.pulse,
    state.highlightColor,
    state.barrierAlert,
    state.barrierShock,
  ]);

  return (
    <div
      className={`dive-backdrop dive-backdrop-${status}`}
      aria-hidden="true"
    >
      <div className="dive-canvas" ref={container} />
      {status === "static" && (
        <div className="dive-static-bg">
          <span className="static-notice micro">
            OPTICAL FALLBACK // WEBGL OFFLINE
          </span>
        </div>
      )}
    </div>
  );
}
