import { canvasToJpeg, loadImage } from './files';

/** Long side of an A4 page at 200 DPI: enough for small print, light on phones. */
const LONG_SIDE = 2339;
export const MAX_PAGES = 12;

export interface PdfResult {
  blob: Blob;
  pages: number;
  /** Effective print resolution of the pages; low means small text suffers. */
  dpi: number;
}

const draw = (source: CanvasImageSource, w: number, h: number) => {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(w));
  canvas.height = Math.max(1, Math.round(h));
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
};

const imagePage = async (file: File) => {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const scale = Math.min(1, LONG_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    return draw(img, img.naturalWidth * scale, img.naturalHeight * scale);
  } finally {
    URL.revokeObjectURL(url);
  }
};

const pdfPages = async (file: File, room: number) => {
  // The legacy build is used because many visitors are on older Android phones.
  const [pdfjs, worker] = await Promise.all([
    import('pdfjs-dist/legacy/build/pdf.mjs'),
    import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'),
  ]);
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
  try {
    const doc = await task.promise;
    if (doc.numPages > room) throw new Error(`That is more than ${MAX_PAGES} pages. Add only the pages the form asks for.`);
    const pages: HTMLCanvasElement[] = [];
    for (let n = 1; n <= doc.numPages; n++) {
      const page = await doc.getPage(n);
      const base = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: LONG_SIDE / Math.max(base.width, base.height) });
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(viewport.width);
      canvas.height = Math.round(viewport.height);
      await page.render({ canvasContext: canvas.getContext('2d')!, viewport }).promise;
      pages.push(canvas);
    }
    return pages;
  } catch (err) {
    if ((err as Error).name === 'PasswordException') {
      throw new Error(`${file.name} has a password. Save a copy without the password and add that.`);
    }
    throw err;
  } finally {
    await task.destroy();
  }
};

export const isPdf = (f: File) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name);

const readPages = async (files: File[]) => {
  const pages: HTMLCanvasElement[] = [];
  for (const file of files) {
    const room = MAX_PAGES - pages.length;
    if (room < 1) throw new Error(`That is more than ${MAX_PAGES} pages. Add only the pages the form asks for.`);
    if (isPdf(file)) pages.push(...(await pdfPages(file, room)));
    else pages.push(await imagePage(file));
  }
  return pages;
};

/** Best first. Quality drops before resolution, since text survives it better. */
const LADDER: [scale: number, quality: number][] = [
  [1, 0.92], [1, 0.82], [1, 0.72], [1, 0.6], [0.85, 0.6], [0.85, 0.5], [0.72, 0.5],
  [0.72, 0.42], [0.6, 0.42], [0.6, 0.34], [0.5, 0.34], [0.42, 0.34], [0.35, 0.3], [0.28, 0.28],
];

const A4: [number, number] = [595.28, 841.89];

const pack = async (jpegs: Blob[], pages: HTMLCanvasElement[]) => {
  const { jsPDF } = await import('jspdf');
  let doc: InstanceType<typeof jsPDF> | undefined;
  for (let i = 0; i < pages.length; i++) {
    const wide = pages[i].width > pages[i].height;
    const orientation = wide ? 'landscape' : 'portrait';
    if (doc) doc.addPage('a4', orientation);
    else doc = new jsPDF({ unit: 'pt', format: 'a4', orientation });
    const [pw, ph] = wide ? [A4[1], A4[0]] : A4;
    const fit = Math.min(pw / pages[i].width, ph / pages[i].height);
    const [w, h] = [pages[i].width * fit, pages[i].height * fit];
    doc.addImage(new Uint8Array(await jpegs[i].arrayBuffer()), 'JPEG', (pw - w) / 2, (ph - h) / 2, w, h);
  }
  return doc!.output('blob');
};

/**
 * One PDF from photos and PDFs, inside the KB range.
 *
 * The ceiling counts 1 KB as 1000 bytes and the floor as 1024, so the result
 * passes whichever way the portal counts.
 */
export const makeCertificatePdf = async (files: File[], minKB: number, maxKB: number): Promise<PdfResult> => {
  const pages = await readPages(files);
  const max = maxKB * 1000;
  const min = minKB * 1024;

  const attempt = async (scale: number, quality: number): Promise<PdfResult | null> => {
    const jpegs: Blob[] = [];
    let total = 0;
    for (const page of pages) {
      const src = scale === 1 ? page : draw(page, page.width * scale, page.height * scale);
      const jpeg = await canvasToJpeg(src, quality);
      jpegs.push(jpeg);
      total += jpeg.size;
      if (total > max) return null;
    }
    const blob = await pack(jpegs, pages);
    if (blob.size > max) return null;
    const longest = Math.max(...pages.map(p => Math.max(p.width, p.height)));
    return { blob, pages: pages.length, dpi: Math.round((longest * scale) / 11.69) };
  };

  let best: PdfResult | null = null;
  for (const [i, [scale, quality]] of LADDER.entries()) {
    best = await attempt(scale, quality);
    if (best) {
      // The step above was too big and this one may be well under the limit, so
      // look between the two for a sharper result.
      if (i > 0) {
        let [lo, hi] = [0, 1];
        const [upScale, upQuality] = LADDER[i - 1];
        for (let n = 0; n < 3 && best.blob.size < max * 0.92; n++) {
          const mid = (lo + hi) / 2;
          const closer = await attempt(scale + (upScale - scale) * mid, quality + (upQuality - quality) * mid);
          if (closer) { best = closer; lo = mid; } else hi = mid;
        }
      }
      // A small or plain page can land under the floor. Encode it larger; stop
      // as soon as it is inside the range.
      if (best.blob.size < min && scale === 1 && quality === LADDER[0][1]) {
        for (const [s, q] of [[1, 1], [1.4, 0.95], [1.8, 0.97], [2.2, 1]]) {
          const bigger = await attempt(s, q);
          if (!bigger) break;
          best = { ...bigger, dpi: best.dpi };
          if (bigger.blob.size >= min) break;
        }
      }
      return best;
    }
  }
  throw new Error(
    pages.length > 1
      ? `These ${pages.length} pages cannot be read at ${maxKB} KB. Add fewer pages or raise the limit.`
      : `This page cannot be read at ${maxKB} KB. Crop it closer or raise the limit.`,
  );
};
