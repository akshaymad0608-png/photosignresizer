import { canvasToJpeg, loadImage } from './files';

const SIZE = 500;
const MAX_BYTES = 100_000;

/** Lifts the paper to white, keeps the ink, and trims the empty border. */
const cleanInk = (img: HTMLImageElement) => {
  const scale = Math.min(1, 1200 / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const { data, width, height } = image;

  const histogram = new Uint32Array(256);
  const luma = new Uint8Array(width * height);
  for (let p = 0; p < luma.length; p++) {
    luma[p] = 0.299 * data[p * 4] + 0.587 * data[p * 4 + 1] + 0.114 * data[p * 4 + 2];
    histogram[luma[p]]++;
  }
  const percentile = (share: number) => {
    let seen = 0;
    for (let l = 0; l < 256; l++) {
      seen += histogram[l];
      if (seen >= share * luma.length) return l;
    }
    return 255;
  };
  // Paper is most of a cropped signature, so the median is paper.
  const white = percentile(0.5) * 0.86;
  const black = percentile(0.004);
  if (white - black < 40) throw new Error('faint');

  let [left, top, right, bottom] = [width, height, -1, -1];
  for (let p = 0; p < luma.length; p++) {
    const v = Math.max(0, Math.min(255, ((luma[p] - black) / (white - black)) * 255));
    data[p * 4] = data[p * 4 + 1] = data[p * 4 + 2] = v;
    if (v < 140) {
      const x = p % width;
      const y = (p - x) / width;
      if (x < left) left = x;
      if (x > right) right = x;
      if (y < top) top = y;
      if (y > bottom) bottom = y;
    }
  }
  if (right <= left || bottom <= top) throw new Error('faint');
  ctx.putImageData(image, 0, 0);
  return { canvas, left, top, w: right - left + 1, h: bottom - top + 1 };
};

/** Three signatures, one below the other, on one 500 x 500 px white JPG. */
export const joinSignatures = async (urls: string[]): Promise<Blob> => {
  const inks = await Promise.all(
    urls.map(async (url, i) => {
      try {
        return cleanInk(await loadImage(url));
      } catch {
        throw new Error(`Signature ${i + 1} is too faint to read. Use a black pen and take the photo in better light.`);
      }
    }),
  );
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, SIZE, SIZE);
  ctx.imageSmoothingQuality = 'high';

  const cell = SIZE / 3;
  const [maxW, maxH] = [SIZE - 60, cell - 36];
  // One scale for all three, so they look like one person signed one sheet.
  const scale = Math.min(...inks.map(k => Math.min(maxW / k.w, maxH / k.h)));
  inks.forEach((k, i) => {
    const [w, h] = [k.w * scale, k.h * scale];
    ctx.drawImage(k.canvas, k.left, k.top, k.w, k.h, (SIZE - w) / 2, cell * i + (cell - h) / 2, w, h);
  });

  let quality = 1;
  let blob = await canvasToJpeg(canvas, quality);
  while (blob.size > MAX_BYTES && quality > 0.3) {
    quality -= 0.05;
    blob = await canvasToJpeg(canvas, quality);
  }
  return blob;
};
