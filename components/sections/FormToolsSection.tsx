import React from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Droplets, FileText, FolderHeart, PenLine, ScanSearch } from 'lucide-react';
import { Language } from '../../types';
import { TRANSLATIONS } from '../../constants';
import { SMART_TOOLS } from '../../data/smartTools';
import { datedExams, statusText } from '../../utils/examDates';

const ICONS = { 'form-kit': FolderHeart, pdf: FileText, triple: PenLine, checker: ScanSearch, 'white-bg': Droplets, dates: CalendarDays };

export default function FormToolsSection({ lang }: { lang: Language }) {
  const t = TRANSLATIONS[lang];
  const next = datedExams().filter(e => e.state !== 'closed').slice(0, 3);

  return (
    <section id="form-tools" className="shell mt-16 scroll-mt-24">
      <h2 className="mb-1">{t.helpersTitle}</h2>
      <p className="mb-6 text-[15px] text-fg-muted max-w-[60ch]">{t.helpersBody}</p>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SMART_TOOLS.map(tool => {
          const Icon = ICONS[tool.id];
          return (
            <li key={tool.id}>
              <Link to={tool.path} className="card card-lift p-5 flex gap-4 h-full">
                <Icon size={22} className="text-brand-600 shrink-0 mt-0.5" />
                <span>
                  <span className="block text-[15px] font-semibold text-fg">{lang === 'hi' ? tool.nameHi : tool.name}</span>
                  <span className="block text-[13px] leading-snug text-fg-muted mt-1">{lang === 'hi' ? tool.blurbHi : tool.blurb}</span>
                </span>
              </Link>
            </li>
          );
        })}
        {next.length > 0 && (
          <li className="card-sunk p-5">
            <h3 className="text-[15px] font-semibold text-fg mb-2">{t.nextForms}</h3>
            <ul className="space-y-1.5">
              {next.map(e => (
                <li key={e.id} className="text-[13px] leading-snug">
                  <span className="text-fg">{e.name}</span>{' '}
                  <span className="text-fg-muted">{statusText(e)}</span>
                </li>
              ))}
            </ul>
          </li>
        )}
      </ul>
    </section>
  );
}
