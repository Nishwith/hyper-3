// From the logo's 48:34 and 45:45 displacements. The spine carries
// the eye while the narrower tracks split, align, then spread again.
export function Junction() {
  return (
    <svg
      className="junction"
      viewBox="0 0 560 260"
      aria-hidden="true"
      fill="none"
    >
      {Array.from({ length: 19 }, (_, i) => (
        <path
          key={i}
          pathLength={1}
          stroke="currentColor"
          strokeWidth={i === 9 ? 4 : 1}
          d={`M-8 ${20 + i * 11}L${135 + i * 3} ${20 + i * 11} L${135 + i * 3 + ((120 - i * 10) * 48) / 34} ${140 + i} H${370 + i * 4} l104 -104`}
        />
      ))}
    </svg>
  )
}
export function Route() {
  return (
    <svg
      className="route"
      viewBox="0 0 1200 196"
      fill="none"
      aria-hidden="true"
    >
      {Array.from({ length: 13 }, (_, i) => {
        const start = 32 + ((i * 37) % 136)
        return (
          <path
            key={i}
            pathLength="1"
            stroke={i === 6 ? '#3620e8' : '#8257ff'}
            strokeWidth={i === 6 ? 5 : 1}
            d={`M${10 + i * 12} ${start} H${165 + i * 6} l${((start - 90 - i) * 48) / 34} ${90 + i - start} H${490 + i * 6} l58 -58 h${90 + i * 4} l${120 - i * 6} ${120 - i * 6} H${930 + i * 5} L1190 ${18 + i * 13}`}
          />
        )
      })}
      {[
        [28, 32],
        [106, 56],
        [70, 161],
        [395, 96],
        [710, 44],
        [1188, 18],
        [1188, 96],
        [1188, 174],
      ].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="7" fill="#3620e8" />
      ))}
    </svg>
  )
}
export function Signature() {
  return (
    <svg className="signature" viewBox="0 0 640 480" aria-hidden="true">
      <defs>
        <linearGradient id="tail">
          <stop stopColor="#2713c0" />
          <stop offset=".56" stopColor="#3620e8" />
          <stop offset="1" stopColor="#8257ff" />
        </linearGradient>
      </defs>
      {Array.from({ length: 32 }, (_, i) => {
        const y = 445 - i * 4,
          x = 32 + i * 9
        return (
          <path
            key={i}
            fill="none"
            stroke="url(#tail)"
            strokeWidth={i === 16 ? 7 : 2.5}
            pathLength={1}
            d={`M${x} ${y} l${160 - i * 3} -${160 - i * 3} L532 116`}
          />
        )
      })}
      <circle cx="563" cy="85" r="17.5" fill="#3620e8" />
    </svg>
  )
}
