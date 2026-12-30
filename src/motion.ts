// Keep the hit area fixed. Only a clipped light layer or the CTA content follows the pointer.
const fine = matchMedia(
  "(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)"
);
const targets = document.querySelectorAll<HTMLElement>(".showpiece,.hello .cta");
let active: HTMLElement | null = null;
let bounds: DOMRect | undefined;
let frame = 0,
  x = 0,
  y = 0;
function reset() {
  cancelAnimationFrame(frame);
  frame = 0;
  bounds = undefined;
  if (active) {
    active.removeAttribute("data-tracking");
    if (active.matches(".cta")) {
      active.style.removeProperty("--px");
      active.style.removeProperty("--py");
    }
  }
  active = null;
}
function paint() {
  frame = 0;
  if (!active) return;
  bounds ??= active.getBoundingClientRect();
  const dx = x - bounds.left,
    dy = y - bounds.top;
  const magnet = active.classList.contains("cta");
  // A 3.2 x 2.2 px displacement stays within 4 px even at the corners.
  const unit = (value: number, extent: number) =>
    Math.max(-1, Math.min(1, (2 * value) / extent - 1));
  active.style.setProperty("--px", (magnet ? unit(dx, bounds.width) * 3.2 : dx) + "px");
  active.style.setProperty("--py", (magnet ? unit(dy, bounds.height) * 2.2 : dy) + "px");
  if (!active.hasAttribute("data-tracking")) active.setAttribute("data-tracking", "");
}
function move(event: PointerEvent) {
  if (event.pointerType !== "mouse" || event.buttons || !fine.matches) return;
  const next = event.currentTarget as HTMLElement;
  if (next !== active) {
    reset();
    active = next;
  }
  x = event.clientX;
  y = event.clientY;
  if (!frame) frame = requestAnimationFrame(paint);
}
function track() {
  reset();
  for (const target of targets) {
    target.removeEventListener("pointermove", move);
    target.removeEventListener("pointerenter", move);
    if (fine.matches) {
      target.addEventListener("pointerenter", move, { passive: true });
      target.addEventListener("pointermove", move, { passive: true });
    }
  }
}
if (targets.length) {
  for (const target of targets) {
    target.addEventListener("pointerleave", reset);
    target.addEventListener("pointercancel", reset);
  }
  window.addEventListener(
    "scroll",
    () => {
      if (active) {
        bounds = undefined;
        if (!frame) frame = requestAnimationFrame(paint);
      }
    },
    { passive: true }
  );
  window.addEventListener("resize", reset);
  window.addEventListener("blur", reset);
  window.addEventListener("pagehide", reset);
  fine.addEventListener("change", track);
  track();
}
for (const image of document.querySelectorAll<HTMLImageElement>(".shot img,.expand-image img")) {
  if (!image.complete)
    image.addEventListener("load", () => image.classList.add("resolved"), { once: true });
}

// Escape dismisses a visible hint without moving focus.
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  document.querySelectorAll<HTMLElement>("[data-tip]:is(:focus,:hover)").forEach((item) => {
    item.dataset.dismissed = "";
    const clear = () => {
      delete item.dataset.dismissed;
    };
    item.addEventListener("blur", clear, { once: true });
    item.addEventListener("pointerleave", clear, { once: true });
  });
});
export {};
