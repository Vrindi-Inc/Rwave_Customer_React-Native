export type OrderType = 'delivery' | 'pickup';

export type OrderChoice = {
  type: OrderType;
  /** ISO date and time, or null for "as soon as possible". */
  time: string | null;
};

export const defaultChoice: OrderChoice = { type: 'delivery', time: null };

// Sample times. Later the API gives them, because every restaurant has its own opening hours.
const OPENS_AT = 11 * 60;
const LAST_ORDER_AT = 21 * 60;
const STEP_MINUTES = 15;
const PREPARATION_MINUTES = 45;
const DAYS = 30;

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export type OrderDay = { date: Date; times: string[] };

const daysAfter = (now: Date, days: number) =>
  new Date(now.getFullYear(), now.getMonth(), now.getDate() + days);

/** "Today", "Tomorrow" or "Thu, Dec 31" */
export function dayText(date: Date, now: Date) {
  const day = date.toDateString();
  if (day === daysAfter(now, 0).toDateString()) return 'Today';
  if (day === daysAfter(now, 1).toDateString()) return 'Tomorrow';
  return `${weekdays[date.getDay()]}, ${months[date.getMonth()]} ${date.getDate()}`;
}

/** "6:30 PM" */
export function timeText(date: Date) {
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours % 12 || 12}:${minutes} ${hours < 12 ? 'AM' : 'PM'}`;
}

/** The days a customer can choose, with their times. A day without times left is not included. */
export function orderDays(now: Date): OrderDay[] {
  const earliest = now.getTime() + PREPARATION_MINUTES * 60_000;
  const days: OrderDay[] = [];

  for (let i = 0; i < DAYS; i++) {
    const day = daysAfter(now, i);
    const times: string[] = [];
    for (let minutes = OPENS_AT; minutes <= LAST_ORDER_AT; minutes += STEP_MINUTES) {
      const time = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, minutes);
      if (time.getTime() >= earliest) times.push(time.toISOString());
    }
    if (times.length > 0) days.push({ date: day, times });
  }
  return days;
}

/** Keeps 6:30 PM when the customer changes the day. Without that time, the first one of the day. */
export function sameTimeOn(day: OrderDay, time: Date) {
  return day.times.find((value) => timeText(new Date(value)) === timeText(time)) ?? day.times[0];
}

/** A time that has passed becomes "as soon as possible". */
export function upToDate(choice: OrderChoice, now: Date): OrderChoice {
  const isPast = choice.time !== null && !(new Date(choice.time).getTime() > now.getTime());
  return isPast ? { ...choice, time: null } : choice;
}

/** For the pop-up: a time that can no longer be chosen becomes "as soon as possible". */
export function toDraft(choice: OrderChoice, now: Date): OrderChoice {
  const { time } = choice;
  const isOffered = time !== null && orderDays(now).some(({ times }) => times.includes(time));
  return isOffered ? choice : { ...choice, time: null };
}

/** "Delivery · Today, 6:30 PM" */
export function choiceText({ type, time }: OrderChoice, now: Date) {
  const typeText = type === 'delivery' ? 'Delivery' : 'Pickup';
  if (!time) return `${typeText} · As soon as possible`;
  const date = new Date(time);
  return `${typeText} · ${dayText(date, now)}, ${timeText(date)}`;
}
