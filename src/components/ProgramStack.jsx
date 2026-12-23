import { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import Photo from './Photo.jsx';

// Training programs as cards that stack on top of each other while scrolling (desktop).
// Each card sticks a little lower than the one before; as the next card slides over it,
// the covered card shrinks and dims slightly (--cover goes from 0 to 1).
// On phones, and when motion is reduced, the cards are a normal list.
export default function ProgramStack({ programs, onAsk }) {
  const list = useRef(null);

  useEffect(() => {
    const stacked = window.matchMedia('(min-width: 900px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)');
    let frame = 0;

    function update() {
      frame = 0;
      const cards = [...list.current.children];
      cards.forEach((card, index) => {
        const next = cards[index + 1];
        let cover = 0;
        if (stacked.matches && next) {
          const top = card.getBoundingClientRect().top;
          const nextTop = next.getBoundingClientRect().top;
          cover = Math.min(Math.max(1 - (nextTop - top) / card.offsetHeight, 0), 1);
        }
        card.style.setProperty('--cover', cover.toFixed(3));
      });
    }
    function onScroll() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    stacked.addEventListener('change', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      stacked.removeEventListener('change', onScroll);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <ol className="program-stack" ref={list}>
      {programs.map((program, index) => (
        <li key={program.id} className={'program-card program-' + (index % 4)} style={{ '--i': index }}>
          <div className="program-photo reveal-clip"><Photo image={program} /></div>
          <div className="program-copy">
            <p className="program-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}<span>/{String(programs.length).padStart(2, '0')}</span></p>
            <h3>{program.title}</h3>
            <p>{program.description}</p>
            <button type="button" className="text-button" onClick={() => onAsk(program)}>
              Ask about {program.title.toLowerCase()} <ArrowUpRight size={17} aria-hidden="true" />
            </button>
          </div>
        </li>
      ))}
    </ol>
  );
}
