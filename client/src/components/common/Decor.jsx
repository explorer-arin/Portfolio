// Small hand-drawn style decorations. All are purely decorative (aria-hidden)
// and take their colour from the surrounding text colour via `currentColor`.

const stroke = { stroke: '#2B2A33', strokeWidth: 1.6, strokeLinejoin: 'round' }

/** Four-point sparkle. */
export function Sparkle({ className = '', style }) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true" focusable="false">
      <path d="M12 1 C13 8 16 11 23 12 C16 13 13 16 12 23 C11 16 8 13 1 12 C8 11 11 8 12 1Z" fill="currentColor" {...stroke} />
    </svg>
  )
}

/** Five-point star. */
export function Star({ className = '', style }) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true" focusable="false">
      <path d="M12 2.5 14.6 9 21.5 9.5 16.2 14 17.9 21 12 17.3 6.1 21 7.8 14 2.5 9.5 9.4 9Z" fill="currentColor" {...stroke} />
    </svg>
  )
}

const HEART = ['.XX...XX.', 'XXXX.XXXX', 'XXXXXXXXX', 'XXXXXXXXX', '.XXXXXXX.', '..XXXXX..', '...XXX...', '....X....']

/** 9x8 pixel heart. */
export function PixelHeart({ className = '', style }) {
  return (
    <svg viewBox="0 0 9 8" className={className} style={style} aria-hidden="true" focusable="false" shapeRendering="crispEdges">
      {HEART.flatMap((row, y) =>
        [...row].map((c, x) => (c === 'X' ? <rect key={`${x}-${y}`} x={x} y={y} width="1.02" height="1.02" fill="currentColor" /> : null)),
      )}
    </svg>
  )
}

/** Hand-drawn wavy underline. */
export function Squiggle({ className = '', style }) {
  return (
    <svg viewBox="0 0 120 12" className={className} style={style} aria-hidden="true" focusable="false" preserveAspectRatio="none">
      <path d="M2 7 C12 0 20 0 30 6 S48 12 58 6 S76 0 86 6 S104 12 118 5" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  )
}
