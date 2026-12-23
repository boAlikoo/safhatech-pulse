import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';

// The wordmark: the gym's logo file, or its name followed by a small heartbeat mark.
export function Wordmark({ gym }) {
  if (gym.logo) return <img src={gym.logo} alt={gym.name} />;
  return (
    <>
      {gym.name}
      <svg className="wordmark-beat" viewBox="0 0 40 20" aria-hidden="true" focusable="false">
        <path d="M0 10 H12 L15 10 L18 2 L22 18 L25 6 L27 10 H40" />
      </svg>
    </>
  );
}

// Transparent over the hero, solid once the page scrolls or the menu opens.
// Also draws the thin lime progress bar that tracks how far the page has scrolled.
export default function SiteHeader({ gym, links, onJoin, joinLabel }) {
  const [expanded, setExpanded] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggle = useRef(null);
  const navigation = useRef(null);
  const progress = useRef(null);

  useEffect(() => {
    if (expanded) navigation.current?.querySelector('a')?.focus();
  }, [expanded]);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1120px)');
    function closeDesktop(event) {
      if (event.matches) setExpanded(false);
    }
    desktop.addEventListener('change', closeDesktop);
    return () => desktop.removeEventListener('change', closeDesktop);
  }, []);

  useEffect(() => {
    let frame = 0;
    function update() {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(window.scrollY > 40);
      if (progress.current) progress.current.style.transform = `scaleX(${max > 0 ? Math.min(window.scrollY / max, 1) : 0})`;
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
  }, []);

  function onKeyDown(event) {
    if (event.key === 'Escape' && expanded) {
      setExpanded(false);
      toggle.current?.focus();
    }
  }

  return (
    <header className={'site-header' + (scrolled || expanded ? ' is-solid' : '') + (expanded ? ' is-open' : '')} onKeyDown={onKeyDown}>
      <div className="shell header-inner">
        <a href="#home" className="wordmark" onClick={() => setExpanded(false)} aria-label={gym.name + ' home'}>
          <Wordmark gym={gym} />
        </a>
        <nav ref={navigation} id="site-navigation" className={'site-nav' + (expanded ? ' is-expanded' : '')} aria-label="Main navigation">
          {links.map(({ id, label }, index) => (
            <a href={'#' + id} key={id} onClick={() => setExpanded(false)} style={{ '--i': index }}>{label}</a>
          ))}
        </nav>
        <div className="header-actions">
          <button className="button button-lime header-join" type="button" onClick={() => { setExpanded(false); onJoin(); }}>{joinLabel}</button>
          <button className="menu-toggle" type="button" ref={toggle} aria-expanded={expanded} aria-controls="site-navigation"
            aria-label={expanded ? 'Close navigation' : 'Open navigation'} onClick={() => setExpanded(!expanded)}>
            {expanded ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </div>
      <span className="scroll-progress" ref={progress} aria-hidden="true" />
    </header>
  );
}
