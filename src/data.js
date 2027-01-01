import { collection, deleteDoc, doc, getDocs, onSnapshot, setDoc, updateDoc, writeBatch } from 'firebase/firestore'
import { db } from './firebase'

// users/{uid}/books/{bookId}/entries/{entryId}
const booksCol = (uid) => collection(db, 'users', uid, 'books')
const entriesCol = (uid, bookId) => collection(db, 'users', uid, 'books', bookId, 'entries')

const list = (snap) => snap.docs.map((d) => ({ id: d.id, ...d.data() }))

export function watchBooks(uid, onData, onError) {
  return onSnapshot(booksCol(uid), (s) => {
    onData(list(s).sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })))
  }, onError)
}

export function watchEntries(uid, bookId, onData, onError) {
  return onSnapshot(entriesCol(uid, bookId), (s) => onData(list(s)), onError)
}

// Writes are not awaited by the screens: Firestore saves them on the phone at once
// and sends them when there is internet. The promise only settles after the server answers.
export function createBook(uid, name) {
  const ref = doc(booksCol(uid))
  return { id: ref.id, done: setDoc(ref, { name, createdAt: Date.now() }) }
}

export const renameBook = (uid, bookId, name) => updateDoc(doc(booksCol(uid), bookId), { name })

async function deleteEntriesOf(uid, bookId) {
  const snap = await getDocs(entriesCol(uid, bookId))
  for (let i = 0; i < snap.docs.length; i += 400) {
    const batch = writeBatch(db)
    snap.docs.slice(i, i + 400).forEach((d) => batch.delete(d.ref))
    await batch.commit()
  }
}

export async function deleteBook(uid, bookId) {
  await deleteEntriesOf(uid, bookId)
  await deleteDoc(doc(booksCol(uid), bookId))
}

export const deleteAllEntries = deleteEntriesOf

export function saveEntry(uid, bookId, entry, id) {
  const now = Date.now()
  if (id) return updateDoc(doc(entriesCol(uid, bookId), id), { ...entry, updatedAt: now })
  return setDoc(doc(entriesCol(uid, bookId)), { ...entry, createdAt: now, updatedAt: now })
}

export const deleteEntry = (uid, bookId, id) => deleteDoc(doc(entriesCol(uid, bookId), id))
