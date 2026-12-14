/** Static artwork from the approved Lovable reference (56279b4).
 * Arrow paths: Lucide, ISC/MIT; see /licenses/lucide.txt. No icon runtime needed. */
export function Logo() {
  return <span className="brand-logo">
    <svg viewBox="0 0 32 32" className="brand-mark" aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="7" fill="var(--color-primary)" />
      <path d="M8 24 L21 11" stroke="var(--color-learner)" strokeWidth="3" strokeLinecap="round" />
      <path d="M14.5 11 H21 V17.5" fill="none" stroke="var(--color-learner)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="24" cy="8" r="3" fill="var(--color-target)" />
    </svg>
    <span>Transformer <span className="brand-secondary">Math Lab</span></span>
  </span>;
}

/** The current published curriculum has one subject: Linear Algebra. */
export function SubjectGlyph() {
  return <svg viewBox="0 0 40 40" className="platform-glyph" aria-hidden="true" focusable="false">
    <rect width="40" height="40" rx="8" fill="var(--color-background)" />
    <path d="M10 30 L28 12" stroke="var(--color-learner)" strokeWidth="3" strokeLinecap="round" />
    <path d="M10 30 L30 26" stroke="var(--color-target)" strokeWidth="3" strokeLinecap="round" />
  </svg>;
}

export function ArrowIcon({ direction = "right" }: { direction?: "left" | "right" }) {
  return <svg viewBox="0 0 24 24" className="platform-arrow" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {direction === "right" ? <><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></>
      : <><path d="m12 19-7-7 7-7" /><path d="M19 12H5" /></>}
  </svg>;
}

export function WorkspaceGlyph({ id }: { id: "explore" | "math" | "transformer" }) {
  return <svg viewBox="0 0 40 40" className="platform-glyph" aria-hidden="true" focusable="false">
    <rect width="40" height="40" rx="6" fill="var(--color-surface)" />
    {id === "explore" && <><line x1="10" y1="30" x2="28" y2="14" strokeWidth="2.5" stroke="var(--color-learner)" /><circle cx="29" cy="13" r="4" fill="var(--color-target)" /></>}
    {id === "math" && <><path d="M13 10h-3v20h3M27 10h3v20h-3" fill="none" strokeWidth="2" stroke="var(--color-text)" /><text x="20" y="19" textAnchor="middle" fontSize="8" fill="var(--color-learner)" fontFamily="var(--font-mono)">5</text><text x="20" y="29" textAnchor="middle" fontSize="8" fill="var(--color-learner)" fontFamily="var(--font-mono)">3</text></>}
    {id === "transformer" && <>{[12, 20, 28].map(y => <circle key={y} cx="11" cy={y} r="2.5" fill="var(--color-learner)" />)}{[16, 24].map(y => <circle key={y} cx="29" cy={y} r="2.5" fill="var(--color-target)" />)}{[12, 20, 28].flatMap(a => [16, 24].map(b => <line key={`${a}${b}`} x1="13" y1={a} x2="27" y2={b} strokeWidth="1" stroke="var(--color-muted)" />))}</>}
  </svg>;
}

/** Lucide status artwork used by the reference Explore feedback row. */
export function StatusIcon({ status }: { status: "correct" | "incorrect" }) {
  return <svg className="explore-status-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {status === "correct" ? <path d="M20 6 9 17l-5-5" /> : <><circle cx="12" cy="12" r="10" /><line x1="12" x2="12" y1="8" y2="12" /><line x1="12" x2="12.01" y1="16" y2="16" /></>}
  </svg>;
}
