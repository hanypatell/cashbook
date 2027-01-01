import { useState } from 'react'
import { CheckCircle2, Circle, MoreVertical, Pencil, Plus, Trash2 } from 'lucide-react'
import { deleteBook, renameBook } from './data'
import { friendlyError } from './util'
import { toast } from './toast'
import { Confirm, NameDialog, Sheet } from './ui'

export default function BooksSheet({ uid, books, currentId, onPick, onNew, onClose }) {
  const [menuFor, setMenuFor] = useState(null)
  const [renaming, setRenaming] = useState(null)
  const [deleting, setDeleting] = useState(null)

  return (
    <Sheet title="Cash Books" onClose={onClose}>
      <div className="overflow-hidden rounded-2xl bg-canvas">
        {books.map((b, i) => (
          <div key={b.id} className={`relative flex items-center ${i ? 'border-t border-black/5' : ''}`}>
            <button onClick={() => onPick(b.id)} className="flex flex-1 items-center gap-3 px-4 py-4 text-left active:bg-black/5">
              {b.id === currentId
                ? <CheckCircle2 size={24} className="shrink-0 fill-in text-white" />
                : <Circle size={24} className="shrink-0 text-black/25" />}
              <span className="text-[17px]">{b.name}</span>
            </button>
            <button onClick={() => setMenuFor(menuFor === b.id ? null : b.id)} className="grid size-12 place-items-center text-muted" aria-label={`More for ${b.name}`}>
              <MoreVertical size={20} />
            </button>
            {menuFor === b.id && (
              <div className="absolute top-11 right-3 z-10 w-40 overflow-hidden rounded-xl bg-white shadow-lg ring-1 ring-black/10 animate-fade">
                <button onClick={() => { setRenaming(b); setMenuFor(null) }} className="flex w-full items-center gap-2 px-4 py-3 active:bg-black/5"><Pencil size={16} /> Rename</button>
                <button onClick={() => { setDeleting(b); setMenuFor(null) }} className="flex w-full items-center gap-2 px-4 py-3 text-out active:bg-black/5"><Trash2 size={16} /> Delete</button>
              </div>
            )}
          </div>
        ))}
      </div>

      <button onClick={onNew} className="press mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-opt py-4 text-lg font-semibold text-white">
        <Plus size={22} /> New Cash Book
      </button>

      {renaming && (
        <NameDialog
          title="Rename book" initial={renaming.name}
          onSave={(name) => { renameBook(uid, renaming.id, name).catch((e) => toast(friendlyError(e), 'error')); setRenaming(null) }}
          onClose={() => setRenaming(null)}
        />
      )}
      {deleting && (
        <Confirm
          title={`Delete "${deleting.name}"?`}
          message="The book and every entry in it will be deleted for good. This cannot be undone."
          confirmLabel="Delete book"
          onConfirm={async () => {
            try { await deleteBook(uid, deleting.id); toast('Book deleted') } catch (e) { toast(friendlyError(e), 'error') }
            setDeleting(null)
          }}
          onClose={() => setDeleting(null)}
        />
      )}
    </Sheet>
  )
}
