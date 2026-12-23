import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync } from 'node:fs';
import { gym } from '../src/config/gym.js';
import { theme } from '../src/config/theme.js';
import { facilities } from '../src/data/facilities.js';
import { gallery } from '../src/data/gallery.js';
import { offers } from '../src/data/offers.js';
import { schedule } from '../src/data/schedule.js';
import { approach } from '../src/data/approach.js';
import { highlights } from '../src/data/highlights.js';
import { introPhotos } from '../src/assets/decor.js';
import { getGymStatus } from '../src/utils/openingHours.js';
import { getActiveOffers } from '../src/utils/offers.js';
import { getInquiry } from '../src/utils/whatsapp.js';
import { getProjectInquiry, projectMeta } from '../src/utils/projects.js';
import { classMinutes, getNextClass, weeklyClassCount } from '../src/utils/classes.js';

const photoExists = (file) => existsSync(new URL('../src/assets/images/' + file, import.meta.url));
const coaches = gallery.filter((entry) => entry.title);
const clubPhotos = gallery.filter((entry) => !entry.title);
// Percentages and "500+ members" style claims must come from the real client, not the demo.
const statistic = /\d+\s*(%|\+)/;

test('the four training programs from the brief are present', () => {
  assert.deepEqual(facilities.map(({ id }) => id), ['strength', 'personal', 'functional', 'group']);
});

test('gallery splits into coach profiles and photos of the club', () => {
  assert.ok(coaches.length >= 3, 'at least three coaches');
  assert.ok(clubPhotos.length >= 4, 'at least four club photos');
  for (const coach of coaches) {
    for (const field of ['type', 'location', 'description']) assert.ok(coach[field]?.trim(), coach.id + ' ' + field);
  }
  assert.equal(projectMeta(coaches[0]), 'Strength · Strength floor');
});

test('coach and program inquiries name what the visitor asked about', () => {
  const coach = getProjectInquiry(gym, coaches[0], { reference: 'Coach', closing: 'I’d like to book a session with this coach.' });
  assert.equal(coach.message, 'Coach: Karim Nassar\n' + gym.inquiry + ' I’d like to book a session with this coach.');
  assert.equal(coach.url, null, 'demo inquiries are never sent');
  const program = getProjectInquiry(gym, facilities[1], { reference: 'Program', closing: 'I’m interested in this program.' });
  assert.match(program.message, /^Program: Personal Training\n/);
  // The default wording used by NORTHLINE and APEX is unchanged.
  assert.match(getProjectInquiry(gym, { title: 'X' }).message, /^Project reference: X\n.* I’m interested in something similar\.$/);
});

test('membership plans are active, priced, styled and name themselves in the inquiry', () => {
  const plans = getActiveOffers(offers, gym.timezone, new Date('2026-12-23T10:00:00Z'));
  assert.equal(plans.length, 3);
  for (const plan of plans) {
    assert.ok(['ivory', 'lime', 'dark'].includes(plan.variant), plan.id);
    assert.ok(Number.isFinite(plan.price) && plan.price > 0, plan.id);
    assert.ok(plan.label?.trim() && plan.inquiry?.trim(), plan.id);
  }
  assert.equal(gym.membership.monthlyPrice, Math.min(...plans.map(({ price }) => price)), 'the "from" price matches the cheapest plan');
  assert.equal(getInquiry(gym, plans[0]).message, 'Offer: Essential\n' + plans[0].inquiry);
});

test('class helpers count, time and find the next class in Beirut time', () => {
  assert.equal(weeklyClassCount(schedule), 21);
  assert.equal(classMinutes(schedule[1].sessions[0], schedule[1]), 45);
  // Monday 21 December 2026; Beirut is UTC+2 in winter.
  const at = (iso) => getNextClass(schedule, gym.timezone, new Date(iso));
  assert.deepEqual(
    { name: at('2026-12-21T06:30:00+02:00').session.name, when: at('2026-12-21T06:30:00+02:00').when },
    { name: 'Morning Conditioning', when: 'Today' },
  );
  assert.equal(at('2026-12-21T21:00:00+02:00').session.id, 'kettlebell-basics');
  assert.equal(at('2026-12-21T21:00:00+02:00').when, 'Tomorrow');
  assert.equal(at('2026-12-26T12:00:00+02:00').session.id, 'sunday-mobility');
  assert.equal(getGymStatus(schedule, gym.timezone, new Date('2026-12-21T18:30:00+02:00')).session.id, 'strength-club');
  assert.equal(getGymStatus(schedule, gym.timezone, new Date('2026-12-21T15:00:00+02:00')).session, undefined, 'open gym between classes');
  assert.equal(getNextClass([null, null, null, null, null, null, null], gym.timezone), null);
});

test('first-week steps and reasons are complete and free of invented statistics', () => {
  assert.equal(approach.steps.length, 4);
  assert.equal(highlights.items.length, 4);
  const texts = [
    approach.statement, ...approach.steps.flatMap(({ title, description }) => [title, description]),
    ...highlights.items.flatMap(({ title, description }) => [title, description]),
    ...facilities.map(({ description }) => description), ...coaches.map(({ description }) => description),
    ...offers.map(({ description }) => description), gym.description, gym.introduction,
  ];
  for (const text of texts) assert.doesNotMatch(text, statistic, text);
});

test('every photo exists, has alt text and is used only once', () => {
  const photos = [gym.hero, ...facilities, ...gallery, ...offers, highlights, introPhotos.main, introPhotos.detail].filter(({ file }) => file);
  for (const photo of photos) {
    assert.ok(photoExists(photo.file), 'Missing photo: ' + photo.file);
    assert.ok(photo.alt?.trim(), photo.file);
  }
  const files = photos.map(({ file }) => file);
  assert.equal(new Set(files).size, files.length, 'a photo is reused');
});

test('demo contacts never point at a real number, and the palette matches the brief', () => {
  assert.equal(gym.demo, true);
  assert.equal(gym.contacts.whatsapp, '');
  assert.equal(gym.contacts.phone, '');
  assert.equal(getInquiry(gym).url, null);
  assert.deepEqual(
    [theme.red, theme.carbon, theme.canvas, theme['paper-line'], theme.white],
    ['#C6F536', '#171A18', '#F5F4EE', '#D9DDD4', '#FFFFFF'],
  );
});
