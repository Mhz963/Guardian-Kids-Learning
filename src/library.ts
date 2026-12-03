/* My Library: the child's own work, kept on this device only (IndexedDB), never sent anywhere.
 * Each item keeps what is needed to open it again and carry on editing, plus a small picture for the shelf. */

export type LibraryItem = {
  id: string
  kind: 'colouring'
  /** the colouring page it was made on ('blank' for the scribble page) */
  page: string
  profileId: string | null
  created: number
  updated: number
  /** the painted layer only, so the page's lines stay crisp when it is opened again */
  paint: Blob
  /** the finished look (paint and lines together), for the shelf and for saving to the device */
  picture: Blob
}

const DB = 'gk-library', STORE = 'items'
let dbp: Promise<IDBDatabase> | null = null
function db(): Promise<IDBDatabase> {
  return (dbp ??= new Promise((ok, fail) => {
    const r = indexedDB.open(DB, 1)
    r.onupgradeneeded = () => { r.result.createObjectStore(STORE, { keyPath: 'id' }).createIndex('profile', 'profileId') }
    r.onsuccess = () => ok(r.result)
    r.onerror = () => { dbp = null; fail(r.error) }
  }))
}
function tx<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return db().then(d => new Promise<T>((ok, fail) => {
    const t = d.transaction(STORE, mode), r = run(t.objectStore(STORE))
    t.oncomplete = () => ok(r.result)
    t.onerror = () => fail(t.error)
  }))
}

export const listItems = async (profileId: string | null): Promise<LibraryItem[]> => {
  const all = await tx<LibraryItem[]>('readonly', s => s.getAll())
  return all.filter(i => !profileId || i.profileId === profileId).sort((a, b) => b.updated - a.updated)
}
export const getItem = (id: string) => tx<LibraryItem | undefined>('readonly', s => s.get(id))
export const putItem = (item: LibraryItem) => tx('readwrite', s => s.put(item)).then(() => item)
export const deleteItem = (id: string) => tx('readwrite', s => s.delete(id)).then(() => undefined)
export const newId = () => `w${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

/** Ask the browser to keep the library even when the device is short of space (where it supports this). */
export const keepLibrary = () => { navigator.storage?.persist?.().catch(() => undefined) }

export const canvasBlob = (c: HTMLCanvasElement, type = 'image/png', q?: number) =>
  new Promise<Blob>((ok, fail) => c.toBlob(b => (b ? ok(b) : fail(new Error('could not save the picture'))), type, q))

export const blobImage = (b: Blob) => new Promise<HTMLImageElement>((ok, fail) => {
  const url = URL.createObjectURL(b), img = new Image()
  img.onload = () => { URL.revokeObjectURL(url); ok(img) }
  img.onerror = () => { URL.revokeObjectURL(url); fail(new Error('could not open the picture')) }
  img.src = url
})
