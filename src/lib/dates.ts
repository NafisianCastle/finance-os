/** Local calendar day as YYYY-MM-DD, `daysAgo` days back from now. */
export function localYmd(daysAgo = 0, from: Date = new Date()): string {
  const d = new Date(from);
  d.setDate(d.getDate() - daysAgo);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}
