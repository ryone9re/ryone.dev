import { useCallback, useEffect, useRef, useState } from "react";

export const LAYER_COUNT = 4;
export const LAYER_METERS = [0, 120, 260, 400] as const;

export type DiveNavigation = {
  depth: number;
  velocity: number;
  activeLayer: number;
  meters: number;
  diving: boolean;
  diveTo: (layer: number) => void;
  diveNext: () => void;
  divePrev: () => void;
};

export function useDiveNavigation(
  reducedMotion: boolean,
  onOverDive?: () => void,
): DiveNavigation {
  const [depth, setDepth] = useState(0);
  const [velocity, setVelocity] = useState(0);
  const [diving, setDiving] = useState(false);

  const currentRef = useRef(0);
  const targetRef = useRef(0);
  const velocityRef = useRef(0);
  const overDiveEnergyRef = useRef(0);
  const onOverDiveRef = useRef(onOverDive);
  onOverDiveRef.current = onOverDive;
  const snapTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const frameRef = useRef(0);
  const lastTimeRef = useRef(0);
  const reducedRef = useRef(reducedMotion);
  reducedRef.current = reducedMotion;

  const scheduleSnap = useCallback(() => {
    clearTimeout(snapTimerRef.current);
    snapTimerRef.current = setTimeout(() => {
      targetRef.current = Math.max(
        0,
        Math.min(LAYER_COUNT - 1, Math.round(targetRef.current)),
      );
    }, 240);
  }, []);

  const tick = useCallback((now: number) => {
    frameRef.current = 0;
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTimeRef.current) / 1000));
    lastTimeRef.current = now;

    if (reducedRef.current) {
      currentRef.current = targetRef.current;
      velocityRef.current = 0;
      setDepth(currentRef.current);
      setVelocity(0);
      setDiving(false);
      return;
    }

    const diff = targetRef.current - currentRef.current;
    // Critically-damped-like spring for buttery Z-axis plunge
    const stiffness = 7.5;
    const step = diff * Math.min(1, dt * stiffness);
    currentRef.current += step;
    const v = step / dt;
    velocityRef.current = v;

    const settled = Math.abs(diff) < 0.0012 && Math.abs(v) < 0.008;
    if (settled) {
      currentRef.current = targetRef.current;
      velocityRef.current = 0;
      setDepth(currentRef.current);
      setVelocity(0);
      setDiving(false);
      return;
    }

    setDepth(currentRef.current);
    setVelocity(v);
    setDiving(Math.abs(v) > 0.32);
    frameRef.current = requestAnimationFrame(tick);
  }, []);

  const startLoop = useCallback(() => {
    if (!frameRef.current) {
      lastTimeRef.current = performance.now();
      frameRef.current = requestAnimationFrame(tick);
    }
  }, [tick]);

  const diveTo = useCallback(
    (layer: number) => {
      clearTimeout(snapTimerRef.current);
      targetRef.current = Math.max(0, Math.min(LAYER_COUNT - 1, layer));
      startLoop();
    },
    [startLoop],
  );

  const diveNext = useCallback(() => {
    const next = Math.min(LAYER_COUNT - 1, Math.round(targetRef.current) + 1);
    diveTo(next);
  }, [diveTo]);

  const divePrev = useCallback(() => {
    const prev = Math.max(0, Math.round(targetRef.current) - 1);
    diveTo(prev);
  }, [diveTo]);

  useEffect(() => {
    let touchStartY = 0;
    let touchStartDepth = 0;

    function onWheel(event: WheelEvent) {
      // Allow inner scrollable containers on small screens if they can scroll
      const scrollable = (event.target as HTMLElement | null)?.closest(
        "[data-inner-scroll]",
      );
      if (scrollable) {
        const atTop = scrollable.scrollTop <= 0;
        const atBottom =
          scrollable.scrollTop + scrollable.clientHeight >=
          scrollable.scrollHeight - 2;
        if ((event.deltaY < 0 && !atTop) || (event.deltaY > 0 && !atBottom)) {
          return;
        }
      }

      event.preventDefault();
      const delta = event.deltaY * 0.00145;
      if (targetRef.current >= LAYER_COUNT - 1 - 0.02 && delta > 0) {
        overDiveEnergyRef.current += delta;
        if (overDiveEnergyRef.current > 0.55) {
          overDiveEnergyRef.current = 0;
          onOverDiveRef.current?.();
        }
      } else {
        overDiveEnergyRef.current = 0;
      }
      targetRef.current = Math.max(
        0,
        Math.min(LAYER_COUNT - 1, targetRef.current + delta),
      );
      startLoop();
      scheduleSnap();
    }

    function onTouchStart(event: TouchEvent) {
      if (event.touches.length !== 1) return;
      touchStartY = event.touches[0].clientY;
      touchStartDepth = targetRef.current;
    }

    function onTouchMove(event: TouchEvent) {
      if (event.touches.length !== 1) return;
      const dy = touchStartY - event.touches[0].clientY;
      if (Math.abs(dy) < 12) return;
      targetRef.current = Math.max(
        0,
        Math.min(LAYER_COUNT - 1, touchStartDepth + dy * 0.0032),
      );
      startLoop();
    }

    function onTouchEnd() {
      scheduleSnap();
    }

    function onKeyDown(event: KeyboardEvent) {
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      if (
        event.key === "ArrowDown" ||
        event.key === "PageDown" ||
        event.key === "s" ||
        event.key === "S"
      ) {
        event.preventDefault();
        diveNext();
      } else if (
        event.key === "ArrowUp" ||
        event.key === "PageUp" ||
        event.key === "w" ||
        event.key === "W"
      ) {
        event.preventDefault();
        divePrev();
      } else if (event.key === "1") {
        diveTo(0);
      } else if (event.key === "2") {
        diveTo(1);
      } else if (event.key === "3") {
        diveTo(2);
      } else if (event.key === "4") {
        diveTo(3);
      }
    }

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKeyDown);
      clearTimeout(snapTimerRef.current);
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [diveNext, divePrev, diveTo, scheduleSnap, startLoop]);

  const activeLayer = Math.max(
    0,
    Math.min(LAYER_COUNT - 1, Math.round(depth)),
  );

  // Interpolate depth in meters smoothly
  const lowIdx = Math.floor(depth);
  const highIdx = Math.min(LAYER_COUNT - 1, lowIdx + 1);
  const frac = depth - lowIdx;
  const meters = Math.round(
    LAYER_METERS[lowIdx] + (LAYER_METERS[highIdx] - LAYER_METERS[lowIdx]) * frac,
  );

  return {
    depth,
    velocity,
    activeLayer,
    meters,
    diving,
    diveTo,
    diveNext,
    divePrev,
  };
}
