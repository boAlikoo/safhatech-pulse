# Customize PULSE

Copy this `Source-Code/` folder for each client. Paths below are relative to it.

The data files keep the Business Website master's names (`gym`, `facilities`, `gallery`, `offers` and so on) so content can move between designs. In this design:

- `facilities` means training programs;
- `gallery` holds both the coach profiles and the club photos;
- `offers` means membership plans;
- `schedule` sessions are the coached group classes.

| Edit for each client | What belongs there |
| --- | --- |
| `src/config/gym.js` | Club ID, name, logo, slogan, description, introduction, location, address, timezone, hero photo, contacts, inquiry text, starting price, section titles and section visibility |
| `src/config/theme.js` | Colours and fonts |
| `src/data/facilities.js` | Training programs |
| `src/data/gallery.js` | Coach profiles and club photos |
| `src/data/offers.js` | Membership plans |
| `src/data/approach.js` | "Your first week" statement and steps |
| `src/data/highlights.js` | "Why train" reasons and photo |
| `src/data/schedule.js` | Opening hours and group classes |
| `src/assets/decor.js` | The two intro photos |
| `src/assets/images/` | Local photos, referenced by file name |
| `public/favicon.svg`, `index.html` | Favicon, page title, description, share tags and font imports |

The layout lives in `src/App.jsx`, `src/components/` and `src/index.css`. Routine changes only need the files in the table, except for the design headings listed in section 10.

## 1. Identity and hero

```js
id: 'pulse',
name: 'PULSE',
logo: '',                          // or '/logo.svg' placed in public/
slogan: 'Stronger,\nevery week.',  // \n starts a new line; the last line sits on a lime mark
description: 'Strength training, personal coaching…',   // hero paragraph
introduction: 'PULSE is a training club in Badaro…',     // text under the intro statement
location: 'Beirut, LB',            // shown in the hero eyebrow
address: 'Badaro Street, Badaro, Beirut, Lebanon',
timezone: 'Asia/Beirut',
hero: { file: 'hero.webp', alt: 'Describe the photo' },
membership: { monthlyPrice: 45, currency: 'USD' },   // the "starts at" price, or null
sectionTitles: { facilities: 'Training programs', gallery: 'Coaches' },
sections: { facilities: true, schedule: true, offers: true, gallery: true, approach: true, highlights: true },
```

- **Logo:** a blank `logo` shows the name as a wordmark with a small heartbeat mark.
- **Starting price:** `membership.monthlyPrice` appears in the hero facts and above the plans. Keep it equal to the cheapest plan; a test checks this. Set `monthlyPrice: null` (keep the `membership` object) to hide both.
- **Section flags:** set a flag to `false` to hide that section and its menu link.
- **`gallery` flag:** hides both the coaches and the club photos.
- **`schedule: false`:** hides the class schedule, the "classes a week" hero fact, the next-class line in the hero card and the "Class schedule" buttons. The live open/closed status and the contact card's opening hours remain.
- **`approach: false`, or no steps:** the join section keeps its buttons under the heading "Ready when you are."
- **Hero photo:** a bright, landscape photo of coaching on the floor, about 1600 px wide. The live card covers its lower corner, so keep the main subject in the upper two-thirds.

## 2. Colours and fonts

Colours live in `src/config/theme.js` and become `--gym-<key>` CSS variables. The key names come from the master, so `red` is the accent slot. It holds lime here.

| Key | PULSE value | Used for |
| --- | --- | --- |
| `carbon` | `#171A18` deep charcoal | Text, the programs, contact and footer sections |
| `graphite` | `#222622` | Raised panels on charcoal |
| `canvas` | `#F5F4EE` warm ivory | Main page background |
| `red` | `#C6F536` electric lime | Buttons, highlights, live markers, the join section |
| `red-dark` | `#B2E01F` | Lime hover |
| `white` | `#FFFFFF` | Cards and the schedule board |
| `muted` | `#AEB4AB` | Secondary text on charcoal |
| `ink-muted` | `#535A52` | Secondary text on ivory, white and grey |
| `line` | `#30352F` | Rules on charcoal |
| `paper-line` | `#D9DDD4` soft grey | Rules, chips and the schedule section |
| `green` | `#7EE08F` | The "open now" dot |

- **Lime is never text on a light background:** it is too pale to read there. Use it as a fill, behind charcoal text.
- **Contrast:** after changing colours, check contrast again, for example with Lighthouse. The demo scores 100 for accessibility.
- **Fonts:** `display` (Bricolage Grotesque) and `body` (Manrope) are set in `theme.js`. They load from Google Fonts in `index.html`; change both places together.
- **Other colour uses:** the program card colours (ivory, lime, white, grey) and a few tints are written in `src/index.css` as `--ivory`, `--lime`, `--grey` and `--ink` at the top of the file.

## 3. Training programs

In `src/data/facilities.js`, each program needs a unique `id`, `title`, `description`, a local photo `file` and `alt` text.

- The cards cycle through four colours in order: ivory, lime, white, grey.
- The card number shows "01 /04" and so on, so any number of programs works. Four to six read best in the stacking effect.
- Each card's "Ask about …" button opens an inquiry that starts with `Program: <title>`.
- The program titles also run in the hero ticker.

## 4. Coaches and club photos

Both live in `src/data/gallery.js`. **An entry with a `title` is a coach; an entry without one is a club photo.**

```js
// Coach
{
  id: 'karim-nassar', file: 'coach-karim.webp', alt: 'Describe the photo',
  title: 'Karim Nassar',          // name
  type: 'Strength',               // specialty
  location: 'Strength floor',     // where they coach
  description: 'Short bio…',
},
// Club photo
{ id: 'club-floor', file: 'club-floor.webp', alt: 'Describe the photo' },
```

- **Coaches:** use the real coaches' names, photos and bios, with their permission. The dialog's "Book a session with this coach" button opens an inquiry that starts with `Coach: <name>`.
- **Coach photos:** portrait, 4:5, about 800 × 1000 px, with the face in the upper half.
- **Club photos:** the bento grid repeats its layout every eight photos, so eight looks best. Six or more still work. Each photo opens a lightbox with its alt text as the caption, so write full, descriptive alt text.

## 5. Membership plans

In `src/data/offers.js`:

```js
{
  id: 'unlimited', title: 'Unlimited',
  description: 'Everything in Essential, plus every group class…',
  label: 'per month · gym and all classes',   // the billing line under the price
  price: 65, currency: 'USD',
  active: true,
  variant: 'lime',                            // 'ivory', 'lime' or 'dark' (see OFFER_VARIANTS in src/App.jsx)
  file: 'plan-unlimited.webp', alt: 'Describe the photo',
  inquiry: 'Hello PULSE, I’d like to join on the Unlimited plan.',
},
```

- **Card style:** `variant: 'lime'` raises the card on desktop. Use it for one plan only.
- **Price:** with `price: null` (and no `originalPrice`), the card shows only the `label`, for example "Price on request". An `originalPrice` next to a `price` shows as a crossed-out price; leave it out unless there is a real discount.
- **Hiding a plan:** set `active: false`. The master's `starts` and `expires` dates also work for time-limited offers.
- **Starting price:** update `gym.membership.monthlyPrice` when the cheapest plan changes.
- **Honest prices:** the demo prices are fictional. Use the client's real prices, and do not invent discounts.

## 6. Your first week

`src/data/approach.js` sets the join section:

```js
export const approach = {
  title: 'Your first week',                       // the small section label
  statement: 'Your first week, planned with you.', // the heading
  steps: [{ id: 'visit', title: 'Book a visit', description: '…' }],
};
```

Four steps fit the layout best. The heartbeat line runs along them on wide screens.

## 7. Why train

`src/data/highlights.js`:

```js
export const highlights = {
  title: 'Why train at PULSE',
  file: 'why.webp', alt: 'Describe the photo',   // optional sticky photo
  items: [{ id: 'coached-floor', title: 'A coach on the floor', description: '…' }],
};
```

- **Hiding it:** set `sections.highlights: false` or leave `items` empty.
- **Honest claims:** write reasons the client can actually back up. Do not add member numbers, percentages, ratings, awards or testimonials unless the client gives real, verifiable ones. An automated test rejects number claims such as `95%` or `500+` in the demo.

## 8. Opening hours and classes

In `src/data/schedule.js`, index 0 is Sunday and 6 is Saturday. Use `null` for a closed day and 24-hour times.

```js
const mondayWednesday = {
  opens: '06:00', closes: '22:00',           // gym floor hours
  sessions: [
    { id: 'morning-conditioning', name: 'Morning Conditioning', start: '07:00', end: '07:45', description: '…' },
  ],
};
```

- **What sessions mean here:** `sessions` are the coached studio classes. The gym floor is open for the whole of `opens`–`closes`.
- **Rules:** classes must not overlap and must sit inside the day's hours. The master's tests check this.
- **Automatic values:** class lengths ("45 min"), the class count per day and the "classes a week" hero fact are calculated from the times.
- **Timezone:** `timezone` in `gym.js` drives the live status, the next class in the hero card, the "Now" class and the dimming of finished classes.
- **No classes:** a day can leave `sessions` empty. It then shows "Open gym only" with its hours. A `null` day shows "No classes" and that the club is closed.

## 9. Contacts and inquiries

Keep `demo: true` for the portfolio copy. Every join, plan, program and coach button then opens a preview with a copyable message, and nothing is sent or booked.

For a real client:

1. Set `demo: false`.
2. Enter the verified WhatsApp number with its country code, plus the other links:

   ```js
   contacts: {
     whatsapp: '',   // e.g. '+961 70 000 000' (the client's verified number)
     phone: '',      // public number with country code
     instagram: '',  // full HTTPS profile URL
     directions: '', // full HTTPS Google Maps link
   },
   inquiry: 'Hello PULSE, I’d like to know more about joining the club.',
   ```

3. The visitor still chooses whether to send the WhatsApp draft. Blank contact fields are hidden.

The footer sentence "PULSE is a fictional club." appears only while `demo` is `true`.

## 10. Design copy in `App.jsx` and `decor.js`

These short lines are part of the design and are written directly in `src/App.jsx`. Change them there when the brand changes:

- **Hero:**
  - the eyebrow "Fitness & training club" (the location after it comes from `gym.js`);
  - the button labels "Join PULSE" and "See the class schedule".
- **Introduction:** `introStatement`, the large sentence whose words fill in on scroll.
- **Section headings:**
  - "Find the way *you* like to train."
  - "Coached by people who *know your name*."
  - "Pick a plan. *Start this week.*"
  - "Inside *PULSE*."
  - "Come in for a look around." (in the join section)
  - "Come and *train with us*."
- **Section labels:** "The club", "Classes", "Membership", "The space", "Why us" and "Visit".
- **Text:** the short intro paragraphs under the programs, coaches and club photo headings, and the join paragraph.

`src/assets/decor.js` lists the two intro photos (`main` and `detail`). They are not business data, but they should still show the client's own club.

## 11. Photos

- Save photos as WebP in `src/assets/images/` and keep each under roughly 200 KB.
- Use these sizes:

  | Photo | Size |
  | --- | --- |
  | Hero | about 1600 px wide |
  | Club floor, why | about 1400 px wide |
  | Programs, club photos | about 1200 × 900 px (portrait club photos about 1000 × 1200 px) |
  | Coaches | 800 × 1000 px (4:5) |
  | Plans | about 900 × 680 px |
  | Intro photos | about 900 × 1120 px (main) and 1000 × 760 px (detail) |

- Bright, daylight photos of real coaching suit this design best.
- Write alt text that describes what is in the photo.
- Use only photos the client has permission to publish, and get consent from recognisable people.
- Avoid visible brand logos on clothing and equipment.
- The demo's photo sources and credits are listed in `README.md`.

## 12. Check before handover

1. Run `npm ci`, `npm test`, `npm run lint` and `npm run build`.
2. Run `npm run preview` and check:
   - phone (about 390 px), tablet (about 768 px) and desktop widths;
   - the mobile menu and the Escape key;
   - the stacking program cards on desktop, and the plain list on phones;
   - each program's "Ask about" button and each plan's "Choose" button;
   - the coach dialog with Previous/Next and "Book a session with this coach";
   - the inquiry preview, or the WhatsApp draft recipient for a live client;
   - the day strip and today's classes in the schedule;
   - the club photo lightbox;
   - the directions link;
   - the page with reduced motion turned on in the operating system.
