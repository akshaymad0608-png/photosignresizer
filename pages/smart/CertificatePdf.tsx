import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Download, ExternalLink, FileText, Loader2, Plus, X } from 'lucide-react';
import { smartTool } from '../../data/smartTools';
import { isPdf, makeCertificatePdf, type PdfResult } from '../../utils/certificatePdf';
import { downloadBlob } from '../../utils/files';
import SmartShell from './SmartShell';

interface Item {
  id: number;
  file: File;
  preview?: string;
}

let nextId = 1;

export default function CertificatePdf() {
  const [items, setItems] = useState<Item[]>([]);
  const [min, setMin] = useState('50');
  const [max, setMax] = useState('300');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<(PdfResult & { url: string }) | null>(null);

  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url); }, [result]);

  const change = (next: Item[]) => { setItems(next); setResult(null); setError(''); };

  const add = (files: FileList | null) => {
    const usable = Array.from(files || []).filter(f => isPdf(f) || f.type.startsWith('image/'));
    if (files?.length && !usable.length) return setError('Add a photo (JPG or PNG) or a PDF.');
    change([...items, ...usable.map(file => ({ id: nextId++, file, preview: isPdf(file) ? undefined : URL.createObjectURL(file) }))]);
  };

  const remove = (item: Item) => {
    if (item.preview) URL.revokeObjectURL(item.preview);
    change(items.filter(i => i !== item));
  };

  const move = (i: number, by: number) => {
    const next = [...items];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    change(next);
  };

  const minKB = Number(min);
  const maxKB = Number(max);
  const validRange = maxKB >= 10 && minKB >= 0 && minKB < maxKB;
  const only = items.length === 1 && isPdf(items[0].file) ? items[0].file : null;
  const alreadyFits = !!only && only.size >= minKB * 1024 && only.size <= maxKB * 1000;

  const make = async () => {
    setBusy(true);
    setError('');
    setResult(null);
    try {
      const res = await makeCertificatePdf(items.map(i => i.file), minKB, maxKB);
      setResult({ ...res, url: URL.createObjectURL(res.blob) });
    } catch (err) {
      const text = (err as Error).message || '';
      setError(/^(That is|These|This)|has a password/.test(text) ? text : 'One of the files could not be read. Remove it and add it again.');
    } finally {
      setBusy(false);
    }
  };

  const kb = result ? result.blob.size / 1024 : 0;

  return (
    <SmartShell tool={smartTool('pdf')}>
      <section className="card p-4 sm:p-6">
        <h2 className="font-display text-[20px] font-bold text-fg mb-4">Pages</h2>
        {items.length > 0 && (
          <ul className="space-y-2 mb-4">
            {items.map((item, i) => (
              <li key={item.id} className="card-sunk p-2.5 flex items-center gap-3">
                <span className="w-12 h-14 shrink-0 rounded-md border border-line bg-surface overflow-hidden flex items-center justify-center">
                  {item.preview
                    ? <img src={item.preview} alt="" className="w-full h-full object-cover" />
                    : <FileText size={20} className="text-fg-muted" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[14px] font-semibold text-fg truncate">{item.file.name}</span>
                  <span className="block text-[12.5px] text-fg-muted">{(item.file.size / 1024).toFixed(0)} KB</span>
                </span>
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="btn btn-quiet btn-sm px-2.5" aria-label={`Move ${item.file.name} up`}><ArrowUp size={15} /></button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} className="btn btn-quiet btn-sm px-2.5" aria-label={`Move ${item.file.name} down`}><ArrowDown size={15} /></button>
                <button type="button" onClick={() => remove(item)} className="btn btn-quiet btn-sm px-2.5 text-fail" aria-label={`Remove ${item.file.name}`}><X size={15} /></button>
              </li>
            ))}
          </ul>
        )}
        <label
          className="affix-box p-6 text-center block cursor-pointer"
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); add(e.dataTransfer.files); }}
        >
          <span className="btn btn-quiet btn-sm pointer-events-none"><Plus size={15} /> Add photos or a PDF</span>
          <span className="block mt-2.5 text-[13px] text-fg-muted">Up to 12 pages, in the order you want them</span>
          <input
            type="file" multiple accept="image/*,application/pdf,.pdf" className="sr-only"
            onChange={e => { add(e.target.files); e.target.value = ''; }}
          />
        </label>

        <div className="mt-6 flex flex-wrap items-end gap-3">
          <label className="block w-28">
            <span className="label-field block mb-1">Minimum KB</span>
            <input type="number" inputMode="numeric" min={0} value={min} onChange={e => { setMin(e.target.value); setResult(null); }} className="field" />
          </label>
          <label className="block w-28">
            <span className="label-field block mb-1">Maximum KB</span>
            <input type="number" inputMode="numeric" min={10} value={max} onChange={e => { setMax(e.target.value); setResult(null); }} className="field" />
          </label>
          <button type="button" onClick={make} disabled={busy || !items.length || !validRange} className="btn btn-primary">
            {busy && <Loader2 size={16} className="animate-spin" />}
            {busy ? 'Making PDF' : 'Make PDF'}
          </button>
        </div>
        {!validRange && <p className="mt-3 text-[13px] text-fail">The maximum must be 10 KB or more, and above the minimum.</p>}
        {alreadyFits && !result && (
          <p className="mt-3 text-[13px] text-success">
            This PDF is {(only!.size / 1024).toFixed(0)} KB, already inside your range. Upload the original as it is.
          </p>
        )}
        {error && <p role="alert" className="mt-3 text-[13px] text-fail">{error}</p>}

        {result && (
          <div className="card-sunk p-4 mt-5" role="status">
            <p className="text-[16px] font-bold text-fg">
              {kb.toFixed(0)} KB, {result.pages} page{result.pages === 1 ? '' : 's'}
            </p>
            {result.blob.size < minKB * 1024 ? (
              <p className="mt-1 text-[13px] text-fail">Below your {minKB} KB minimum. Add a larger or clearer photo of the page.</p>
            ) : result.dpi < 90 ? (
              <p className="mt-1 text-[13px] text-warn">The pages were reduced a lot. Zoom in and check that small text can be read, or add fewer pages.</p>
            ) : (
              <p className="mt-1 text-[13px] text-success">Inside your {minKB}–{maxKB} KB range. Open it once and check the small text.</p>
            )}
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" onClick={() => downloadBlob(result.blob, 'certificate.pdf')} className="btn btn-primary btn-sm"><Download size={15} /> Download PDF</button>
              <a href={result.url} target="_blank" rel="noopener" className="btn btn-quiet btn-sm"><ExternalLink size={15} /> Open to check</a>
            </div>
          </div>
        )}
      </section>
    </SmartShell>
  );
}
