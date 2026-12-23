import { getLocalParts } from './openingHours.js';

const calendarDate = /^\d{4}-\d{2}-\d{2}$/;

export function getActiveOffers(offers, timezone, now = new Date()) {
  const { year, month, day } = getLocalParts(now, timezone);
  const today = `${year}-${month}-${day}`;

  return offers.filter(({ active, starts, expires }) => {
    if (!active) return false;
    const started = !starts || (calendarDate.test(starts) ? today >= starts : now >= new Date(starts));
    const unexpired = !expires || (calendarDate.test(expires) ? today <= expires : now < new Date(expires));
    return started && unexpired;
  });
}
