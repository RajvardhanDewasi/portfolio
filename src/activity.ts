type PublicEvent = { id?: string; type: string; created_at: string; repo: { name: string } };
type Activity = { day: string; repository: string; type: string; count: number };

// GitHub event IDs, not timestamps, identify duplicates. Keep non-push events separate.
export function groupActivity(events: PublicEvent[]): Activity[] {
  const seen = new Set<string>();
  const pushes = new Map<string, Activity>();
  const rows: Activity[] = [];
  for (const event of [...events].sort(
    (a, b) => Date.parse(b.created_at) - Date.parse(a.created_at)
  )) {
    if (event.id && seen.has(event.id)) continue;
    if (event.id) seen.add(event.id);
    const day = new Date(event.created_at).toISOString().slice(0, 10);
    const repository = event.repo.name;
    const key = repository + "/" + day;
    const group = event.type === "PushEvent" && pushes.get(key);
    if (group) {
      group.count++;
      continue;
    }
    const row = { day, repository, type: event.type, count: 1 };
    if (event.type === "PushEvent") pushes.set(key, row);
    rows.push(row);
  }
  return rows;
}
