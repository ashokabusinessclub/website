const DAY = 86_400_000;
const INDIA_OFFSET = 5.5 * 3_600_000;
const indiaDay = (time: number) => Math.floor((time + INDIA_OFFSET) / DAY);

/** Events have a date but no time, so one is over once its day has ended in India. */
export function isPast(date: string, now = Date.now()): boolean {
  return indiaDay(new Date(date).getTime()) < indiaDay(now);
}
