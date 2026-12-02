export type IconName = 'map' | 'people' | 'book' | 'file' | 'arrow' | 'close' | 'pin' | 'clock' | 'mail' | 'refresh' | 'check' | 'flag' | 'back' | 'save' | 'search' | 'star' | 'play' | 'settings' | 'help' | 'download' | 'heart' | 'chevron' | 'spark';

const paths: Record<IconName, string> = {
  map: 'm3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2V5Zm6-2v16M15 5v16',
  people: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.87M15 3.13a4 4 0 0 1 0 7.75M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  book: 'M3 3h6a4 4 0 0 1 3 2 4 4 0 0 1 3-2h6v17h-6a4 4 0 0 0-3 2 4 4 0 0 0-3-2H3V3Zm9 2v17',
  file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Zm0 0v6h6M8 13h8M8 17h5',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  close: 'm6 6 12 12M6 18 18 6',
  pin: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 6v6l4 2',
  mail: 'M3 4h18v16H3V4Zm0 0 9 8 9-8',
  refresh: 'M20 7v5h-5M4 17v-5h5m-4.9-3a8 8 0 0 1 13.2-5L20 7M4 17l2.7 3A8 8 0 0 0 19.9 15',
  check: 'm5 12 4 4L19 6',
  flag: 'M4 22V3m0 1c6-4 10 4 16 0v11c-6 4-10-4-16 0',
  back: 'm15 5-7 7 7 7',
  save: 'M5 3h14v19l-7-5-7 5V3Z',
  search: 'm21 21-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
  star: 'm12 2 3.1 6.3L22 9.3l-5 4.9 1.2 6.8-6.2-3.2L5.8 21 7 14.2 2 9.3l6.9-1L12 2Z',
  play: 'm8 4 12 8-12 8V4Z',
  settings: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm-2-6h4l1 3 3-1 3 3-1 3 2 1v4l-3 1 1 3-3 2-3-1-1 2H9l-1-3-3 1-2-3 1-3-2-1v-3l3-1-1-3 3-2 3 1 0-3Z',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM9.1 9a3 3 0 0 1 5.8 1c0 2-3 2-3 4m.1 3h.01',
  download: 'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
  heart: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z',
  chevron: 'm9 5 7 7-7 7',
  spark: 'm12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3 3-7Z',
};

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}
