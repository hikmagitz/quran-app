const PATHS = {
  play: <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />,
  pause: <path d="M8 5.5v13M16 5.5v13" strokeWidth="3.4" />,
  stop: <path d="M6 6l12 12M18 6L6 18" />,
  prev: <path d="M17 6l-8 6 8 6zM6.5 6v12" />,
  next: <path d="M7 6l8 6-8 6zM17.5 6v12" />,
  loop: <path d="M4 11a5 5 0 015-5h10M16 3l3 3-3 3M20 13a5 5 0 01-5 5H5M8 21l-3-3 3-3" />,
  bookmark: <path d="M7 4h10v16l-5-4-5 4z" />,
  bookmarked: <path d="M7 4h10v16l-5-4-5 4z" fill="currentColor" />,
  mic: <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11.5a6.5 6.5 0 0013 0M12 18v3" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" /></>,
  book: <path d="M12 6.5C10 5 7 4.5 3.5 4.5v13c3.5 0 6.5.5 8.5 2 2-1.5 5-2 8.5-2v-13c-3.5 0-6.5.5-8.5 2zM12 6.5v13" />,
  grid: <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" />,
  sliders: <><path d="M4 8h9M17 8h3M4 16h3M11 16h9" /><circle cx="15" cy="8" r="2" /><circle cx="9" cy="16" r="2" /></>,
  sound: <path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 10.5v3" />,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4.5 20a7.5 7.5 0 0115 0" /></>,
  people: <><circle cx="9" cy="8.5" r="3.5" /><path d="M2.5 19.5a6.5 6.5 0 0113 0M15.5 5.3a3.5 3.5 0 010 6.4M18 14.2a6.5 6.5 0 013.5 5.3" /></>,
  mosque: <path d="M3.5 20h17M5.5 20v-7h13v7M6.5 13c0-3.6 3.6-4.4 5.5-7 1.9 2.6 5.5 3.4 5.5 7M12 6V3.5M10 20v-2.5a2 2 0 014 0V20" />,
  pin: <><path d="M12 21c4.5-4.6 6.5-8 6.5-11a6.5 6.5 0 00-13 0c0 3 2 6.4 6.5 11z" /><circle cx="12" cy="10" r="2.4" /></>,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></>,
  download: <path d="M12 4v11M7 10.5l5 5 5-5M5 20h14" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  start: <path d="M15 5l-7 7 7 7" />,
  end: <path d="M9 5l7 7-7 7" />,
}
export type IconName = keyof typeof PATHS

export const Icon = ({ name }: { name: IconName }) => (
  <svg className={`icon icon-${name}`} viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{PATHS[name]}</svg>
)
