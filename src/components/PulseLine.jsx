// The PULSE heartbeat line: a flat line with one heartbeat spike. CSS draws it in
// (stroke-dashoffset) when its parent gets the `is-visible` class, or right away with `animate`.
// `beats` repeats the spike for longer lines.
export default function PulseLine({ className = '', beats = 1 }) {
  const width = 600 * beats;
  let path = 'M0 40';
  for (let beat = 0; beat < beats; beat++) {
    const x = beat * 600;
    path += ` H${x + 250} L${x + 268} 40 L${x + 282} 12 L${x + 298} 70 L${x + 314} 24 L${x + 326} 40`;
  }
  path += ` H${width}`;
  return (
    <svg className={'pulse-line ' + className} viewBox={`0 0 ${width} 80`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d={path} pathLength="1" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
