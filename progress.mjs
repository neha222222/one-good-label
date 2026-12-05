export const pointsPerTask = 20;
const dayLength = 86_400_000;
const dateKeyFormat = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" });

export function dayKey(now = new Date()) {
  const parts = Object.fromEntries(dateKeyFormat.formatToParts(now).map(({ type, value }) => [type, value]));
  return [parts.year, parts.month, parts.day].join("-");
}

export function dayNumber(key) {
  return Math.floor(Date.parse(key + "T00:00:00Z") / dayLength);
}

export function tally(completedKeys, today) {
  const end = dayNumber(today);
  const validDays = new Set();
  for (const key of completedKeys) {
    const day = dayNumber(key);
    if (/^\d{4}-\d{2}-\d{2}$/.test(key) && Number.isFinite(day) && day <= end
        && new Date(day * dayLength).toISOString().slice(0, 10) === key) {
      validDays.add(day);
    }
  }
  let streak = 0;
  let cursor = validDays.has(end) ? end : end - 1;
  while (validDays.has(cursor)) {
    streak += 1;
    cursor -= 1;
  }
  return { points: validDays.size * pointsPerTask, streak, completeToday: validDays.has(end) };
}
