import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Loader2, Save } from 'lucide-react';
import ImageUploader from '../../components/ImageUploader';
import { smartTool } from '../../data/smartTools';
import { downloadBlob, rotateImage } from '../../utils/files';
import { saveToKit } from '../../utils/formKit';
import { readFileAsDataURL } from '../../utils/imageProcessing';
import { joinSignatures } from '../../utils/tripleSignature';
import SmartShell from './SmartShell';

const NAMES = ['First signature', 'Second signature', 'Third signature'];

export default function TripleSignature() {
  const [signs, setSigns] = useState<(string | null)[]>([null, null, null]);
  const [result, setResult] = useState<{ blob: Blob; url: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url); }, [result]);

  const set = (i: number, url: string | null) => {
    setSigns(s => s.map((v, n) => (n === i ? url : v)));
    setResult(null);
    setError('');
    setMessage('');
  };

  const ready = signs.every(Boolean);
  const repeated = new Set(signs.filter(Boolean)).size < signs.filter(Boolean).length;

  const join = async () => {
    setBusy(true);
    setError('');
    try {
      const blob = await joinSignatures(signs as string[]);
      setResult({ blob, url: URL.createObjectURL(blob) });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    try {
      await saveToKit('triple', await readFileAsDataURL(new File([result!.blob], 'signature.jpg', { type: 'image/jpeg' })));
      setMessage('Saved in your form kit on this device.');
    } catch {
      setMessage('This browser did not allow saving. Download the file instead.');
    }
  };

  const kb = result ? result.blob.size / 1024 : 0;

  return (
    <SmartShell tool={smartTool('triple')}>
      <section className="card p-4 sm:p-6">
        <div className="grid gap-6 md:grid-cols-3">
          {NAMES.map((name, i) => (
            <div key={name}>
              <ImageUploader
                title={name} hint="Black ink on plain white paper" image={signs[i]} paste={false} lang="en"
                onUpload={async file => set(i, await readFileAsDataURL(file))}
                onClear={() => set(i, null)}
                onRotate={async deg => signs[i] && deg && set(i, await rotateImage(signs[i]!, deg))}
                onCropApply={url => set(i, url)}
              />
            </div>
          ))}
        </div>
        {repeated && (
          <p role="alert" className="mt-5 text-[13px] text-fail">
            Two of these are the same picture. UPSC asks you to sign three times, so add a separate signature in each box.
          </p>
        )}
        <button type="button" onClick={join} disabled={!ready || repeated || busy} className="btn btn-primary mt-6">
          {busy && <Loader2 size={16} className="animate-spin" />} Join signatures
        </button>
        {error && <p role="alert" className="mt-3 text-[13px] text-fail">{error}</p>}

        {result && (
          <div className="mt-6 grid gap-5 sm:grid-cols-[220px_1fr] items-center">
            <img src={result.url} alt="Your three signatures joined" width={220} height={220} className="rounded-xl border border-line bg-white" />
            <div>
              <p className="text-[16px] font-bold text-fg">500 × 500 px, {kb.toFixed(1)} KB</p>
              <p className={`mt-1 text-[13px] ${kb >= 20 ? 'text-success' : 'text-fail'}`}>
                {kb >= 20 ? 'Inside the UPSC range of 20–100 KB.' : 'Below the UPSC minimum of 20 KB. Use a clearer, larger photo of each signature.'}
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <button type="button" onClick={() => downloadBlob(result.blob, 'signature.jpg')} className="btn btn-primary btn-sm"><Download size={15} /> Download signature.jpg</button>
                <button type="button" onClick={save} className="btn btn-quiet btn-sm"><Save size={15} /> Save in my form kit</button>
              </div>
              {message && <p role="status" className="mt-3 text-[13px] text-fg-muted">{message}</p>}
              <Link to="/?exam=upsc" className="mt-3 inline-block text-[13px] font-semibold text-brand-600 hover:underline">Now make the UPSC photo</Link>
            </div>
          </div>
        )}
      </section>
    </SmartShell>
  );
}
