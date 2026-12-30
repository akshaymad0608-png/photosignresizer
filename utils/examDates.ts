import { EXAM_DATES, type ExamDate } from '../data/examDates';

const DAY = 86_400_000;
const at = (iso: string) => Date.parse(`${iso}T00:00:00Z`);

/** Today's date in India, whatever the device's time zone is. */
export const todayIST = (now = Date.now()) => new Date(now + 5.5 * 3_600_000).toISOString().slice(0, 10);

export const formatDate = (iso: string) =>
  new Date(at(iso)).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export type FormState = 'open' | 'soon' | 'closed';

export interface DatedExam extends ExamDate {
  state: FormState;
  /** Days to the last date when open, to the start when not. */
  days: number;
}

const ORDER: Record<FormState, number> = { open: 0, soon: 1, closed: 2 };

export const datedExams = (today = todayIST()): DatedExam[] =>
  EXAM_DATES.map(e => {
    const state: FormState = today > e.end ? 'closed' : today >= e.start ? 'open' : 'soon';
    const target = state === 'soon' ? e.start : e.end;
    return { ...e, state, days: Math.round((at(target) - at(today)) / DAY) };
  }).sort((a, b) => ORDER[a.state] - ORDER[b.state] || a.days - b.days);

export const statusText = (e: DatedExam) => {
  const days = `${e.days} day${e.days === 1 ? '' : 's'}`;
  if (e.state === 'closed') return 'Closed';
  if (e.state === 'open') return e.days === 0 ? 'Last day today' : `Open, ${days} left`;
  return `Opens in ${days}`;
};

const compact = (iso: string) => iso.replace(/-/g, '');
const nextDay = (iso: string) => new Date(at(iso) + DAY).toISOString().slice(0, 10);
const summary = (e: ExamDate) => `Last date: ${e.name} form`;
const details = (e: ExamDate) =>
  `Confirm the date on the official site: ${e.sourceUrl} . Photo and signature: https://photoresizer.click/?exam=${e.preset}`;

export const googleCalendarUrl = (e: ExamDate) =>
  `https://calendar.google.com/calendar/render?${new URLSearchParams({
    action: 'TEMPLATE',
    text: summary(e),
    dates: `${compact(e.end)}/${compact(nextDay(e.end))}`,
    details: details(e),
  })}`;

const icsText = (s: string) => s.replace(/([\\,;])/g, '\\$1');

/** Calendar file for the last date, with alerts three days and one day before. */
export const buildIcs = (e: ExamDate) => {
  const alarm = (trigger: string) =>
    ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsText(summary(e))}`, `TRIGGER:${trigger}`, 'END:VALARM'];
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//PhotoResizer//Exam form dates//EN', 'BEGIN:VEVENT',
    `UID:${e.id}@photoresizer.click`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d{3}/g, '')}`,
    `DTSTART;VALUE=DATE:${compact(e.end)}`,
    `DTEND;VALUE=DATE:${compact(nextDay(e.end))}`,
    `SUMMARY:${icsText(summary(e))}`,
    `DESCRIPTION:${icsText(details(e))}`,
    ...alarm('-P3D'), ...alarm('-P1D'),
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n');
};
