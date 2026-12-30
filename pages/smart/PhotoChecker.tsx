import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Upload, X } from 'lucide-react';
import ComplianceChecklist from '../../components/ComplianceChecklist';
import { EXAM_PRESETS } from '../../constants';
import { smartTool } from '../../data/smartTools';
import { measureImage, runChecks, type Check as CheckItem } from '../../utils/analyze';
import SmartShell from './SmartShell';

type Kind = 'photo' | 'signature';

interface Report {
  url: string;
  name: string;
  kb: number;
  format: string;
  width: number;
  height: number;
  quality: CheckItem[];
}

const EXAMS = EXAM_PRESETS.filter(e => e.id !== 'custom');

/** Reads the first bytes, because a renamed PNG still says .jpg. */
const realFormat = async (file: File) => {
  const b = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const text = String.fromCharCode(...b);
  if (b[0] === 0xff && b[1] === 0xd8) return 'JPG';
  if (text.startsWith('\x89PNG')) return 'PNG';
  if (text.startsWith('RIFF') && text.slice(8, 12) === 'WEBP') return 'WebP';
  if (text.slice(4, 8) === 'ftyp') return 'HEIC';
  return 'Unknown';
};

const problem = (r: Report, kind: Kind, exam: (typeof EXAMS)[number]) => {
  const { minKB, maxKB } = exam[kind];
  if (r.format !== 'JPG') return `${r.format}, needs JPG`;
  if (r.kb > maxKB) return `Too big, limit is ${maxKB} KB`;
  if (r.kb < minKB) return `Too small, minimum is ${minKB} KB`;
  if (exam.id === 'upsc' && kind === 'signature' && [r.width, r.height].some(v => v < 350 || v > 500))
    return 'Needs 350 to 500 px';
  return null;
};

export default function PhotoChecker() {
  const [kind, setKind] = useState<Kind>('photo');
  const [file, setFile] = useState<File | null>(null);
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!file) return;
    let live = true;
    const url = URL.createObjectURL(file);
    (async () => {
      const format = await realFormat(file);
      try {
        const stats = await measureImage(url);
        if (!live || !stats) return;
        const quality = runChecks({ stats, sizeKB: 0, minKB: 0, maxKB: 0, targetW: 0, targetH: 0, kind })
          .filter(c => c.id !== 'dimensions' && c.id !== 'filesize');
        setReport({ url, name: file.name, kb: file.size / 1024, format, width: stats.width, height: stats.height, quality });
      } catch {
        if (live) setError(format === 'HEIC'
          ? 'This is a HEIC file, which most forms and browsers cannot open. Convert it to JPG first.'
          : 'This file could not be opened as an image.');
      }
    })();
    return () => { live = false; URL.revokeObjectURL(url); };
  }, [file, kind]);

  const choose = (files: FileList | null) => {
    if (!files?.[0]) return;
    setReport(null);
    setError('');
    setFile(files[0]);
  };

  const results = report ? EXAMS.map(exam => ({ exam, issue: problem(report, kind, exam) })) : [];
  const fits = results.filter(r => !r.issue);
  const fails = results.filter(r => r.issue);

  return (
    <SmartShell tool={smartTool('checker')}>
      <section className="card p-4 sm:p-6">
        <div className="flex gap-2 mb-5" role="group" aria-label="What are you checking?">
          {(['photo', 'signature'] as const).map(k => (
            <button
              key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}
              className={`pill min-h-[40px] px-4 ${kind === k ? 'pill-brand' : 'bg-surface border border-line text-fg-soft'}`}
            >
              {k === 'photo' ? 'Photo' : 'Signature'}
            </button>
          ))}
        </div>
        <label
          className="affix-box p-6 text-center block cursor-pointer"
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); choose(e.dataTransfer.files); }}
        >
          <span className="btn btn-primary btn-sm pointer-events-none"><Upload size={15} /> {report ? 'Check another file' : 'Choose file to check'}</span>
          <input type="file" accept="image/*,.heic" className="sr-only" onChange={e => { choose(e.target.files); e.target.value = ''; }} />
        </label>
        {error && (
          <p role="alert" className="mt-4 text-[13px] text-fail">
            {error} {error.includes('HEIC') && <Link to="/tools/heic-to-jpg" className="font-semibold underline">Convert to JPG</Link>}
          </p>
        )}

        {report && (
          <div className="mt-6 grid gap-6 md:grid-cols-[240px_1fr]">
            <div>
              <img src={report.url} alt="The file you are checking" className="w-full max-h-[280px] object-contain rounded-xl border border-line checkerboard" />
              <dl className="mt-3 text-[13.5px] space-y-1">
                {[['Size', `${report.kb.toFixed(1)} KB`], ['Format', report.format], ['Pixels', `${report.width} × ${report.height}`]].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-3"><dt className="text-fg-muted">{k}</dt><dd className="font-semibold text-fg">{v}</dd></div>
                ))}
              </dl>
              <div className="mt-4"><ComplianceChecklist checks={report.quality} /></div>
            </div>
            <div>
              <div role="status">
                <h2 className="font-display text-[20px] font-bold text-fg">
                  Fits the size limits of {fits.length} of {EXAMS.length} exam presets
                </h2>
              </div>
              <p className="mt-1 text-[13px] text-fg-muted">Compared on KB size and format. Confirm the pixel size on your own notification.</p>
              {fits.length > 0 && (
                <ul className="mt-4 flex flex-wrap gap-2">
                  {fits.map(({ exam }) => (
                    <li key={exam.id} className="pill bg-surface border border-line text-fg-soft inline-flex items-center gap-1.5">
                      <Check size={13} className="text-success" /> {exam.name}
                    </li>
                  ))}
                </ul>
              )}
              {fails.length > 0 && (
                <>
                  <h3 className="mt-6 mb-2 text-[15px] font-bold text-fg">Needs a new file</h3>
                  <ul className="divide-y divide-line max-h-[420px] overflow-y-auto pr-1">
                    {fails.map(({ exam, issue }) => (
                      <li key={exam.id} className="py-2.5 flex items-center justify-between gap-3">
                        <span className="min-w-0">
                          <span className="block text-[13.5px] font-semibold text-fg">{exam.name}</span>
                          <span className="flex items-center gap-1 text-[12.5px] text-fail"><X size={12} /> {issue}</span>
                        </span>
                        <Link to={`/?exam=${exam.id}#resize`} className="btn btn-quiet btn-sm shrink-0" aria-label={`Fix for ${exam.name}`}>Fix</Link>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </div>
        )}
      </section>
    </SmartShell>
  );
}
