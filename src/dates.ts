/** The date in the reader's own time zone, as YYYY-MM-DD. */
export function toDay(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function formatDay(day: string): string {
  // Without a time, Date would read the day as UTC and could show the day before.
  return new Date(`${day}T00:00`).toLocaleDateString("en", { dateStyle: "medium" });
}
