type TimeRange = { openingTime: string; closingTime: string };

export type BusinessDay = { day: string; times: TimeRange[] };

/** A day, or a part of a day, on which the restaurant is closed. */
export type Holiday = {
  date: string | null;
  fromTime: string | null;
  toTime: string | null;
  wholeDay: string | null;
};

const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAY = 24 * 60;

/** "10:30 PM" → minutes after midnight. */
function toMinutes(time: string | null) {
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(time?.trim() ?? '');
  if (!match) return null;
  const hours = (Number(match[1]) % 12) + (match[3].toUpperCase() === 'PM' ? 12 : 0);
  return hours * 60 + Number(match[2]);
}

/** The day, date and time at the restaurant, whatever the time zone of the phone is. */
function clockAt(timeZone: string, now: Date) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(now);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
  return {
    day: get('weekday'),
    date: `${Number(get('month'))}/${Number(get('day'))}/${get('year')}`,
    minutes: (Number(get('hour')) % 24) * 60 + Number(get('minute')),
  };
}

function rangesOf(day: string, hours: BusinessDay[]) {
  const times = hours.find((item) => item.day === day)?.times ?? [];
  return times.flatMap(({ openingTime, closingTime }) => {
    const open = toMinutes(openingTime);
    const close = toMinutes(closingTime);
    if (open === null || close === null) return [];
    // Closing at or before the opening time means after midnight.
    return [{ open, close: close > open ? close : close + DAY }];
  });
}

/** Is it open now, and today's hours as text. */
export function openingToday(
  hours: BusinessDay[],
  holidays: Holiday[],
  timeZone: string,
  now = new Date(),
) {
  const { day, date, minutes } = clockAt(timeZone, now);
  const yesterday = days[(days.indexOf(day) + 6) % 7];

  const isHoliday = holidays.some((holiday) => {
    if (holiday.date !== date) return false;
    if (holiday.wholeDay === 'true') return true;
    const from = toMinutes(holiday.fromTime);
    const to = toMinutes(holiday.toTime);
    return from !== null && to !== null && minutes >= from && minutes <= to;
  });
  const isInHours =
    rangesOf(day, hours).some(({ open, close }) => minutes >= open && minutes < close) ||
    rangesOf(yesterday, hours).some(({ close }) => minutes + DAY < close);

  const isClosedToday = holidays.some((item) => item.date === date && item.wholeDay === 'true');
  const times = isClosedToday ? [] : (hours.find((item) => item.day === day)?.times ?? []);
  return {
    isOpen: isInHours && !isHoliday,
    hoursText: times.map((time) => `${time.openingTime} – ${time.closingTime}`).join(', '),
  };
}
