import { Motion, type Reaction } from "./motion";
import { track } from "./tracking";

export function mountNova(host: HTMLElement) {
  const events = new AbortController(),
    { signal } = events;
  const bot = host.querySelector<HTMLButtonElement>(".nova-bot")!;
  bot.disabled = false;
  const canvas = bot.querySelector("canvas")!;
  const shadow = host.querySelector<HTMLElement>(".nova-shadow")!;
  const download = host.querySelector<HTMLAnchorElement>("a[download]")!;
  const preview = document.querySelector<HTMLAnchorElement>(".nova-preview")!;
  const dialog = host.querySelector("dialog")!,
    pdf = dialog.querySelector("iframe")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const state = new Motion();
  const readTarget = track(bot, [download, preview], state, signal);
  let renderer: ReturnType<typeof import("./render").createRenderer> | undefined;
  // Keep the floating portrait until the visitor first interacts.
  let interactive = false;
  function wake() {
    if (interactive) return;
    interactive = true;
    void sync();
  }
  for (const type of ["pointermove", "pointerdown", "keydown"]) {
    window.addEventListener(type, wake, { once: true, passive: true, signal });
  }
  let visible = false,
    loading = false,
    failed = false,
    raf = 0,
    last = 0,
    projection = 0,
    gesture = 0;
  const active = () => visible && !document.hidden && !dialog.open && !signal.aborted;
  function animate(now: number) {
    if (!active() || !renderer || reduced.matches) return;
    raf = requestAnimationFrame(animate);
    const fps = state.relaxed > 0.9 && state.time - state.lastInput > 6 ? 24 : 60;
    if (now - last < 1000 / fps - 1) return;
    readTarget();
    const lift = renderer.paint(state, Math.min(0.055, (now - last) / 1000));
    last = now;
    shadow.style.transform = "scale(" + (1 - lift * 0.7) + ")";
    host.classList.add("live");
  }
  function fallback() {
    failed = true;
    cancelAnimationFrame(raf);
    host.classList.remove("live");
    renderer?.dispose();
    renderer = undefined;
  }
  async function sync() {
    cancelAnimationFrame(raf);
    host.classList.toggle("sleeping", !active());
    if (reduced.matches) {
      host.classList.remove("live");
      return;
    }
    if (!interactive || !active() || failed || loading) return;
    if (!renderer) {
      loading = true;
      try {
        const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
        if (!context) {
          fallback();
          return;
        }
        const { createRenderer } = await import("./render");
        if (signal.aborted || failed) return;
        renderer = createRenderer(canvas, context);
      } catch (error) {
        console.warn("NOVA is using its static portrait.", error);
        fallback();
        return;
      } finally {
        loading = false;
      }
    }
    if (active() && !reduced.matches) {
      last = 0;
      raf = requestAnimationFrame(animate);
    }
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  observer.observe(host);
  const resize = new ResizeObserver(() => renderer?.resize());
  resize.observe(canvas);
  reduced.addEventListener("change", sync, { signal });
  document.addEventListener("visibilitychange", sync, { signal });
  canvas.addEventListener("webglcontextlost", fallback, { signal });
  function react(action: Reaction) {
    wake();
    state.act(action);
    host.classList.add("reacting");
    clearTimeout(gesture);
    gesture = window.setTimeout(() => host.classList.remove("reacting"), 850);
  }
  const greeting = host.querySelector<HTMLElement>(".nova-greeting")!;
  const dismiss = () => {
    if (greeting.hidden) return;
    if (greeting.contains(document.activeElement)) bot.focus({ preventScroll: true });
    greeting.hidden = true;
    bot.setAttribute("aria-expanded", "false");
  };
  greeting.querySelector("button")!.addEventListener("click", dismiss, { signal });
  bot.addEventListener(
    "click",
    () => {
      if (!greeting.hidden) return dismiss();
      react("wave");
      greeting.hidden = false;
      bot.setAttribute("aria-expanded", "true");
    },
    { signal }
  );
  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape") return;
      dismiss();
      if (projection) {
        clearTimeout(projection);
        projection = 0;
        host.classList.remove("projecting");
      }
    },
    { signal }
  );
  document.addEventListener(
    "pointerdown",
    (event) => {
      if (!host.contains(event.target as Node)) dismiss();
    },
    { signal }
  );
  host.addEventListener(
    "focusout",
    (event) => {
      if (event.relatedTarget && !host.contains(event.relatedTarget as Node)) dismiss();
    },
    { signal }
  );
  download.addEventListener("focus", dismiss, { signal });
  preview.addEventListener("focus", dismiss, { signal });
  download.addEventListener("click", () => react("cheer"), { signal });
  preview.addEventListener(
    "click",
    (e) => {
      if (
        navigator.pdfViewerEnabled === false ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        e.altKey ||
        !dialog.showModal
      )
        return;
      e.preventDefault();
      if (projection || dialog.open) return;
      react("project");
      if (!reduced.matches) host.classList.add("projecting");
      projection = window.setTimeout(
        () => {
          projection = 0;
          host.classList.remove("projecting");
          pdf.src = pdf.dataset.src!;
          dialog.showModal();
          sync();
        },
        reduced.matches ? 0 : 340
      );
    },
    { signal }
  );
  dialog.querySelector("button")!.addEventListener("click", () => dialog.close(), { signal });
  dialog.addEventListener(
    "close",
    () => {
      pdf.removeAttribute("src");
      preview.focus({ preventScroll: true });
      sync();
    },
    { signal }
  );
  window.addEventListener(
    "pagehide",
    (e) => {
      dismiss();
      cancelAnimationFrame(raf);
      clearTimeout(projection);
      clearTimeout(gesture);
      projection = 0;
      host.classList.remove("projecting", "reacting");
      if (e.persisted) return;
      events.abort();
      observer.disconnect();
      resize.disconnect();
      renderer?.dispose();
    },
    { signal }
  );
  window.addEventListener("pageshow", sync, { signal });
}
