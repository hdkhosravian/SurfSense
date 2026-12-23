/** Sample data holds ready-made Persian text, so anything that is not a date is shown as it is. */
export function persianDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("fa-IR", { dateStyle: "short", timeStyle: "short" });
}
