export const toHHmm = (date: Date): string => {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
};

export const hhmmToDate = (time: string): Date => {
  const [h, m] = time.split(':').map(Number);
  const d = new Date();
  d.setHours(h || 0, m || 0, 0, 0);
  return d;
};

export type DayGroup = 'today' | 'yesterday' | 'earlier';

const startOfDay = (d: Date): number => {
  const copy = new Date(d);
  copy.setHours(0, 0, 0, 0);
  return copy.getTime();
};

export const dayGroup = (iso: string, now: Date = new Date()): DayGroup => {
  const date = new Date(iso);
  const diffDays = Math.round(
    (startOfDay(now) - startOfDay(date)) / (24 * 60 * 60 * 1000),
  );

  if (diffDays <= 0) return 'today';
  if (diffDays === 1) return 'yesterday';

  return 'earlier';
};

export const timeAgo = (iso: string, now: Date = new Date()): string => {
  const seconds = Math.max(0, (now.getTime() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return 'now';

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;

  const weeks = Math.floor(days / 7);
  return `${weeks}w ago`;
};

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const dayMonth = (iso: string): string => {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
};

export const formatDateRange = (startIso: string, endIso: string): string =>
  `${dayMonth(startIso)} - ${dayMonth(endIso)}`;

const WEEKDAYS = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
];

const minutesOf = (time: string): number => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + (m || 0);
};

export interface OpeningHourLike {
  day: string;
  openingTime: string;
  closingTime: string;
}

export interface OpenState {
  open: boolean;
  closesAt?: string;
  opensAt?: string;
}

export const isOpenNow = (
  hours: OpeningHourLike[] | undefined,
  now: Date = new Date(),
): OpenState => {
  if (!hours?.length) return { open: false };

  const today = WEEKDAYS[now.getDay()];
  const entry = hours.find(h => h.day === today);

  if (!entry) return { open: false };

  const cur = now.getHours() * 60 + now.getMinutes();
  const open =
    cur >= minutesOf(entry.openingTime) && cur <= minutesOf(entry.closingTime);

  return { open, closesAt: entry.closingTime, opensAt: entry.openingTime };
};

export const remainingUntil = (
  endIso: string,
  now: Date = new Date(),
): string => {
  const ms = new Date(endIso).getTime() - now.getTime();
  if (ms <= 0) return 'ended';

  const hours = Math.floor(ms / (60 * 60 * 1000));
  if (hours < 24) return `${Math.max(1, hours)}h remaining`;

  const days = Math.floor(hours / 24);
  return `${days}d remaining`;
};
