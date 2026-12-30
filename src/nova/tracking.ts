import type { Motion } from "./motion";

export function track(
  button: HTMLElement,
  controls: HTMLElement[],
  state: Motion,
  signal: AbortSignal
) {
  let point: { x: number; y: number } | undefined;
  let target: HTMLElement | undefined;
  let dirty = false;
  const reset = () => {
    point = target = undefined;
    dirty = true;
    state.hover = false;
  };
  const move = () => {
    dirty = true;
    state.lastInput = state.time;
  };
  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "touch") return;
      point = { x: e.clientX, y: e.clientY };
      move();
    },
    { passive: true, signal }
  );
  window.addEventListener(
    "scroll",
    () => {
      dirty = true;
    },
    { passive: true, signal }
  );
  window.addEventListener("blur", reset, { signal });
  document.documentElement.addEventListener("pointerleave", reset, { signal });
  document.addEventListener("visibilitychange", reset, { signal });
  button.addEventListener(
    "pointerenter",
    (e) => {
      if (e.pointerType !== "touch") {
        state.hover = true;
        state.act("wave");
      }
    },
    { signal }
  );
  button.addEventListener("pointerleave", () => (state.hover = false), { signal });
  for (const link of controls) {
    const aim = () => {
      target = link;
      move();
    };
    const release = () => {
      target = undefined;
      move();
    };
    link.addEventListener(
      "pointerenter",
      (e) => {
        if (e.pointerType !== "touch") aim();
      },
      { signal }
    );
    link.addEventListener("focus", aim, { signal });
    link.addEventListener("pointerleave", release, { signal });
    link.addEventListener("blur", release, { signal });
  }
  // Read layout at most once per rendered frame, relative to the visor.
  return () => {
    if (!dirty) return;
    dirty = false;
    const rect = button.getBoundingClientRect(),
      dest = target?.getBoundingClientRect();
    const p = dest ? { x: dest.left + dest.width / 2, y: dest.top + dest.height / 2 } : point;
    state.x = p
      ? Math.tanh((p.x - rect.left - rect.width / 2) / Math.max(150, innerWidth * 0.23))
      : 0;
    state.y = p
      ? Math.tanh((p.y - rect.top - rect.height * 0.34) / Math.max(120, innerHeight * 0.29))
      : 0;
  };
}
