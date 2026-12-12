/**
 * A small drawn picture of a wild place: what a ruin, a cave, a tomb, a pass, a wood or a
 * canyon look like from the road. No photograph exists for a place no one has drawn, so
 * the chart carries the silhouette its kind is known by instead of an empty frame.
 */

const SKY = 'M 8 62 L 132 62 L 132 8 Q 70 -6 8 8 Z'

export function WildPlate({ kind }: { kind: string }) {
  return (
    <svg
      className="wild-plate"
      viewBox="0 0 140 70"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="wild-plate-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="wild-plate-sky-a" />
          <stop offset="1" className="wild-plate-sky-b" />
        </linearGradient>
        <linearGradient id="wild-plate-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="wild-plate-ground-a" />
          <stop offset="1" className="wild-plate-ground-b" />
        </linearGradient>
      </defs>
      <path d={SKY} fill="url(#wild-plate-sky)" />
      <path d="M 0 58 L 140 54 L 140 70 L 0 70 Z" fill="url(#wild-plate-ground)" />
      {kind === 'ruin' ? (
        <g className="wild-plate-ink">
          {/* A wall that lost its roof: three standing piers and the course above them. */}
          <path d="M 30 58 L 30 34 L 38 34 L 38 58 Z" />
          <path d="M 44 58 L 44 26 L 52 26 L 52 58 Z" />
          <path d="M 62 58 L 62 38 L 70 38 L 70 58 Z" />
          <path d="M 28 26 L 54 24 L 72 30" className="wild-plate-line" />
          <path d="M 76 58 L 96 58 L 94 50 L 78 50 Z" className="wild-plate-line" />
        </g>
      ) : null}
      {kind === 'cave' ? (
        <g className="wild-plate-ink">
          {/* A hill with one black mouth, and a slope of scree below it. */}
          <path d="M 18 58 Q 46 14 74 58 Z" />
          <path d="M 62 58 Q 74 30 92 58 Z" className="wild-plate-line" />
          <path d="M 58 58 Q 62 42 66 58 Z" className="wild-plate-dark" />
        </g>
      ) : null}
      {kind === 'tomb' ? (
        <g className="wild-plate-ink">
          {/* A cut doorway into a bench of rock, with a threshold in front of it. */}
          <path d="M 26 58 L 34 30 L 104 26 L 112 58 Z" />
          <path d="M 60 58 L 60 42 Q 70 36 80 42 L 80 58 Z" className="wild-plate-dark" />
          <path d="M 52 62 L 88 62" className="wild-plate-line" />
        </g>
      ) : null}
      {kind === 'mountain' ? (
        <g className="wild-plate-ink">
          {/* Two shoulders with a notch between them: a pass, and the road through it. */}
          <path d="M 6 58 L 44 18 L 70 44 L 84 30 L 134 58 Z" />
          <path d="M 44 18 L 52 34 L 44 40 L 36 34 Z" className="wild-plate-snow" />
          <path d="M 60 58 Q 62 48 68 44 Q 74 48 76 58" className="wild-plate-line" />
        </g>
      ) : null}
      {kind === 'forest' ? (
        <g className="wild-plate-ink">
          {/* Cedar tops: tall, flat, and heavier than a pine. */}
          {[22, 44, 66, 88, 110].map((x, step) => (
            <g key={x}>
              <path d={`M ${x} 58 L ${x} ${50 - step * 2}`} className="wild-plate-line" />
              <path
                d={`M ${x - 9} ${34 - step * 2} L ${x + 2} ${12 - step * 3} L ${x + 11} ${34 - step * 2} Z`}
              />
            </g>
          ))}
        </g>
      ) : null}
      {kind === 'canyon' ? (
        <g className="wild-plate-ink">
          {/* Two sheer walls with the river bed between them. */}
          <path d="M 0 58 L 12 20 L 46 22 L 40 58 Z" />
          <path d="M 140 58 L 128 18 L 94 22 L 100 58 Z" />
          <path d="M 50 58 Q 70 52 90 58" className="wild-plate-line" />
        </g>
      ) : null}
    </svg>
  )
}
