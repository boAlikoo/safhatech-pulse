# PULSE — Fitness & Training Club

A one-page Business Website demo for PULSE, a fictional fitness and training club in Badaro, Beirut, Lebanon. All names, coaches, programs, classes, plans, prices, addresses and descriptions are demonstration content.

It is built on the Safhatech Business Website master (`Products/Gym-Landing-Page`, also used by Iron District, NORTHLINE, APEX and PLAYGROUND). It uses the same files, field names and logic, with a new visual design. **No data fields were added.**

It reuses the optional additions already approved for NORTHLINE and APEX:

- **Detail fields on gallery entries:** `title`, `type`, `location` and `description`.
  - Entries *with* a title become coach profiles: `title` is the name, `type` the specialty, `location` where they coach, and `description` a short bio.
  - Entries *without* one are plain club photos, which is how the master shows its gallery.
- **`src/data/approach.js`:** used here for "Your first week".
- **`src/data/highlights.js`:** used here for "Why train at PULSE".
- **`src/utils/projects.js`:** inquiry wording for coaches and programs, using the optional `reference` and `closing` options added for PLAYGROUND. The default wording is unchanged.

Small presentation additions that exist only in this copy:

- `src/utils/classes.js`: counts the weekly classes, gives a class's length, and finds the next class in club time;
- `src/assets/decor.js`: the two intro photos;
- the components `PulseLine.jsx` (the drawn heartbeat line) and `ProgramStack.jsx` (the stacking program cards).

## How the master's data is used

| Section | Data |
| --- | --- |
| Training programs | `facilities.js` |
| Coaches | `gallery.js` entries with a `title` |
| Class schedule | `schedule.js` (opening hours and timed classes) |
| Membership plans | `offers.js`. `label` is the billing line, `variant` the card style; `gym.membership.monthlyPrice` is the "starts at" price |
| Inside PULSE (club photos) | `gallery.js` entries without a `title` |
| Why train at PULSE | `highlights.js` |
| Your first week (join) | `approach.js` |
| Contact and inquiries | `gym.js` contacts, address, inquiry text and `demo` flag |

## Run locally

From this directory, with Node.js 22 LTS or newer:

```sh
npm ci
npm run dev
```

Before handover, run:

```sh
npm test
npm run lint
npm run build
npm run preview
```

The stack is React, JavaScript, Vite, Tailwind CSS and Lucide React. There is no backend and there are no environment variables. The static build is written to `dist/`. On Windows, Vite keeps its dependency cache in the system temp folder to avoid a Desktop rename issue.

## What the page includes

- **Header:**
  - a solid ivory bar with the wordmark (with its small heartbeat mark), section links and a "Join PULSE" button;
  - a thin lime scroll-progress bar;
  - on phones and tablets, a full-screen menu that closes with Escape and returns focus to the menu button.
- **Hero:**
  - the slogan "Stronger, every week." on stacked lines, the last one on a lime mark;
  - "Join PULSE" and "See the class schedule";
  - three facts taken from the data: the number of programs, the number of classes a week, and the starting monthly price;
  - a photo with a live card showing open/closed status and the current or next class, in Beirut time;
  - a drawn heartbeat line and a slow ticker of program names.
- **Club introduction:** a large statement whose words fill in as you scroll, the introduction text, a "Meet the coaches" link and two overlapping photos.
- **Training programs:**
  - four program cards, each with an "Ask about …" inquiry;
  - on large screens (900 px wide and 640 px tall or more), the cards stack on top of each other as the page scrolls;
  - on smaller screens and with reduced motion, they form a normal list.
- **Coaches:**
  - four coach profiles;
  - each opens a dialog with the photo, specialty, coaching area and bio;
  - the dialog has Previous/Next buttons (arrow keys also work) and "Book a session with this coach".
- **Class schedule:**
  - a day strip showing the number of classes on each day;
  - the selected day's gym floor hours and classes, each with its time and length;
  - the class running now is marked, and today's finished classes are dimmed.
- **Membership plans:** three plan cards (Essential, Unlimited, Coached), each with a photo, price, billing line and a "Choose" button that opens a plan inquiry.
- **Inside PULSE:** eight club photos in a bento grid. Each opens a photo lightbox with Previous/Next.
- **Why train at PULSE:** four concrete reasons beside a sticky photo. It contains no statistics, ratings or testimonials.
- **Your first week:** a lime section with four steps joined by a heartbeat line, and "Join PULSE" / "Class schedule" buttons.
- **Contact:** the address, live status, a Google Maps directions link and a card with the opening hours. Contact links appear when they are filled in.
- **Footer:** large PULSE lettering with a drawn line, links, and a note that the club is fictional.
- **Phones:** a "Join PULSE" bar appears once the hero button has scrolled away.
- **Inquiries:**
  - while `demo: true`, every join, plan, program and coach button opens a preview with a copyable message, and nothing is sent or booked;
  - with `demo: false` and a valid WhatsApp number, the same buttons open a WhatsApp draft.

### Motion

The page uses these animations:
- headline line-ups and the hero photo unveil;
- drawn heartbeat lines;
- scroll reveals and photo unveils;
- the scroll-linked intro words and photo parallax;
- the stacking program cards;
- the program ticker.

They use transforms, opacity and clip-path. With the operating system's reduced-motion setting, they are all switched off:
- everything is visible immediately;
- the ticker stops;
- the program cards become a normal list.

### Language

The page is English only, like the Business Website master. There is no Arabic or right-to-left version. Adding one would be a separate, approved change.

## Folder structure

| Path | Contents |
| --- | --- |
| `src/config/gym.js` | Club name, slogan, contacts, inquiry text, starting price, section titles and visibility |
| `src/config/theme.js` | Colours and fonts |
| `src/data/` | Programs (`facilities.js`), coaches and club photos (`gallery.js`), plans (`offers.js`), first week (`approach.js`), reasons (`highlights.js`), hours and classes (`schedule.js`) |
| `src/assets/decor.js` | The two intro photos |
| `src/assets/images/` | Local WebP photos |
| `src/components/` | Header, program stack, pulse line, schedule, coach/photo dialog, inquiry dialog and photo components |
| `src/utils/` | Opening hours, offers, WhatsApp, coach/program inquiry and class helpers |
| `tests/` | `gym.test.js` from the master, plus `pulse.test.js` for this demo's data and rules |

See the [Customization Guide](./CUSTOMIZATION_GUIDE.md) for editing each file.

## Deployment

The project is a static Vite site that runs on its own. Its source is in the public repository https://github.com/boAlikoo/safhatech-pulse (branch `main`), whose root is this `Source-Code` folder. It is deployed on Vercel at https://safhatech-pulse.vercel.app/.

1. To deploy a copy, import that repository into Vercel or another static host.
2. On Vercel (or any static host), use the Vite preset with:
   - install command `npm ci`;
   - build command `npm run build`;
   - output directory `dist`.

   No environment variables are needed.
3. The page has no client-side routes, so no rewrite rules are needed.
4. After publishing, add an absolute `og:image` URL in `index.html` if a share image is wanted.
5. Check the live page on a phone.

Publishing and deployment need the founder's approval.

## Photography

All photos come from Pexels and are free for commercial use under the [Pexels License](https://www.pexels.com/license/). Attribution is not required, but it is given below.

How they were prepared and what they show:

- They were downloaded from the Pexels image CDN, then cropped and resized locally to WebP.
- They illustrate a fictional club. They are **not** photos of PULSE or of any real Beirut business.
- The changing-room photo comes from a hotel gym.
- Photos with visible brand logos were rejected.
- For a real club, replace all photos with the client's own photography and get consent from anyone recognisable. This applies especially to the coach portraits, which must show the real coaches.

| File | Used for | Pexels photo | Photographer |
| --- | --- | --- | --- |
| `hero.webp` | Hero | 39219675 | Vitaly Gariev |
| `intro-lift.webp` | Intro, main photo | 40279394 | Uiliam Nörnberg |
| `intro-detail.webp` | Intro, detail photo | 11513151 | Frank Schrader |
| `program-strength.webp` | Strength Training | 3926636 | Andrea Piacquadio |
| `program-personal.webp` | Personal Training | 39219660 | Vitaly Gariev |
| `program-functional.webp` | Functional Fitness | 4976935 | Abdulrhman Alkady |
| `program-group.webp` | Group Classes | 27433192 | Vitor Diniz |
| `coach-karim.webp` | Coach (cropped) | 39219674 | Vitaly Gariev |
| `coach-rana.webp` | Coach (cropped) | 6922177 | Kampus Production |
| `coach-samuel.webp` | Coach (cropped) | 6740314 | Mikhail Nilov |
| `coach-maya.webp` | Coach | 4853876 | Ketut Subiyanto |
| `club-floor.webp` | Club photo | 7031705 | Max Vakhtbovych |
| `club-turf.webp` | Club photo | 33966785 | WooM Fitness |
| `club-sled.webp` | Club photo | 15679568 | TSquared Lab |
| `club-ropes.webp` | Club photo | 7371360 | Zennis Se |
| `club-studio.webp` | Club photo | 6339326 | Pavel Danilyuk |
| `club-dumbbells.webp` | Club photo | 3916766 | Andrea Piacquadio |
| `club-adaptive.webp` | Club photo | 5878672 | Antoni Shkraba |
| `club-lockers.webp` | Club photo | 34201254 | Opal Hotel |
| `plan-essential.webp` | Essential plan | 3931370 | Andrea Piacquadio |
| `plan-unlimited.webp` | Unlimited plan | 4944429 | Anastasia Shuraeva |
| `plan-coached.webp` | Coached plan | 32830368 | TSquared Lab |
| `why.webp` | Why train at PULSE | 39219677 | Vitaly Gariev |

To find a source photo, open `https://www.pexels.com/photo/<number>/`.

The fonts, Bricolage Grotesque and Manrope, load from Google Fonts under the SIL Open Font License.

The design brief is in `../Design-References/DESIGN_BRIEF.md` and is not part of the app.
