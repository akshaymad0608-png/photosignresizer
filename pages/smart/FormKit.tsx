import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, FileArchive, Loader2, Save, Trash2 } from 'lucide-react';
import ImageUploader from '../../components/ImageUploader';
import { EXAM_PRESETS } from '../../constants';
import { smartTool } from '../../data/smartTools';
import { processImage, readFileAsDataURL } from '../../utils/imageProcessing';
import { downloadBlob, makeZip, rotateImage, urlToBlob } from '../../utils/files';
import { deleteKit, loadKit, removeFromKit, savedAgo, saveToKit, type Kit, type KitSlot } from '../../utils/formKit';
import SmartShell from './SmartShell';

const EXAMS = EXAM_PRESETS.filter(e => e.id !== 'custom');
const PICKED_KEY = 'pr:kit-exams';

const SLOTS: { slot: KitSlot; title: string; hint: string; aspect?: number }[] = [
  { slot: 'photo', title: 'Photo', hint: 'Plain light background, face straight to the camera' },
  { slot: 'signature', title: 'Signature', hint: 'Black ink on plain white paper' },
  { slot: 'triple', title: 'UPSC triple signature', hint: 'Only for UPSC forms: three signatures in one picture' },
];

interface Output {
  name: string;
  exam: string;
  kind: string;
  blob: Blob;
  inRange: boolean;
  limit: string;
}

const readPicked = (): string[] => {
  try {
    const ids = JSON.parse(localStorage.getItem(PICKED_KEY) || '[]');
    return Array.isArray(ids) ? ids.filter(id => EXAMS.some(e => e.id === id)) : [];
  } catch {
    return [];
  }
};

export default function FormKit() {
  const [draft, setDraft] = useState<Partial<Record<KitSlot, string>>>({});
  const [saved, setSaved] = useState<Kit>({});
  const [picked, setPicked] = useState<string[]>(readPicked);
  const [query, setQuery] = useState('');
  const [outputs, setOutputs] = useState<Output[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadKit().then(kit => {
      setSaved(kit);
      setDraft(Object.fromEntries(Object.values(kit).map(i => [i.slot, i.url])));
    });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(PICKED_KEY, JSON.stringify(picked));
    } catch {
      /* storage blocked: the choice lasts for this visit only */
    }
  }, [picked]);

  const set = (slot: KitSlot, url?: string) => {
    setDraft(d => ({ ...d, [slot]: url }));
    setOutputs([]);
    setMessage('');
  };

  const hasSaved = Object.keys(saved).length > 0;
  const hasDraft = SLOTS.some(s => draft[s.slot]);
  const dirty = SLOTS.some(s => draft[s.slot] !== saved[s.slot]?.url);

  const save = async () => {
    setError('');
    try {
      for (const { slot } of SLOTS) {
        const url = draft[slot];
        if (url === saved[slot]?.url) continue;
        await (url ? saveToKit(slot, url) : removeFromKit(slot));
      }
      setSaved(await loadKit());
      setMessage('Saved in this browser.');
    } catch {
      setError('This browser did not allow saving. Private windows and full storage block it. You can still make files now.');
    }
  };

  const remove = async () => {
    if (!window.confirm('Delete the saved photo and signatures from this browser?')) return;
    try {
      await deleteKit();
      setSaved({});
      setDraft({});
      setOutputs([]);
      setMessage('Kit deleted from this browser.');
    } catch {
      setError('The kit could not be deleted. Clear the site data for photoresizer.click in your browser settings.');
    }
  };

  const make = async () => {
    setBusy(true);
    setError('');
    const made: Output[] = [];
    try {
      for (const exam of EXAMS.filter(e => picked.includes(e.id))) {
        const sign = exam.id === 'upsc' ? draft.triple : draft.signature;
        const jobs = [
          { kind: 'Photo', file: 'photo', url: draft.photo, spec: exam.photo, grayscale: false },
          { kind: 'Signature', file: 'signature', url: sign, spec: exam.signature, grayscale: true },
        ];
        for (const job of jobs) {
          if (!job.url) continue;
          const { width, height, maxKB, minKB, resizeMode } = job.spec;
          const res = await processImage(job.url, { width, height, maxKB, resizeMode, grayscale: job.grayscale });
          const blob = await urlToBlob(res.url);
          const kb = blob.size / 1024;
          made.push({
            name: `${exam.id}_${job.file}.jpg`, exam: exam.name, kind: job.kind, blob,
            inRange: kb >= minKB && kb <= maxKB, limit: `${minKB}–${maxKB} KB`,
          });
        }
      }
      setOutputs(made);
    } catch {
      setError('One of the pictures could not be processed. Add it again as a JPG or PNG.');
    } finally {
      setBusy(false);
    }
  };

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EXAMS.filter(e => !q || e.name.toLowerCase().includes(q) || picked.includes(e.id));
  }, [query, picked]);

  const upscNeedsTriple = picked.includes('upsc') && !draft.triple;

  return (
    <SmartShell tool={smartTool('form-kit')}>
      <section className="card p-4 sm:p-5">
        <h2 className="font-display text-[20px] font-bold text-fg mb-4">1. Your photo and signature</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {SLOTS.map(s => (
            <div key={s.slot}>
              <ImageUploader
                title={s.title} hint={s.hint} image={draft[s.slot] || null} paste={false} lang="en"
                onUpload={async file => set(s.slot, await readFileAsDataURL(file))}
                onClear={() => set(s.slot)}
                onRotate={async deg => draft[s.slot] && deg && set(s.slot, await rotateImage(draft[s.slot]!, deg))}
                onCropApply={url => set(s.slot, url)}
              />
              {saved[s.slot] && saved[s.slot]!.url === draft[s.slot] && (
                <p className="mt-2 text-[12px] text-fg-muted">{savedAgo(saved[s.slot]!.savedAt)}</p>
              )}
              {s.slot === 'triple' && !draft.triple && (
                <Link to="/triple-signature-maker" className="mt-2 inline-block text-[13px] font-semibold text-brand-600 hover:underline">
                  Make a triple signature
                </Link>
              )}
            </div>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button type="button" onClick={save} disabled={!dirty || (!hasDraft && !hasSaved)} className="btn btn-primary btn-sm">
            <Save size={15} /> Save on this device
          </button>
          {hasSaved && (
            <button type="button" onClick={remove} className="btn btn-quiet btn-sm text-fail">
              <Trash2 size={15} /> Delete kit
            </button>
          )}
          <p role="status" className="text-[13px] text-fg-muted">
            {message || 'Do not save on a shared or cyber cafe computer.'}
          </p>
        </div>
      </section>

      <section className="card p-4 sm:p-5 mt-5">
        <h2 className="font-display text-[20px] font-bold text-fg mb-1">2. Exams you are applying for</h2>
        <p className="text-[13px] text-fg-muted mb-4">Your choice is remembered for next time.</p>
        <input
          type="search" value={query} onChange={e => setQuery(e.target.value)}
          placeholder="Search exams" aria-label="Search exams" className="field field-text max-w-sm mb-4"
        />
        <ul className="flex flex-wrap gap-2 max-h-[260px] overflow-y-auto">
          {shown.map(e => {
            const on = picked.includes(e.id);
            return (
              <li key={e.id}>
                <button
                  type="button" aria-pressed={on}
                  onClick={() => { setPicked(p => (on ? p.filter(id => id !== e.id) : [...p, e.id])); setOutputs([]); }}
                  className={`pill min-h-[38px] ${on ? 'pill-brand' : 'bg-surface border border-line text-fg-soft hover:border-brand-400'}`}
                >
                  {e.name}
                </button>
              </li>
            );
          })}
        </ul>
        {upscNeedsTriple && (
          <p className="mt-4 text-[13px] text-warn">
            UPSC needs three signatures in one picture. Until you add that in step 1, only the UPSC photo is made.
          </p>
        )}
        <button
          type="button" onClick={make} disabled={busy || !picked.length || !hasDraft}
          className="btn btn-primary mt-5"
        >
          {busy && <Loader2 size={16} className="animate-spin" />}
          {busy ? 'Making files' : 'Make my files'}
        </button>
        {error && <p role="alert" className="mt-3 text-[13px] text-fail">{error}</p>}
      </section>

      {outputs.length > 0 && (
        <section className="card p-4 sm:p-5 mt-5" aria-label="Your files">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="font-display text-[20px] font-bold text-fg">3. Your files</h2>
            <button
              type="button" className="btn btn-primary btn-sm"
              onClick={async () => downloadBlob(await makeZip(outputs), 'form-kit.zip')}
            >
              <FileArchive size={15} /> Download all as ZIP
            </button>
          </div>
          <ul className="divide-y divide-line">
            {outputs.map(o => (
              <li key={o.name} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold text-fg truncate">{o.exam}: {o.kind}</p>
                  <p className={`text-[12.5px] ${o.inRange ? 'text-success' : 'text-fail'}`}>
                    {(o.blob.size / 1024).toFixed(1)} KB, {o.inRange ? 'inside' : 'outside'} {o.limit}
                    {!o.inRange && '. Add a sharper original.'}
                  </p>
                </div>
                <button
                  type="button" onClick={() => downloadBlob(o.blob, o.name)}
                  className="btn btn-quiet btn-sm shrink-0" aria-label={`Download ${o.name}`}
                >
                  <Download size={15} /> <span className="hidden sm:inline">Download</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </SmartShell>
  );
}
