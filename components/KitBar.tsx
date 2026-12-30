import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FolderHeart, Save } from 'lucide-react';
import { Language } from '../types';
import { TRANSLATIONS } from '../constants';
import { rotateImage } from '../utils/files';
import { loadKit, saveToKit, type Kit } from '../utils/formKit';

interface Source {
  url: string | null;
  rotation: number;
}

interface KitBarProps {
  lang: Language;
  examId: string;
  photo: Source;
  sign: Source;
  /** Something has been made, so offering to save it is useful. */
  done: boolean;
  onLoad: (photo?: string, sign?: string) => void;
}

/** Loads the saved photo and signature into the resizer, or offers to save them. */
export default function KitBar({ lang, examId, photo, sign, done, onLoad }: KitBarProps) {
  const t = TRANSLATIONS[lang];
  const [kit, setKit] = useState<Kit>({});
  const [message, setMessage] = useState('');

  useEffect(() => { loadKit().then(setKit); }, []);

  // UPSC takes a different signature picture: three signatures, not one.
  const signSlot = examId === 'upsc' ? 'triple' : 'signature';
  const savedSign = kit[signSlot]?.url;
  const empty = !photo.url && !sign.url;

  const save = async () => {
    try {
      if (photo.url) await saveToKit('photo', await rotateImage(photo.url, photo.rotation));
      if (sign.url) await saveToKit(signSlot, await rotateImage(sign.url, sign.rotation));
      setKit(await loadKit());
      setMessage(t.kitSaved);
    } catch {
      setMessage(t.kitFailed);
    }
  };

  if (empty && (kit.photo || savedSign)) {
    return (
      <div className="card p-4 flex flex-wrap items-center gap-3">
        <FolderHeart size={18} className="text-signal shrink-0" />
        <p className="text-[14px] text-ink flex-1 min-w-[180px]">{t.kitFound}</p>
        <button type="button" onClick={() => onLoad(kit.photo?.url, savedSign)} className="btn btn-primary btn-sm">{t.kitUse}</button>
        <Link to="/my-form-kit" className="btn btn-quiet btn-sm">{t.kitOpen}</Link>
      </div>
    );
  }

  const unsaved = (photo.url && photo.url !== kit.photo?.url) || (sign.url && sign.url !== savedSign);
  if (!done || (!unsaved && !message)) return null;

  return (
    <div className="card p-4 flex flex-wrap items-center gap-3">
      <Save size={18} className="text-signal shrink-0" />
      <p role="status" className="text-[14px] text-ink flex-1 min-w-[180px]">{message || t.kitOffer}</p>
      {message
        ? <Link to="/my-form-kit" className="btn btn-quiet btn-sm">{t.kitOpen}</Link>
        : <button type="button" onClick={save} className="btn btn-quiet btn-sm">{t.kitSave}</button>}
    </div>
  );
}
