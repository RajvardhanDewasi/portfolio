export {};
// Record the originating entry, never a global "last page" shared across tabs.
type Entry = {
  url: string | null;
  index: number;
  key: string;
};
type HistoryView = {
  currentEntry: Entry;
  entries(): Entry[];
};
const timeline = (window as Window & { navigation?: HistoryView }).navigation;
const previous = timeline?.entries()[timeline.currentEntry.index - 1];
const prior = previous?.url;
// Only return to a verified same-tab click on the preceding entry.
function readOrigin() {
  if (!previous || !document.referrer) return;
  try {
    const record = JSON.parse(sessionStorage.getItem("portfolio-origin") || "null");
    if (
      record?.key === previous.key &&
      new URL(document.referrer).pathname === new URL(prior!).pathname
    )
      return record;
  } catch {
    /* Storage may be disabled. Keep the static parent route. */
  }
}
const source = readOrigin();
const origin = prior && new URL(prior);
const parents = new Map([
  ["/", "Home"],
  ["/projects", "Projects"],
  ["/achievements", "Achievements"],
  ["/skills", "Skills"],
  ["/about", "About"],
]);
const study = location.pathname.startsWith("/projects/") && location.pathname.split("/")[2];
const plain = (event: MouseEvent) =>
  !event.defaultPrevented &&
  event.button === 0 &&
  !event.ctrlKey &&
  !event.shiftKey &&
  !event.metaKey &&
  !event.altKey;

// When history is unavailable, every link still points to its static parent.
if (origin && origin.origin === location.origin && source?.destination === location.pathname) {
  const path = origin.pathname.replace(/\/$/, "") || "/";
  const label = parents.get(path);
  if (label && (study || path === "/")) {
    document.querySelectorAll<HTMLAnchorElement>("[data-back]").forEach((link) => {
      if (study) {
        const section = source.section || "projects";
        const labelHome = section[0].toUpperCase() + section.slice(1);
        link.href = path === "/" ? "/#" + section : origin.href;
        link.querySelector("span")!.textContent =
          "Back to " + (path === "/" ? "Home · " + labelHome : label);
      }
      link.addEventListener("click", (event) => {
        if (!plain(event) || timeline?.entries()[timeline.currentEntry.index - 1]?.url !== prior)
          return;
        event.preventDefault();
        history.back();
      });
    });
  }
}
document.addEventListener("click", (event) => {
  const anchor = (event.target as Element).closest("a");
  if (
    !plain(event) ||
    !anchor ||
    anchor.target ||
    anchor.origin !== location.origin ||
    anchor.pathname === location.pathname ||
    anchor.hasAttribute("download") ||
    anchor.hasAttribute("data-back")
  )
    return;
  const index = Array.from(document.links).indexOf(anchor);
  history.replaceState(
    { ...history.state, returnPoint: { index, y: scrollY, href: anchor.href } },
    ""
  );
  try {
    if (timeline)
      sessionStorage.setItem(
        "portfolio-origin",
        JSON.stringify({
          key: timeline.currentEntry.key,
          destination: anchor.pathname,
          section: anchor.closest("section[id]")?.id,
        })
      );
  } catch {
    /* Parent links remain usable in private browsing. */
  }
});
window.addEventListener("pageshow", async (event) => {
  const point = history.state?.returnPoint;
  if (
    !point ||
    (!event.persisted &&
      (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming)?.type !==
        "back_forward")
  )
    return;
  await document.fonts.ready;
  requestAnimationFrame(() => {
    const link = document.links.item(point.index);
    if (!link || link.href !== point.href || !link.getClientRects().length) return;
    link.focus({ preventScroll: true });
    scrollTo({ top: point.y, behavior: "instant" });
  });
});
