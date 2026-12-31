/**
 * The saved photo and signatures, in IndexedDB on the user's own device.
 * Nothing is written unless the user presses save.
 */
export type KitSlot = 'photo' | 'signature' | 'triple';

export interface KitItem {
  slot: KitSlot;
  url: string;
  savedAt: number;
}

export type Kit = Partial<Record<KitSlot, KitItem>>;

const STORE = 'items';

const open = (): Promise<IDBDatabase> =>
  new Promise((resolve, reject) => {
    const req = indexedDB.open('photoresizer-form-kit', 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'slot' });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

const run = async <T,>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> => {
  const db = await open();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const req = fn(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(req.result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
};

/** Empty when nothing is saved or the browser blocks storage. */
export const loadKit = async (): Promise<Kit> => {
  try {
    const items = await run<KitItem[]>('readonly', s => s.getAll());
    return Object.fromEntries(items.map(i => [i.slot, i]));
  } catch {
    return {};
  }
};

export const saveToKit = (slot: KitSlot, url: string) =>
  run('readwrite', s => s.put({ slot, url, savedAt: Date.now() } satisfies KitItem));

export const removeFromKit = (slot: KitSlot) => run('readwrite', s => s.delete(slot));

export const deleteKit = () => run('readwrite', s => s.clear());

export const savedAgo = (savedAt: number) => {
  const days = Math.floor((Date.now() - savedAt) / 86_400_000);
  return days < 1 ? 'Saved today' : days === 1 ? 'Saved yesterday' : `Saved ${days} days ago`;
};
