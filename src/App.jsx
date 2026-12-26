import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, CalendarClock, Clock3, Instagram, MapPin, Phone, Plus } from 'lucide-react';
import SiteHeader, { Wordmark } from './components/SiteHeader.jsx';
import TrainingSchedule, { Status } from './components/TrainingSchedule.jsx';
import InquiryDialog from './components/InquiryDialog.jsx';
import ProjectDialog from './components/ProjectDialog.jsx';
import ProgramStack from './components/ProgramStack.jsx';
import PulseLine from './components/PulseLine.jsx';
import Photo from './components/Photo.jsx';
import { gym } from './config/gym.js';
import { facilities } from './data/facilities.js';
import { schedule } from './data/schedule.js';
import { offers } from './data/offers.js';
import { gallery } from './data/gallery.js';
import { approach } from './data/approach.js';
import { highlights } from './data/highlights.js';
import { introPhotos } from './assets/decor.js';
import { formatTime, getGymStatus, weeklyHours } from './utils/openingHours.js';
import { getActiveOffers } from './utils/offers.js';
import { getInquiry, getWhatsAppUrl } from './utils/whatsapp.js';
import { getProjectInquiry } from './utils/projects.js';
import { getNextClass, weeklyClassCount } from './utils/classes.js';

// The large introduction sentence. Each word lights up as the section scrolls into view.
const introStatement = 'A training club for people who want to get stronger, move better and actually look forward to showing up.';

function money(value, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency', currency, maximumFractionDigits: Number.isInteger(value) ? 0 : 2,
  }).format(value);
}

const pad = (number) => String(number).padStart(2, '0');

function SectionLabel({ number, children }) {
  return <p className="section-label"><span>{pad(number)}</span>{children}</p>;
}

// Plan card styles this design supports (`variant` in src/data/offers.js → CSS class).
// The Customization Studio reads these names to offer the same choices in its editor.
const OFFER_VARIANTS = { ivory: 'plan-ivory', lime: 'plan-lime', dark: 'plan-dark' };

// A membership plan, using the master's offer fields.
function PlanCard({ offer, index, onChoose }) {
  const price = offer.price ?? offer.originalPrice;
  return (
    <article className={'plan-card ' + (OFFER_VARIANTS[offer.variant] ?? OFFER_VARIANTS.ivory) + ' reveal'} style={{ '--d': index }}>
      <div className="plan-photo"><Photo image={offer} /></div>
      <div className="plan-body">
        <h3>{offer.title}</h3>
        {price != null ? (
          <p className="plan-price">
            {offer.originalPrice != null && offer.price != null && <del>{money(offer.originalPrice, offer.currency)}</del>}
            <strong>{money(price, offer.currency)}</strong>
            {offer.label && <span>{offer.label}</span>}
          </p>
        ) : offer.label && <p className="plan-price"><span>{offer.label}</span></p>}
        <p className="plan-description">{offer.description}</p>
        <button type="button" className={'button ' + (offer.variant === 'lime' ? 'button-dark' : 'button-lime')} onClick={() => onChoose(offer)}
          aria-label={'Choose the ' + offer.title + ' plan'}>
          Choose {offer.title} <ArrowRight size={17} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}

// Reveals elements once as they scroll into view. Everything is shown at once when
// motion is reduced or IntersectionObserver is unavailable.
function useReveal() {
  useEffect(() => {
    const selector = '.reveal, .reveal-clip, .stagger, .draw';
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const show = (element) => element.classList.add('is-visible');
    if (reduce || !('IntersectionObserver' in window)) {
      document.querySelectorAll(selector).forEach(show);
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        show(entry.target);
        observer.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    const watch = () => document.querySelectorAll(selector).forEach((element) => {
      if (!element.classList.contains('is-visible')) observer.observe(element);
    });
    watch();
    const mutations = new MutationObserver(watch);
    mutations.observe(document.getElementById('main'), { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      mutations.disconnect();
    };
  }, []);
}

// Sets --progress (0 to 1) on an element while it travels up the screen, for
// scroll-linked effects in CSS. Stays at 1 when motion is reduced.
function useScrollProgress(ref, { start = 0.9, end = 0.35 } = {}) {
  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      element.style.setProperty('--progress', '1');
      return undefined;
    }
    let frame = 0;
    function update() {
      frame = 0;
      const top = element.getBoundingClientRect().top / window.innerHeight;
      const progress = Math.min(Math.max((start - top) / (start - end), 0), 1);
      element.style.setProperty('--progress', progress.toFixed(3));
    }
    function onScroll() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.cancelAnimationFrame(frame);
    };
  }, [ref, start, end]);
}

export default function App() {
  const [now, setNow] = useState(() => new Date());
  const [inquiry, setInquiry] = useState(null);
  const [openCoach, setOpenCoach] = useState(null);
  const [openPhoto, setOpenPhoto] = useState(null);

  const heroJoin = useRef(null);
  const statement = useRef(null);
  const introVisual = useRef(null);
  const [showMobileJoin, setShowMobileJoin] = useState(false);
  useReveal();
  useScrollProgress(statement, { start: 0.85, end: 0.3 });
  useScrollProgress(introVisual, { start: 1, end: 0 });

  useEffect(() => {
    if (!('IntersectionObserver' in window) || !heroJoin.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      setShowMobileJoin(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    observer.observe(heroJoin.current);
    return () => observer.disconnect();
  }, []);

  // Refresh the clock each second so the open/closed status and next class stay current.
  useEffect(() => {
    let timer;
    function tick() {
      const current = new Date();
      setNow(current);
      timer = window.setTimeout(tick, 1000 - current.getMilliseconds());
    }
    tick();
    return () => window.clearTimeout(timer);
  }, []);

  const status = getGymStatus(schedule, gym.timezone, now);
  const nextClass = gym.sections.schedule ? getNextClass(schedule, gym.timezone, now) : null;
  const classCount = weeklyClassCount(schedule);
  const plans = gym.sections.offers ? getActiveOffers(offers, gym.timezone, now) : [];
  // Gallery entries with a title are coach profiles; photo-only entries show the club.
  const coaches = gym.sections.gallery ? gallery.filter((entry) => entry.title) : [];
  const photos = gym.sections.gallery ? gallery.filter((entry) => !entry.title) : [];
  const showPrograms = gym.sections.facilities && facilities.length > 0;
  const showSteps = gym.sections.approach !== false && approach?.steps?.length > 0;
  const showHighlights = gym.sections.highlights !== false && highlights?.items?.length > 0;
  const joinLabel = 'Join ' + gym.name;

  const links = [
    { id: 'programs', label: 'Programs', visible: showPrograms },
    { id: 'coaches', label: gym.sectionTitles?.gallery ?? 'Coaches', visible: coaches.length > 0 },
    { id: 'schedule', label: 'Classes', visible: gym.sections.schedule },
    { id: 'membership', label: 'Membership', visible: plans.length > 0 },
    { id: 'club', label: 'The club', visible: photos.length > 0 },
    { id: 'contact', label: 'Contact', visible: true },
  ].filter(({ visible }) => visible);

  // Live businesses open WhatsApp directly; demos (and missing numbers) show a copyable preview.
  function showInquiry(draft, title) {
    if (draft.url) {
      window.open(draft.url, '_blank', 'noopener,noreferrer');
      return;
    }
    setInquiry({ ...draft, title });
  }

  const join = () => showInquiry(getInquiry(gym), joinLabel);
  const choosePlan = (offer) => showInquiry(getInquiry(gym, offer), 'Join: ' + offer.title);
  const askAboutProgram = (program) => showInquiry(
    getProjectInquiry(gym, program, { reference: 'Program', closing: 'I’m interested in this program.' }),
    'Ask about ' + program.title,
  );
  function bookCoach(coach) {
    setOpenCoach(null);
    showInquiry(
      getProjectInquiry(gym, coach, { reference: 'Coach', closing: 'I’d like to book a session with this coach.' }),
      'Train with ' + coach.title,
    );
  }

  const whatsappUrl = getWhatsAppUrl(gym);
  const contacts = [
    { label: 'WhatsApp', url: whatsappUrl },
    { label: 'Call ' + gym.contacts.phone, url: gym.contacts.phone && 'tel:' + gym.contacts.phone, icon: Phone },
    { label: 'Instagram', url: gym.contacts.instagram, icon: Instagram },
  ].filter(({ url }) => url);
  const sloganLines = gym.slogan.split('\n');
  const statementWords = introStatement.split(' ');
  let sectionNumber = 0;

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <SiteHeader gym={gym} links={links} onJoin={join} joinLabel={joinLabel} />
      <main id="main">
        <section id="home" className="hero" aria-labelledby="hero-title">
          <div className="shell hero-grid">
            <div className="hero-copy">
              <p className="hero-eyebrow"><span className="beat-dot" aria-hidden="true" /> Fitness &amp; training club · {gym.location}</p>
              <h1 id="hero-title">
                {sloganLines.map((line, index) => (
                  <span key={line} className={'hero-line' + (index === sloganLines.length - 1 ? ' hero-line-mark' : '')} style={{ '--line': index }}>
                    <span>{line}</span>
                  </span>
                ))}
              </h1>
              <p className="hero-description">{gym.description}</p>
              <div className="hero-actions">
                <button ref={heroJoin} type="button" className="button button-dark" onClick={join}>{joinLabel} <ArrowRight size={17} aria-hidden="true" /></button>
                {gym.sections.schedule && <a className="button button-outline" href="#schedule">See the class schedule</a>}
              </div>
              <ul className="hero-facts" aria-label="At a glance">
                {showPrograms && <li><strong>{facilities.length}</strong> training programs</li>}
                {gym.sections.schedule && classCount > 0 && <li><strong>{classCount}</strong> coached classes a week</li>}
                {gym.membership?.monthlyPrice != null && (
                  <li><strong>{money(gym.membership.monthlyPrice, gym.membership.currency)}</strong> a month to start</li>
                )}
              </ul>
            </div>

            <div className="hero-visual">
              <span className="hero-block" aria-hidden="true" />
              <div className="hero-photo"><Photo image={gym.hero} eager /></div>
              <div className="hero-live">
                <Status status={status} />
                {status.session ? (
                  <p><span>On now</span>{status.session.name}</p>
                ) : nextClass && (
                  <p><span>Next class · {nextClass.when} {formatTime(nextClass.session.start)}</span>{nextClass.session.name}</p>
                )}
                <PulseLine className="live-pulse" />
              </div>
            </div>
          </div>

          <PulseLine className="hero-pulse" beats={3} />
          {showPrograms && (
            <div className="ticker" aria-hidden="true">
              <div className="ticker-track">
                {[0, 1].map((copy) => (
                  <span key={copy}>{facilities.map((program) => <span key={program.id}>{program.title}<Plus size={22} strokeWidth={3} /></span>)}</span>
                ))}
              </div>
            </div>
          )}
        </section>

        <section id="about" className="section intro" aria-labelledby="intro-title">
          <div className="shell intro-grid">
            <div className="intro-copy">
              <SectionLabel number={++sectionNumber}>The club</SectionLabel>
              <h2 id="intro-title" ref={statement} className="intro-statement" style={{ '--n': statementWords.length }}>
                {statementWords.map((word, index) => (
                  <span key={index} style={{ '--w': index }}>{word} </span>
                ))}
              </h2>
              <p className="intro-text reveal">{gym.introduction}</p>
              {coaches.length > 0 && <a className="text-link reveal" href="#coaches">Meet the coaches <ArrowRight size={17} aria-hidden="true" /></a>}
            </div>
            <div className="intro-visual" ref={introVisual}>
              <div className="intro-main reveal-clip"><Photo image={introPhotos.main} /></div>
              <div className="intro-detail reveal-clip"><Photo image={introPhotos.detail} /></div>
              <PulseLine className="intro-pulse draw" />
            </div>
          </div>
        </section>

        {showPrograms && (
          <section id="programs" className="section programs" aria-labelledby="programs-title">
            <div className="shell">
              <div className="section-head programs-head reveal">
                <div>
                  <SectionLabel number={++sectionNumber}>{gym.sectionTitles?.facilities ?? 'Training programs'}</SectionLabel>
                  <h2 id="programs-title">Find the way <em>you</em> like to train.</h2>
                </div>
                <p>Every membership includes the gym floor. Add classes or a personal coach when you are ready.</p>
              </div>
              <ProgramStack programs={facilities} onAsk={askAboutProgram} />
            </div>
          </section>
        )}

        {coaches.length > 0 && (
          <section id="coaches" className="section coaches" aria-labelledby="coaches-title">
            <div className="shell">
              <div className="section-head reveal">
                <div>
                  <SectionLabel number={++sectionNumber}>{gym.sectionTitles?.gallery ?? 'Coaches'}</SectionLabel>
                  <h2 id="coaches-title">Coached by people who <em>know your name</em>.</h2>
                </div>
                <p>Every coach has a specialty, and all of them work the floor. Open a profile to see who might suit you.</p>
              </div>
              <ul className="coach-grid stagger">
                {coaches.map((coach, index) => (
                  <li key={coach.id} className="coach" style={{ '--d': index }}>
                    <button type="button" className="coach-button" aria-haspopup="dialog" onClick={() => setOpenCoach(index)}>
                      <span className="coach-photo"><Photo image={coach} /></span>
                      <span className="coach-type">{coach.type}</span>
                      <span className="coach-caption">
                        <span className="coach-name">{coach.title}</span>
                        {coach.location && <span className="coach-location">{coach.location}</span>}
                        <span className="coach-more">View profile <ArrowUpRight size={16} aria-hidden="true" /></span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {gym.sections.schedule && (
          <TrainingSchedule schedule={schedule} status={status} timezone={gym.timezone} now={now}
            label={<SectionLabel number={++sectionNumber}>Classes</SectionLabel>} />
        )}

        {plans.length > 0 && (
          <section id="membership" className="section membership" aria-labelledby="membership-title">
            <div className="shell">
              <div className="section-head reveal">
                <div>
                  <SectionLabel number={++sectionNumber}>Membership</SectionLabel>
                  <h2 id="membership-title">Pick a plan. <em>Start this week.</em></h2>
                </div>
                <p>
                  {gym.membership?.monthlyPrice != null && <>Membership starts at <strong>{money(gym.membership.monthlyPrice, gym.membership.currency)} a month</strong>. </>}
                  Every plan begins with a movement assessment and a starter program.
                </p>
              </div>
              <div className="plan-grid">
                {plans.map((offer, index) => <PlanCard key={offer.id} offer={offer} index={index} onChoose={choosePlan} />)}
              </div>
            </div>
          </section>
        )}

        {photos.length > 0 && (
          <section id="club" className="section club" aria-labelledby="club-title">
            <div className="shell">
              <div className="section-head reveal">
                <div>
                  <SectionLabel number={++sectionNumber}>The space</SectionLabel>
                  <h2 id="club-title">Inside <em>{gym.name}</em>.</h2>
                </div>
                <p>A daylight training floor, a turf lane, a separate studio and changing rooms. Tap a photo to see it larger.</p>
              </div>
              <ul className="club-grid">
                {photos.map((photo, index) => (
                  <li key={photo.id} className={'club-tile tile-' + (index % 8) + ' reveal-clip'} style={{ '--d': index % 4 }}>
                    <button type="button" className="club-button" aria-haspopup="dialog" aria-label={'Open photo: ' + photo.alt} onClick={() => setOpenPhoto(index)}>
                      <Photo image={photo} />
                      <span className="club-caption" aria-hidden="true">{photo.alt}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {showHighlights && (
          <section id="why" className="section why" aria-labelledby="why-title">
            <div className="shell why-grid">
              <div className="why-aside">
                <div className="reveal">
                  <SectionLabel number={++sectionNumber}>Why us</SectionLabel>
                  <h2 id="why-title">{highlights.title}</h2>
                </div>
                {highlights.file && <div className="why-photo reveal-clip"><Photo image={highlights} /></div>}
              </div>
              <ol className="why-list">
                {highlights.items.map((item, index) => (
                  <li key={item.id} className="why-item reveal" style={{ '--d': index }}>
                    <span className="why-number" aria-hidden="true">{pad(index + 1)}</span>
                    <div>
                      <h3>{item.title}</h3>
                      <p>{item.description}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}

        <section id="join" className="section join" aria-labelledby="join-title">
          <div className="shell">
            <div className="join-head reveal">
              <SectionLabel number={++sectionNumber}>{showSteps ? approach.title : 'Join'}</SectionLabel>
              <h2 id="join-title">{showSteps ? approach.statement : 'Ready when you are.'}</h2>
            </div>
            {showSteps && (
              <div className="steps draw">
                <PulseLine className="steps-pulse" beats={2} />
                <ol className="step-list">
                  {approach.steps.map((step, index) => (
                    <li key={step.id} style={{ '--d': index }}>
                      <span className="step-number" aria-hidden="true">{index + 1}</span>
                      <h3>{step.title}</h3>
                      <p>{step.description}</p>
                    </li>
                  ))}
                </ol>
              </div>
            )}
            <div className="join-cta reveal">
              <div>
                <h3>Come in for a look around.</h3>
                <p>Tell us when suits you and what you want from training. We reply with a time for your visit and assessment.</p>
              </div>
              <div className="join-actions">
                <button type="button" className="button button-lime" onClick={join}>{joinLabel} <ArrowRight size={17} aria-hidden="true" /></button>
                {gym.sections.schedule && <a className="button button-ghost" href="#schedule"><CalendarClock size={17} aria-hidden="true" /> Class schedule</a>}
              </div>
            </div>
          </div>
        </section>

        <section id="contact" className="section contact" aria-labelledby="contact-title">
          <div className="shell contact-grid">
            <div className="contact-head reveal">
              <SectionLabel number={++sectionNumber}>Visit</SectionLabel>
              <h2 id="contact-title">Come and <em>train with us</em>.</h2>
              <p className="contact-line"><MapPin size={18} aria-hidden="true" /> {gym.address}</p>
              <p className="contact-status"><Status status={status} /></p>
              {gym.contacts.directions && (
                <a className="button button-lime" href={gym.contacts.directions} target="_blank" rel="noopener noreferrer">
                  Get directions <ArrowUpRight size={17} aria-hidden="true" />
                </a>
              )}
            </div>
            <div className="contact-card reveal">
              <h3><Clock3 size={18} aria-hidden="true" /> Opening hours</h3>
              <dl className="contact-hours" aria-label="Opening hours">
                {weeklyHours(schedule).map((group) => (
                  <div key={group.id}><dt>{group.label}</dt><dd>{group.text}</dd></div>
                ))}
              </dl>
              {contacts.length > 0 ? (
                <div className="contact-links">{contacts.map(({ label, url, icon: Icon }) => (
                  <a key={label} href={url}>{Icon && <Icon size={16} aria-hidden="true" />}{label}</a>
                ))}</div>
              ) : (
                <button type="button" className="text-button" onClick={join}>Send us a message <ArrowUpRight size={17} aria-hidden="true" /></button>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="shell">
          <div className="footer-brand draw" aria-hidden="true">
            <span>{gym.name}</span>
            <PulseLine className="footer-pulse" beats={2} />
          </div>
          <div className="footer-top">
            <a className="wordmark" href="#home" aria-label={gym.name + ' home'}><Wordmark gym={gym} /></a>
            <nav aria-label="Footer navigation">{links.map(({ id, label }) => <a key={id} href={'#' + id}>{label}</a>)}</nav>
          </div>
          {contacts.length > 0 && <div className="contact-links footer-contacts">{contacts.map(({ label, url }) => <a key={label} href={url}>{label}</a>)}</div>}
          <div className="footer-bottom">
            <span>© {now.getFullYear()} {gym.name} · {gym.address}</span>
            <span>{gym.demo && gym.name + ' is a fictional club. '}Website concept by Safhatech</span>
          </div>
        </div>
      </footer>

      {showMobileJoin && (
        <div className="mobile-action">
          <button className="button button-lime" type="button" onClick={join}>{joinLabel} <ArrowRight size={17} aria-hidden="true" /></button>
        </div>
      )}

      {openCoach !== null && (
        <ProjectDialog projects={coaches} index={openCoach} onNavigate={setOpenCoach}
          onClose={() => setOpenCoach(null)} onInquire={bookCoach} />
      )}
      {openPhoto !== null && (
        <ProjectDialog projects={photos} index={openPhoto} onNavigate={setOpenPhoto}
          onClose={() => setOpenPhoto(null)} noun="photo" />
      )}
      {inquiry && <InquiryDialog name={gym.name} demo={gym.demo} inquiry={inquiry} onClose={() => setInquiry(null)} />}
    </>
  );
}
