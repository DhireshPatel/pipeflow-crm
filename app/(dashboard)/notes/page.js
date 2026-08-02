'use client';

import { useCallback, useEffect, useState } from 'react';
import { StickyNote, Pencil, Trash2, Building2 } from 'lucide-react';
import { motion } from 'framer-motion';
import PageHeader from '@/components/ui/PageHeader';
import EmptyState from '@/components/ui/EmptyState';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import Pagination from '@/components/ui/Pagination';
import NoteFormModal from '@/components/notes/NoteFormModal';
import { useToast } from '@/hooks/useToast';
import { listNotes, createNote, updateNote, deleteNote } from '@/services/notes';
import styles from './notes.module.css';

const PAGE_SIZE = 12;

export default function NotesPage() {
  const { success, error: showError } = useToast();

  const [notes, setNotes] = useState(null);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const fetchNotes = useCallback(async () => {
    try {
      const { data, count } = await listNotes({ search: debouncedSearch, page, pageSize: PAGE_SIZE });
      setNotes(data);
      setTotal(count);
    } catch (err) {
      console.error('listNotes failed:', err);
      showError(err?.message || 'Could not load notes.');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, page]);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  function openAddModal() {
    setEditingNote(null);
    setFormOpen(true);
  }

  async function handleFormSubmit(payload) {
    setSaving(true);
    try {
      if (editingNote) {
        await updateNote(editingNote.id, payload);
        success('Note updated');
      } else {
        await createNote(payload);
        success('Note added');
      }
      setFormOpen(false);
      fetchNotes();
    } catch (err) {
      showError(err.message || 'Could not save this note.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteNote(deleteTarget.id);
      success('Note deleted');
      setDeleteTarget(null);
      fetchNotes();
    } catch (err) {
      showError('Could not delete this note.');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Notes"
        subtitle={total ? `${total} note${total === 1 ? '' : 's'}` : ''}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search notes…"
        actionLabel="Add note"
        onAction={openAddModal}
      />

      {notes === null ? (
        <div className={styles.grid}>
          {[0, 1, 2].map((i) => (
            <div key={i} className={`skeleton ${styles.skeletonCard}`} />
          ))}
        </div>
      ) : notes.length === 0 ? (
        <div className="card">
          <EmptyState icon={StickyNote} title="No notes yet" description="Add your first note to get started." actionLabel="Add note" onAction={openAddModal} />
        </div>
      ) : (
        <div className={styles.grid}>
          {notes.map((note, i) => (
            <motion.div
              key={note.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: i * 0.03 }}
              className={`card ${styles.noteCard}`}
            >
              {note.title && <p className={styles.noteTitle}>{note.title}</p>}
              <p className={styles.noteContent}>{note.content}</p>
              <div className={styles.noteFooter}>
                <div className={styles.noteMeta}>
                  <span>{new Date(note.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                  {note.customer && (
                    <span className={styles.noteCustomer}>
                      <Building2 size={11} /> {note.customer.full_name}
                    </span>
                  )}
                </div>
                <div className={styles.noteActions}>
                  <button
                    className={styles.actionBtn}
                    onClick={() => {
                      setEditingNote(note);
                      setFormOpen(true);
                    }}
                    aria-label="Edit note"
                  >
                    <Pencil size={13} />
                  </button>
                  <button className={`${styles.actionBtn} ${styles.danger}`} onClick={() => setDeleteTarget(note)} aria-label="Delete note">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {notes && notes.length > 0 && (
        <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
      )}

      <NoteFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        note={editingNote}
        onSubmit={handleFormSubmit}
        saving={saving}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete this note?"
        description="This will permanently remove this note."
      />
    </div>
  );
}
