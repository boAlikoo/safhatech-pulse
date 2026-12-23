import { dayNames, getLocalParts, sessionInterval } from './openingHours.js';

// Small helpers for the class timetable in src/data/schedule.js.

// How many classes run in a normal week.
export function weeklyClassCount(schedule) {
  return schedule.reduce((total, hours) => total + (hours?.sessions?.length ?? 0), 0);
}

// Length of a class in minutes.
export function classMinutes(session, hours) {
  const { from, until } = sessionInterval(session, hours);
  return until - from;
}

// The next class that has not started yet, looking up to a week ahead, in the gym's time zone.
// Returns { session, day, when } where `when` is 'Today', 'Tomorrow' or a day name, or null.
export function getNextClass(schedule, timeZone, date = new Date()) {
  const local = getLocalParts(date, timeZone);
  const today = dayNames.indexOf(local.weekday);
  const minute = Number(local.hour) * 60 + Number(local.minute);

  for (let offset = 0; offset < 7; offset++) {
    const day = (today + offset) % 7;
    const hours = schedule[day];
    if (!hours?.sessions?.length) continue;
    const upcoming = hours.sessions
      .map((session) => ({ session, from: sessionInterval(session, hours).from }))
      .filter(({ from }) => offset > 0 || from > minute)
      .sort((a, b) => a.from - b.from)[0];
    if (upcoming) {
      const when = offset === 0 ? 'Today' : offset === 1 ? 'Tomorrow' : dayNames[day];
      return { session: upcoming.session, day, when };
    }
  }
  return null;
}
