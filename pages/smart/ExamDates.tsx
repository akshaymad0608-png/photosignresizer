import React from 'react';
import { Link } from 'react-router-dom';
import { CalendarPlus, Download } from 'lucide-react';
import { DATES_CHECKED } from '../../data/examDates';
import { smartTool } from '../../data/smartTools';
import { buildIcs, datedExams, formatDate, googleCalendarUrl, statusText } from '../../utils/examDates';
import { downloadBlob } from '../../utils/files';
import SmartShell from './SmartShell';

const TONE = {
  open: 'bg-pass-tint text-pass',
  soon: 'bg-surface-2 text-fg-soft',
  closed: 'bg-surface-2 text-fg-muted',
} as const;

export default function ExamDates() {
  const exams = datedExams();
  return (
    <SmartShell tool={smartTool('dates')}>
      <p className="mb-4 text-[13px] text-fg-muted">Checked against the official notices on {DATES_CHECKED}.</p>
      <ul className="grid gap-4 lg:grid-cols-2">
        {exams.map(e => (
          <li key={e.id} className="card p-5 flex flex-col">
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-display text-[17px] font-bold text-fg leading-snug">{e.name}</h2>
              <span className={`pill shrink-0 ${TONE[e.state]}`}>{statusText(e)}</span>
            </div>
            <dl className="mt-3 mb-4 grid gap-1 text-[14px]">
              {[
                [e.preset === 'upsc' ? 'Notification' : 'Form opens', formatDate(e.start)],
                ['Last date', formatDate(e.end)],
                ['Exam', e.exam],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4"><dt className="text-fg-muted">{k}</dt><dd className="font-semibold text-fg text-right">{v}</dd></div>
              ))}
            </dl>
            {e.note && <p className="-mt-2 mb-4 text-[13px] text-fg-muted">{e.note}</p>}
            <div className="mt-auto flex flex-wrap gap-2">
              {e.state !== 'closed' && (
                <>
                  <a href={googleCalendarUrl(e)} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm" aria-label={`Add ${e.name} to Google Calendar`}>
                    <CalendarPlus size={15} /> Google Calendar
                  </a>
                  <button
                    type="button" className="btn btn-quiet btn-sm" aria-label={`Download calendar file for ${e.name}`}
                    onClick={() => downloadBlob(new Blob([buildIcs(e)], { type: 'text/calendar' }), `${e.id}.ics`)}
                  >
                    <Download size={15} /> Other calendar
                  </button>
                </>
              )}
              <Link to={`/?exam=${e.preset}#resize`} className="btn btn-quiet btn-sm">Make photo</Link>
            </div>
            <a href={e.sourceUrl} target="_blank" rel="nofollow noopener noreferrer" className="mt-3 text-[12.5px] text-fg-muted underline">
              Source: {e.source}
            </a>
          </li>
        ))}
      </ul>
    </SmartShell>
  );
}
