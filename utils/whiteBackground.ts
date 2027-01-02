import { canvasToJpeg, loadImage } from './files';

const MAX_SIDE = 3000;

/** True when part of the picture is already see-through, as in a cut-out PNG. */
const hasTransparency = (img: HTMLImageElement) => {
  const scale = Math.min(1, 200 / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  let clear = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i] < 250) clear++;
  return clear > canvas.width * canvas.height * 0.01;
};

export interface WhiteResult {
  blob: Blob;
  width: number;
  height: number;
}

/**
 * Puts a photo on plain white. A picture that is already cut out is only
 * flattened; anything else goes through the cut-out model first. The model is
 * the heaviest thing on the site, so it is imported only when it is needed.
 */
export const onWhite = async (file: File): Promise<WhiteResult> => {
  const url = URL.createObjectURL(file);
  let cutUrl = '';
  try {
    let img = await loadImage(url);
    if (!hasTransparency(img)) {
      try {
        const { removeBackground } = await import('@imgly/background-removal');
        cutUrl = URL.createObjectURL(await removeBackground(url));
      } catch (err) {
        console.error('Background removal failed', err);
        throw new Error('The background remover could not load. Check your connection and try again.');
      }
      img = await loadImage(cutUrl);
    }
    const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return { blob: await canvasToJpeg(canvas, 0.95), width: canvas.width, height: canvas.height };
  } finally {
    URL.revokeObjectURL(url);
    if (cutUrl) URL.revokeObjectURL(cutUrl);
  }
};
