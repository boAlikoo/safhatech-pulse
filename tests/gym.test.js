import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync } from 'node:fs';
import { gym } from '../src/config/gym.js';
import { theme } from '../src/config/theme.js';
import { facilities } from '../src/data/facilities.js';
import { schedule } from '../src/data/schedule.js';
import { offers } from '../src/data/offers.js';
import { gallery } from '../src/data/gallery.js';
import { formatRange, getGymStatus, sessionInterval, toMinutes, weeklyHours } from '../src/utils/openingHours.js';
import { getActiveOffers } from '../src/utils/offers.js';
import { getInquiry, getWhatsAppUrl } from '../src/utils/whatsapp.js';

const alternate = {
  id: 'harbor-training', name: 'Harbor Training', timezone: 'Asia/Dubai', demo: false,
  contacts: { whatsapp: '+1 202-555-0142' }, inquiry: 'Can I visit your gym?',
};
const alternateSchedule = [
  null,
  { opens: '07:30', closes: '15:30', sessions: [
    { id: 'early', name: 'Early Training', start: '07:30', end: '10:00' },
    { id: 'open', name: 'Open Training', start: '10:00', end: '15:30' },
  ] },
  { opens: '19:00', closes: '02:30', sessions: [
    { id: 'evening', name: 'Evening', start: '19:00', end: '23:00' },
    { id: 'late', name: 'Late', start: '23:00', end: '01:00' },
    { id: 'night', name: 'Night', start: '01:00', end: '02:30' },
  ] },
  null, null, null,
  { opens: '10:00', closes: '14:00', sessions: [] },
];

test('different daily hours and session boundaries use gym local time', () => {
  const status = (utc) => getGymStatus(alternateSchedule, alternate.timezone, new Date(utc));
  assert.equal(status('2026-12-07T03:29:00Z').isOpen, false);
  assert.equal(status('2026-12-07T03:30:00Z').session.id, 'early');
  assert.equal(status('2026-12-07T06:00:00Z').session.id, 'open');
  assert.equal(status('2026-12-07T11:30:00Z').isOpen, false);
  assert.equal(status('2026-12-12T07:00:00Z').isOpen, true);
  assert.equal(status('2026-12-12T07:00:00Z').session, undefined);
  assert.equal(status('2026-12-13T07:00:00Z').isOpen, false);
});

test('Beirut Saturday afternoon and the same Pacific clock reading have different statuses', () => {
  const hours = {
    opens: '08:00', closes: '22:00',
    sessions: [{ id: 'afternoon', name: 'Afternoon Training', start: '12:00', end: '17:00' }],
  };
  const weeklySchedule = [null, hours, hours, hours, hours, hours, hours];
  const beirut = getGymStatus(weeklySchedule, 'Asia/Beirut', new Date('2026-12-12T14:47:00+02:00'));
  assert.equal(beirut.today, 6);
  assert.equal(beirut.session.id, 'afternoon');
  assert.deepEqual(
    getGymStatus(weeklySchedule, 'Asia/Beirut', new Date('2026-12-12T14:47:00-08:00')),
    { today: 0, isOpen: false },
  );
});

test('overnight sessions carry through closed days and switch at their boundaries', () => {
  const status = (utc) => getGymStatus(alternateSchedule, alternate.timezone, new Date(utc));
  assert.equal(status('2026-12-08T19:59:00Z').session.id, 'late');
  assert.equal(status('2026-12-08T20:00:00Z').today, 3);
  assert.equal(status('2026-12-08T20:00:00Z').session.id, 'late');
  assert.equal(status('2026-12-08T21:00:00Z').session.id, 'night');
  assert.equal(status('2026-12-08T22:30:00Z').isOpen, false);
  assert.equal(formatRange('17:00', '24:00'), '5:00 PM – 12:00 AM');
  assert.deepEqual(weeklyHours(alternateSchedule).slice(0, 3), [
    { id: 1, label: 'Monday', text: '7:30 AM – 3:30 PM' },
    { id: 2, label: 'Tuesday', text: '7:00 PM – 2:30 AM' },
    { id: 3, label: 'Wednesday to Friday', text: 'Closed' },
  ]);
});

test('offers respect active flags, local calendar dates, and exact timestamps', () => {
  const entries = [
    { id: 'local', active: true, starts: '2026-12-08', expires: '2026-12-08' },
    { id: 'timed', active: true, starts: '2026-12-08T20:00:00+04:00', expires: '2026-12-09T00:00:00+04:00' },
    { id: 'off', active: false },
    { id: 'old', active: true, expires: '2026-12-07' },
  ];
  const active = (utc) => getActiveOffers(entries, alternate.timezone, new Date(utc)).map(({ id }) => id);
  assert.deepEqual(active('2026-12-07T20:00:00Z'), ['local']);
  assert.deepEqual(active('2026-12-08T16:00:00Z'), ['local', 'timed']);
  assert.deepEqual(active('2026-12-08T20:00:00Z'), []);
});

test('inquiries identify offers and only expose a WhatsApp draft for a valid live number', () => {
  const offer = { title: 'Two people & a coach?', inquiry: 'Is this available?' };
  const draft = getInquiry(alternate, offer);
  const url = new URL(draft.url);
  assert.equal(url.origin, 'https://wa.me');
  assert.equal(url.pathname, '/12025550142');
  assert.equal(url.searchParams.get('text'), 'Offer: Two people & a coach?\nIs this available?');
  assert.equal(getInquiry({ ...alternate, demo: true }, offer).url, null);
  assert.equal(getInquiry(alternate).message, alternate.inquiry);
  assert.equal(getWhatsAppUrl({ ...alternate, contacts: { whatsapp: 'text12345678' } }), null);
});

function unique(items) {
  assert.ok(items.every(({ id }) => typeof id === 'string' && id.trim()));
  assert.equal(new Set(items.map(({ id }) => id)).size, items.length);
}

function verifyPhoto(photo) {
  assert.ok(photo.alt?.trim(), photo.file);
  assert.match(photo.file, /^[\w-]+\.(webp|jpg|jpeg|png|avif)$/i);
  assert.ok(existsSync(new URL('../src/assets/images/' + photo.file, import.meta.url)), 'Missing photo: ' + photo.file);
}

test('configured gym and collections have valid IDs, local photos, and offer details', () => {
  assert.match(gym.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  for (const field of ['name', 'slogan', 'description', 'location', 'address', 'inquiry']) assert.ok(gym[field].trim(), field);
  assert.doesNotThrow(() => new Intl.DateTimeFormat('en-US', { timeZone: gym.timezone }));
  assert.equal(typeof gym.demo, 'boolean');
  if (!gym.demo && gym.contacts.whatsapp) assert.ok(getWhatsAppUrl(gym));
  for (const field of ['carbon', 'graphite', 'canvas', 'red']) assert.match(theme[field], /^#[0-9a-f]{6}$/i);
  verifyPhoto(gym.hero);
  for (const collection of [facilities, offers, gallery]) {
    unique(collection);
    for (const entry of collection) verifyPhoto(entry);
  }
  for (const entry of [...facilities, ...offers]) assert.ok(entry.title.trim() && entry.description.trim(), entry.id);
  for (const offer of offers) {
    assert.equal(typeof offer.active, 'boolean');
    for (const price of [offer.price, offer.originalPrice]) if (price != null) assert.ok(Number.isFinite(price) && price >= 0);
    if (offer.discountPercent != null) assert.ok(offer.discountPercent >= 0 && offer.discountPercent <= 100);
    if (offer.price != null && offer.originalPrice != null) assert.ok(offer.price <= offer.originalPrice);
    for (const date of [offer.starts, offer.expires]) if (date) assert.ok(Number.isFinite(Date.parse(date)));
  }
});

test('configured sessions are distinct, non-overlapping, and within gym hours', () => {
  const clock = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
  assert.equal(schedule.length, 7);
  for (const hours of schedule) {
    if (!hours) continue;
    assert.match(hours.opens, clock);
    assert.match(hours.closes, /^(?:(?:[01]\d|2[0-3]):[0-5]\d|24:00)$/);
    assert.notEqual(hours.opens, hours.closes);
    const start = toMinutes(hours.opens);
    const close = toMinutes(hours.closes);
    const end = close < start ? close + 1440 : close;
    const sessions = hours.sessions ?? [];
    unique(sessions);
    const ranges = sessions.map((session) => {
      assert.ok(session.name.trim());
      assert.match(session.start, clock);
      assert.match(session.end, /^(?:(?:[01]\d|2[0-3]):[0-5]\d|24:00)$/);
      const { from, until } = sessionInterval(session, hours);
      assert.ok(from >= start && until <= end && until > from, session.id);
      return { from, until };
    }).sort((a, b) => a.from - b.from);
    for (let index = 1; index < ranges.length; index++) {
      assert.ok(ranges[index].from >= ranges[index - 1].until, 'Overlapping sessions');
    }
  }
});
