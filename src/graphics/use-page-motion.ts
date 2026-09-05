import { useEffect, useRef, type RefObject } from "react";

/** Scroll choreography and pointer physics without intercepting native scrolling. */
export function usePageMotion(
  root: RefObject<HTMLDivElement | null>,
  paused: boolean,
) {
  const stopped = useRef(paused);
  const refresh = useRef<(() => void) | null>(null);
  stopped.current = paused;

  useEffect(() => {
    const page = root.current;
    if (!page) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(pointer: fine)");
    const animations = new Set<Animation>();
    const pending = new Set<HTMLElement>();
    const canMove = () =>
      !stopped.current && !reduced.matches && !document.hidden;
    let scrollFrame = 0;
    let pointerFrame = 0;
    let targetX = 0,
      targetY = 0,
      cursorX = 0,
      cursorY = 0;
    const cursor = page.querySelector<HTMLElement>(".gravity-cursor");
    const hero = page.querySelector<HTMLElement>(".hero-content");
    const orbit = page.querySelector<HTMLElement>(".orbital-sketch");
    const magnetic = [
      ...page.querySelectorAll<HTMLElement>(
        ".hi-five, .header-blog, .destination",
      ),
    ];

    const reveal = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const element = entry.target as HTMLElement;
          reveal.unobserve(element);
          pending.delete(element);
          element.style.removeProperty("opacity");
          if (!canMove()) continue;
          const animation = element.animate(
            [
              {
                opacity: 0,
                transform: "translate3d(0, 52px, 0) rotateX(8deg)",
                filter: "blur(5px)",
              },
              {
                opacity: 1,
                transform: "translate3d(0, 0, 0) rotateX(0deg)",
                filter: "blur(0px)",
              },
            ],
            {
              duration: 1100,
              delay: Number(element.dataset.revealDelay || 0),
              easing: "cubic-bezier(.16,1,.3,1)",
              fill: "both",
            },
          );
          animations.add(animation);
          animation.onfinish = () => {
            animation.cancel();
            animations.delete(animation);
          };
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" },
    );
    for (const element of page.querySelectorAll<HTMLElement>("[data-reveal]")) {
      if (
        reduced.matches ||
        element.getBoundingClientRect().top < window.innerHeight - 30
      )
        continue;
      element.style.opacity = "0";
      pending.add(element);
      reveal.observe(element);
    }

    function paintScroll() {
      scrollFrame = 0;
      const distance =
        document.documentElement.scrollHeight - window.innerHeight;
      page!.style.setProperty(
        "--journey",
        String(distance > 0 ? window.scrollY / distance : 0),
      );
      if (!canMove()) return;
      if (hero) {
        const rect = hero.getBoundingClientRect();
        const amount = Math.max(0, Math.min(1, -rect.top / rect.height));
        hero.style.setProperty("--depth", String(amount));
      }
      if (orbit) {
        const rect = orbit.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < innerHeight) {
          orbit.style.setProperty(
            "--orbit-scroll",
            `${(rect.top / innerHeight - 0.5) * 65}deg`,
          );
        }
      }
    }
    function onScroll() {
      if (!scrollFrame) scrollFrame = requestAnimationFrame(paintScroll);
    }
    function paintCursor() {
      pointerFrame = 0;
      if (!canMove() || !cursor) return;
      cursorX += (targetX - cursorX) * 0.16;
      cursorY += (targetY - cursorY) * 0.16;
      cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0)`;
      if (Math.abs(targetX - cursorX) + Math.abs(targetY - cursorY) > 0.2)
        pointerFrame = requestAnimationFrame(paintCursor);
    }
    function move(event: PointerEvent) {
      if (
        !canMove() ||
        !finePointer.matches ||
        event.pointerType === "touch" ||
        !cursor
      )
        return;
      targetX = event.clientX;
      targetY = event.clientY;
      if (!cursor.classList.contains("is-visible")) {
        cursorX = targetX;
        cursorY = targetY;
      }
      cursor.classList.add("is-visible");
      cursor.classList.toggle(
        "is-hovering",
        !!(event.target as Element).closest("a, button, input"),
      );
      if (!pointerFrame) pointerFrame = requestAnimationFrame(paintCursor);
    }
    function leave() {
      cursor?.classList.remove("is-visible");
    }
    function magnet(event: PointerEvent) {
      if (!canMove() || !finePointer.matches || event.pointerType === "touch")
        return;
      const element = event.currentTarget as HTMLElement;
      const rect = element.getBoundingClientRect();
      const strength = element.classList.contains("destination") ? 0.035 : 0.16;
      element.style.setProperty(
        "--magnet-x",
        `${(event.clientX - rect.left - rect.width / 2) * strength}px`,
      );
      element.style.setProperty(
        "--magnet-y",
        `${(event.clientY - rect.top - rect.height / 2) * strength}px`,
      );
      element.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
      element.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
    }
    function resetMagnet(event: PointerEvent) {
      const element = event.currentTarget as HTMLElement;
      element.style.setProperty("--magnet-x", "0px");
      element.style.setProperty("--magnet-y", "0px");
    }
    function synchronize() {
      page!.classList.toggle("motion-stopped", !canMove());
      if (!canMove()) {
        cancelAnimationFrame(pointerFrame);
        pointerFrame = 0;
        cursor?.classList.remove("is-visible");
        hero?.style.setProperty("--depth", "0");
        if (stopped.current || reduced.matches) {
          for (const animation of animations) animation.finish();
          // Pausing must never leave newly visited content invisible.
          for (const element of pending) {
            element.style.removeProperty("opacity");
            reveal.unobserve(element);
          }
          pending.clear();
        } else {
          for (const animation of animations) animation.pause();
        }
        for (const element of magnetic) {
          element.style.setProperty("--magnet-x", "0px");
          element.style.setProperty("--magnet-y", "0px");
        }
      } else {
        for (const animation of animations) animation.play();
      }
      onScroll();
    }
    refresh.current = synchronize;
    for (const element of magnetic) {
      element.addEventListener("pointermove", magnet);
      element.addEventListener("pointerleave", resetMagnet);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    page.addEventListener("pointermove", move, { passive: true });
    page.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", synchronize);
    reduced.addEventListener("change", synchronize);
    synchronize();
    return () => {
      reveal.disconnect();
      for (const animation of animations) animation.cancel();
      for (const element of pending) element.style.removeProperty("opacity");
      for (const element of magnetic) {
        element.removeEventListener("pointermove", magnet);
        element.removeEventListener("pointerleave", resetMagnet);
      }
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      page.removeEventListener("pointermove", move);
      page.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", synchronize);
      reduced.removeEventListener("change", synchronize);
      cancelAnimationFrame(scrollFrame);
      cancelAnimationFrame(pointerFrame);
      refresh.current = null;
    };
  }, [root]);

  useEffect(() => {
    refresh.current?.();
  }, [paused]);
}
