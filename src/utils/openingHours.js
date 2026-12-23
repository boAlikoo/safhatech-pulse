export const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const weekOrder = [1, 2, 3, 4, 5, 6, 0];

export function toMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export function formatTime(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return `${hours % 12 || 12}:${String(minutes).padStart(2, '0')} ${hours % 24 < 12 ? 'AM' : 'PM'}`;
}

export function formatRange(start, end) {
  return `${formatTime(start)} – ${formatTime(end)}`;
}

function interval(start, end, anchor = 0) {
  const from = toMinutes(start) + anchor;
  let until = toMinutes(end) + anchor;
  if (until < from) until += 1440;
  return { from, until };
}

// Sessions belong to the day that opens, including sessions starting after midnight.
export function sessionInterval(session, hours) {
  const window = interval(hours.opens, hours.closes);
  const afterMidnight = window.until > 1440 && toMinutes(session.start) < window.from;
  return interval(session.start, session.end, afterMidnight ? 1440 : 0);
}

export function getLocalParts(date, timeZone) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone, weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(date);
  return Object.fromEntries(parts.map(({ type, value }) => [type, value]));
}

export function getGymStatus(schedule, timeZone, date = new Date()) {
  const local = getLocalParts(date, timeZone);
  const today = dayNames.indexOf(local.weekday);
  const minute = Number(local.hour) * 60 + Number(local.minute);
  const yesterday = (today + 6) % 7;

  for (const [day, elapsed] of [[today, minute], [yesterday, minute + 1440]]) {
    const hours = schedule[day];
    if (!hours) continue;
    const { from, until } = interval(hours.opens, hours.closes);
    if (elapsed < from || elapsed >= until) continue;

    const session = (hours.sessions ?? []).find((entry) => {
      const range = sessionInterval(entry, hours);
      return elapsed >= range.from && elapsed < range.until;
    });
    return { today, isOpen: true, day, closes: hours.closes, session };
  }

  return { today, isOpen: false };
}

export function weeklyHours(schedule) {
  const groups = [];
  for (const day of weekOrder) {
    const hours = schedule[day];
    const text = hours ? formatRange(hours.opens, hours.closes) : 'Closed';
    const previous = groups.at(-1);
    if (previous?.text === text) previous.last = day;
    else groups.push({ first: day, last: day, text });
  }
  return groups.map(({ first, last, text }) => ({
    id: first, label: first === last ? dayNames[first] : `${dayNames[first]} to ${dayNames[last]}`, text,
  }));
}
