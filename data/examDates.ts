/**
 * Form windows, each read in the official notice named in `source`.
 *
 * Do not add an "expected" date. If a board has not published it, leave the
 * exam out. prerender.mjs evaluates this array, so keep it plain data.
 * `start` is the notification date for UPSC and the form opening date for NTA.
 */
export interface ExamDate {
  id: string;
  name: string;
  start: string;
  end: string;
  exam: string;
  /** Preset id in constants.ts. */
  preset: string;
  note?: string;
  source: string;
  sourceUrl: string;
}

export const DATES_CHECKED = '31 December 2026';

export const EXAM_DATES: ExamDate[] = [
  { id: 'jee-main-2', name: 'JEE Main 2027 Session 2', start: '2027-01-05', end: '2027-02-03', exam: '2 to 7 April 2027', preset: 'jee', note: 'With late fee: 4 to 7 February', source: 'JEE (Main) 2027 bulletin', sourceUrl: 'https://jeemain.nta.nic.in/' },
  { id: 'upsc-cse', name: 'UPSC Civil Services and Forest Service (Prelims) 2027', start: '2027-01-13', end: '2027-02-02', exam: '23 May 2027', preset: 'upsc', source: 'UPSC calendar 2027', sourceUrl: 'https://www.upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf' },
  { id: 'upsc-ies', name: 'UPSC IES / ISS 2027', start: '2027-02-10', end: '2027-03-02', exam: '18 June 2027', preset: 'upsc', source: 'UPSC calendar 2027', sourceUrl: 'https://www.upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf' },
  { id: 'upsc-capf', name: 'UPSC CAPF (Assistant Commandants) 2027', start: '2027-02-17', end: '2027-03-09', exam: '4 July 2027', preset: 'upsc', source: 'UPSC calendar 2027', sourceUrl: 'https://www.upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf' },
  { id: 'upsc-cms', name: 'UPSC Combined Medical Services 2027', start: '2027-03-03', end: '2027-03-23', exam: '18 July 2027', preset: 'upsc', source: 'UPSC calendar 2027', sourceUrl: 'https://www.upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf' },
  { id: 'upsc-nda-2', name: 'NDA and NA (II) 2027', start: '2027-05-12', end: '2027-06-01', exam: '19 September 2027', preset: 'upsc', source: 'UPSC calendar 2027', sourceUrl: 'https://www.upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf' },
  { id: 'upsc-cds-2', name: 'CDS (II) 2027', start: '2027-05-12', end: '2027-06-01', exam: '19 September 2027', preset: 'upsc', source: 'UPSC calendar 2027', sourceUrl: 'https://www.upsc.gov.in/uploads/2026/06/Calendar-Year-2027-Engl-200526.pdf' },
];
