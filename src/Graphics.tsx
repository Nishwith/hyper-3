export const num = (i: number) => String(i + 1).padStart(2, '0')
export function Arrow({ angle = -45 }: { angle?: number }) {
  return (
    <svg
      aria-hidden="true"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      style={{ transform: 'rotate(' + angle + 'deg)' }}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
    >
      <path d="M3 12h17m-7-7 7 7-7 7" />
    </svg>
  )
}
export function Logo() {
  return (
    <a className="logo" href="/" aria-label="Hyperdrive X Media home">
      <img src="/assets/branding/hxm-mark.svg" width="42" height="42" alt="" />
      <strong>
        HYPERDRIVE <small>X MEDIA</small>
      </strong>
    </a>
  )
}
export function Actions({ closing = false }: { closing?: boolean }) {
  return (
    <div className="actions">
      <a href="/enquire/" className="pill primary">
        Enquire now <Arrow />
      </a>
      {!closing && (
        <a className="work-link" href="#feed">
          See our work <Arrow angle={45} />
        </a>
      )}
    </div>
  )
}
