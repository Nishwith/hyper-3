// One quadrant in a 5× enlargement of the original 120-unit coordinate system.
// The two satellite strokes diverge from the spine by atan(7/41) degrees.
const rays = ['M340 280L580 110', 'M335 265L560 40', 'M320 260L490 20']
export function Prism() {
  return (
    <div className="art" aria-hidden="true">
      {' '}
      <svg viewBox="0 0 600 600" width="600" height="600">
        <defs>
          <radialGradient
            id="construction"
            gradientUnits="userSpaceOnUse"
            cx="300"
            cy="300"
            r="310"
          >
            <stop stopColor="#8B5CFF" />
            <stop offset="1" stopColor="#2E6BFF" />
          </radialGradient>
        </defs>
        <g
          className="proof"
          fill="none"
          stroke="#48417a"
          strokeWidth=".65"
          opacity=".45"
        >
          <circle cx="300" cy="300" r="231" strokeDasharray="2 5" />
          <path d="M14 300H586M300 14V586" strokeDasharray="3 6" />
          {[0, 90, 180, 270].map((a) => (
            <path
              key={a}
              transform={'rotate(' + a + ' 300 300)'}
              d="M25 48V25H48 M292 69H308 M300 61V77 M296 15H304"
            />
          ))}
        </g>
        {[0, 90, 180, 270].map((a) => (
          <g className="panel" key={a}>
            <g transform={'rotate(' + a + ' 300 300)'}>
              {rays.map((d, j) => (
                <path
                  key={j}
                  d={d}
                  className="axis"
                  pathLength="1"
                  strokeDasharray="1"
                  stroke="url(#construction)"
                  strokeWidth={j === 1 ? 35 : 12.5}
                  strokeLinecap="round"
                />
              ))}
            </g>
          </g>
        ))}
        <circle cx="300" cy="300" r="17.5" fill="#f3f5ff" />
      </svg>
    </div>
  )
}
