export type SavedSession = {
  id: string
  createdAt: number
  clientName: string
  clientFirstName?: string
  emailAddress?: string
  mobileNumber?: string
  consentedToSave?: boolean
  cardTitle: string
  backTitle?: string
  frontPhrase: string
  reflection: string
  cardMessage: string
  soulSymbols?: string
  answers: string[]
  oraclePortraitPrompt?: string
  artworkBase64?: string
}

const DB_NAME = 'oracleme-practitioner'
const DB_VERSION = 1
const STORE = 'sessions'

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available in this browser.'))
      return
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onerror = () => reject(request.error ?? new Error('Could not open session storage.'))
    request.onsuccess = () => resolve(request.result)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: 'id' })
      }
    }
  })
}

export async function saveSession(session: SavedSession): Promise<void> {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite')
    tx.oncomplete = () => {
      db.close()
      resolve()
    }
    tx.onerror = () => reject(tx.error ?? new Error('Could not save session.'))
    tx.objectStore(STORE).put(session)
  })
}

export async function listSessions(): Promise<SavedSession[]> {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly')
    const request = tx.objectStore(STORE).getAll()
    request.onsuccess = () => {
      db.close()
      const rows = (request.result as SavedSession[]) ?? []
      resolve(rows.sort((a, b) => b.createdAt - a.createdAt))
    }
    request.onerror = () => reject(request.error ?? new Error('Could not load sessions.'))
  })
}

export async function getSession(id: string): Promise<SavedSession | null> {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly')
    const request = tx.objectStore(STORE).get(id)
    request.onsuccess = () => {
      db.close()
      resolve((request.result as SavedSession) ?? null)
    }
    request.onerror = () => reject(request.error ?? new Error('Could not load session.'))
  })
}

export async function deleteSession(id: string): Promise<void> {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite')
    tx.oncomplete = () => {
      db.close()
      resolve()
    }
    tx.onerror = () => reject(tx.error ?? new Error('Could not delete session.'))
    tx.objectStore(STORE).delete(id)
  })
}
