import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Loader2, Save } from 'lucide-react';
import ImageUploader from '../../components/ImageUploader';
import { smartTool } from '../../data/smartTools';
import { downloadBlob } from '../../utils/files';
import { saveToKit } from '../../utils/formKit';
import { readFileAsDataURL } from '../../utils/imageProcessing';
import { onWhite, type WhiteResult } from '../../utils/whiteBackground';
import SmartShell from './SmartShell';

export default function WhiteBackground() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<(WhiteResult & { url: string }) | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  // A new photo can be picked while the last one is still being cut out.
  const run = useRef(0);

  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url); }, [result]);

  const pick = async (next: File | null) => {
    const id = ++run.current;
    setBusy(false);
    setResult(null);
    setError('');
    setMessage('');
    setFile(next);
    const url = next ? await readFileAsDataURL(next) : null;
    if (id === run.current) setPreview(url);
  };

  const make = async () => {
    const id = ++run.current;
    setBusy(true);
    setError('');
    try {
      const done = await onWhite(file!);
      if (id === run.current) setResult({ ...done, url: URL.createObjectURL(done.blob) });
    } catch (err) {
      if (id === run.current) setError((err as Error).message);
    } finally {
      if (id === run.current) setBusy(false);
    }
  };

  const save = async () => {
    try {
      await saveToKit('photo', await readFileAsDataURL(new File([result!.blob], 'photo.jpg', { type: 'image/jpeg' })));
      setMessage('Saved in your form kit on this device.');
    } catch {
      setMessage('This browser did not allow saving. Download the file instead.');
    }
  };

  return (
    <SmartShell tool={smartTool('white-bg')}>
      <section className="card p-4 sm:p-6">
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <ImageUploader
              title="Your photo" hint="JPG, PNG or WebP" image={preview} lang="en"
              onUpload={pick} onClear={() => pick(null)}
            />
            <button type="button" onClick={make} disabled={!preview || busy} className="btn btn-primary mt-5">
              {busy && <Loader2 size={16} className="animate-spin" />} {busy ? 'Working…' : 'Make background white'}
            </button>
            {busy && (
              <p role="status" className="mt-3 text-[13px] text-fg-muted">
                The first photo takes longer, because the cut-out model has to download. Keep this page open.
              </p>
            )}
            {error && <p role="alert" className="mt-3 text-[13px] text-fail">{error}</p>}
          </div>

          {result && (
            <div>
              <img src={result.url} alt="Your photo on a white background" className="max-h-80 w-auto max-w-full rounded-xl border border-line bg-white" />
              <p className="mt-3 text-[16px] font-bold text-fg">
                {result.width} × {result.height} px, {(result.blob.size / 1024).toFixed(0)} KB
              </p>
              <p className="mt-1 text-[13px] text-fg-muted">Look closely at the hair, ears and shoulders before you use it.</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <button type="button" onClick={() => downloadBlob(result.blob, 'photo-white-background.jpg')} className="btn btn-primary btn-sm"><Download size={15} /> Download JPG</button>
                <button type="button" onClick={save} className="btn btn-quiet btn-sm"><Save size={15} /> Save in my form kit</button>
              </div>
              {message && <p role="status" className="mt-3 text-[13px] text-fg-muted">{message}</p>}
              <Link to="/" className="mt-3 inline-block text-[13px] font-semibold text-brand-600 hover:underline">Next, set the size for your exam</Link>
            </div>
          )}
        </div>
      </section>
    </SmartShell>
  );
}
