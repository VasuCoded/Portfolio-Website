/** Fallback marks for projects without a real logo file.
 *  (WhatNow, After Hours and TouchDesigner use their actual logos from
 *  /public/projects; Collab Platform, PaperFlow and Server bots use these.) */
export function CollabIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="7" cy="8" r="3" stroke="currentColor" strokeWidth="2" />
      <circle cx="17" cy="8" r="3" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="17" r="3" stroke="currentColor" strokeWidth="2" />
      <path d="M9.2 9.8L10.5 15M14.8 9.8L13.5 15M9.8 8H14.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/** A printed sheet with a tick: papers go out, mistakes come back. */
export function PaperIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M6 3h8l4 4v14H6z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M14 3v4h4" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M9 12h6M9 16h3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/** Small robot head for the community bots. */
export function BotIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="4" y="8" width="16" height="11" rx="3" stroke="currentColor" strokeWidth="2" />
      <path d="M12 4v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="12" cy="3.5" r="1.2" fill="currentColor" />
      <circle cx="9" cy="13.5" r="1.5" fill="currentColor" />
      <circle cx="15" cy="13.5" r="1.5" fill="currentColor" />
    </svg>
  );
}

/** Two stacked rack units with status lights: the bot host. */
export function ServerIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="4" width="18" height="7" rx="2" stroke="currentColor" strokeWidth="2" />
      <rect x="3" y="13" width="18" height="7" rx="2" stroke="currentColor" strokeWidth="2" />
      <circle cx="7" cy="7.5" r="1.2" fill="currentColor" />
      <circle cx="7" cy="16.5" r="1.2" fill="currentColor" />
      <path d="M11 7.5h6M11 16.5h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/** A lens over a picture: search inside your own photos. */
export function LensIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="3" width="13" height="11" rx="2" stroke="currentColor" strokeWidth="2" />
      <path d="M5.5 11.5l3-3 2.5 2.5" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="15.5" cy="15.5" r="4" stroke="currentColor" strokeWidth="2" />
      <path d="M18.5 18.5L21 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** An open book with a question mark: kyunki, "because". */
export function BookIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M3 5.5C5.5 4 8.5 4 12 6c3.5-2 6.5-2 9-.5V19c-2.5-1.5-5.5-1.5-9 .5-3.5-2-6.5-2-9-.5z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M12 6v13.5" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}
