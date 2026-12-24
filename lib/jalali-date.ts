const formatter = new Intl.DateTimeFormat("en-u-ca-persian-nu-latn", {
  timeZone: "UTC",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const DAY = 86_400_000;

/** "2024-03-19" becomes "1402/12/29". Anything that is not a date gives an empty text. */
export function toJalali(iso: string | null | undefined): string {
  const time = Date.parse(`${iso ?? ""}T00:00:00Z`);
  if (Number.isNaN(time)) return "";
  const parts = Object.fromEntries(formatter.formatToParts(time).map((p) => [p.type, p.value]));
  return `${parts.year}/${parts.month}/${parts.day}`;
}

/** "۱۴۰۲/۱۲/۲۹" becomes "2024-03-19". A day that does not exist, such as 1402/12/30, gives null. */
export function fromJalali(text: string): string | null {
  const ascii = text.trim().replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
  const match = /^(1[2-5]\d{2})[/-](\d{1,2})[/-](\d{1,2})$/.exec(ascii);
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  const wanted = `${year}/${String(month).padStart(2, "0")}/${String(day).padStart(2, "0")}`;
  // Nowruz moves by a day or two between years, so the days around the estimate are compared.
  const estimate = Date.UTC(year + 621, 2, 21) + ((month - 1) * 31 - Math.max(0, month - 7) + day - 1) * DAY;
  for (let shift = -3; shift <= 3; shift += 1) {
    const iso = new Date(estimate + shift * DAY).toISOString().slice(0, 10);
    if (toJalali(iso) === wanted) return iso;
  }
  return null;
}
