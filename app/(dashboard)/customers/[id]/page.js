'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Mail,
  Phone,
  Globe,
  MapPin,
  Building2,
  Pencil,
  Trash2,
  Plus,
  StickyNote,
  Paperclip,
  Clock,
  Download,
} from 'lucide-react';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Textarea from '@/components/ui/Textarea';
import Select from '@/components/ui/Select';
import EmptyState from '@/components/ui/EmptyState';
import CustomerFormModal from '@/components/customers/CustomerFormModal';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import { useToast } from '@/hooks/useToast';
import {
  getCustomer,
  updateCustomer,
  deleteCustomer,
  getCustomerTimeline,
  addCustomerActivity,
  getCustomerNotes,
  addCustomerNote,
  deleteCustomerNote,
  getCustomerFiles,
  uploadCustomerFile,
  deleteCustomerFile,
} from '@/services/customers';
import styles from './customer-detail.module.css';

const STATUS_TONE = { active: 'success', inactive: 'neutral', lead: 'warning' };
const ACTIVITY_TYPES = [
  { value: 'call', label: 'Call' },
  { value: 'email', label: 'Email' },
  { value: 'meeting', label: 'Meeting' },
  { value: 'note', label: 'Note' },
];

function formatBytes(bytes) {
  if (!bytes) return '';
  const kb = bytes / 1024;
  return kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb.toFixed(0)} KB`;
}

export default function CustomerDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { success, error: showError } = useToast();

  const [customer, setCustomer] = useState(null);
  const [tab, setTab] = useState('timeline');

  const [timeline, setTimeline] = useState(null);
  const [notes, setNotes] = useState(null);
  const [files, setFiles] = useState(null);

  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [activityType, setActivityType] = useState('call');
  const [activityText, setActivityText] = useState('');
  const [loggingActivity, setLoggingActivity] = useState(false);

  const [noteText, setNoteText] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  const [uploading, setUploading] = useState(false);

  const loadCustomer = useCallback(async () => {
    try {
      const data = await getCustomer(id);
      setCustomer(data);
    } catch (err) {
      showError('Could not load this customer.');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const loadTimeline = useCallback(() => getCustomerTimeline(id).then(setTimeline), [id]);
  const loadNotes = useCallback(() => getCustomerNotes(id).then(setNotes), [id]);
  const loadFiles = useCallback(() => getCustomerFiles(id).then(setFiles), [id]);

  useEffect(() => {
    loadCustomer();
    loadTimeline();
    loadNotes();
    loadFiles();
  }, [loadCustomer, loadTimeline, loadNotes, loadFiles]);

  async function handleEditSubmit(payload) {
    setSaving(true);
    try {
      await updateCustomer(id, payload);
      success('Customer updated');
      setEditOpen(false);
      loadCustomer();
    } catch (err) {
      showError('Could not save changes.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteCustomer(id);
      success('Customer deleted');
      router.push('/customers');
    } catch (err) {
      showError('Could not delete this customer.');
      setDeleting(false);
    }
  }

  async function handleLogActivity(e) {
    e.preventDefault();
    if (!activityText.trim()) return;
    setLoggingActivity(true);
    try {
      await addCustomerActivity(id, activityType, activityText.trim());
      setActivityText('');
      loadTimeline();
      success('Activity logged');
    } catch (err) {
      showError('Could not log this activity.');
    } finally {
      setLoggingActivity(false);
    }
  }

  async function handleAddNote(e) {
    e.preventDefault();
    if (!noteText.trim()) return;
    setSavingNote(true);
    try {
      await addCustomerNote(id, noteText.trim());
      setNoteText('');
      loadNotes();
      success('Note added');
    } catch (err) {
      showError('Could not add this note.');
    } finally {
      setSavingNote(false);
    }
  }

  async function handleDeleteNote(noteId) {
    try {
      await deleteCustomerNote(noteId);
      loadNotes();
    } catch (err) {
      showError('Could not delete this note.');
    }
  }

  async function handleFileUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      await uploadCustomerFile(id, file);
      loadFiles();
      success('File uploaded');
    } catch (err) {
      showError('Upload failed. Make sure the "documents" storage bucket exists.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  async function handleDeleteFile(fileId) {
    try {
      await deleteCustomerFile(fileId);
      loadFiles();
    } catch (err) {
      showError('Could not delete this file.');
    }
  }

  if (!customer) {
    return (
      <div className={styles.skeletonPage}>
        <div className={`skeleton ${styles.skeletonHeader}`} />
        <div className={`skeleton ${styles.skeletonBody}`} />
      </div>
    );
  }

  const initials = (customer.full_name || '?').slice(0, 2).toUpperCase();

  return (
    <div>
      <button className={styles.backLink} onClick={() => router.push('/customers')}>
        <ArrowLeft size={15} /> Back to customers
      </button>

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
        <div className={`card ${styles.profileCard}`}>
          <div className={styles.profileHeader}>
            <span className={styles.avatarLarge}>{initials}</span>
            <div className={styles.profileInfo}>
              <div className={styles.nameRow}>
                <h1 className={styles.name}>{customer.full_name}</h1>
                <Badge tone={STATUS_TONE[customer.status] || 'neutral'}>{customer.status}</Badge>
              </div>
              {customer.company && (
                <p className={styles.company}>
                  <Building2 size={13} /> {customer.company}
                </p>
              )}
              <div className={styles.contactRow}>
                {customer.email && (
                  <span>
                    <Mail size={13} /> {customer.email}
                  </span>
                )}
                {customer.phone && (
                  <span>
                    <Phone size={13} /> {customer.phone}
                  </span>
                )}
                {customer.website && (
                  <span>
                    <Globe size={13} /> {customer.website}
                  </span>
                )}
                {(customer.city || customer.country) && (
                  <span>
                    <MapPin size={13} /> {[customer.city, customer.country].filter(Boolean).join(', ')}
                  </span>
                )}
              </div>
              {customer.tags?.length > 0 && (
                <div className={styles.tags}>
                  {customer.tags.map((tag) => (
                    <Badge key={tag} tone="primary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
            <div className={styles.profileActions}>
              <Button variant="secondary" size="sm" icon={Pencil} onClick={() => setEditOpen(true)}>
                Edit
              </Button>
              <Button variant="danger" size="sm" icon={Trash2} onClick={() => setDeleteOpen(true)}>
                Delete
              </Button>
            </div>
          </div>

          {customer.notes && <p className={styles.aboutNote}>{customer.notes}</p>}

          <div className={styles.metaGrid}>
            <div>
              <p className={styles.metaLabel}>Industry</p>
              <p className={styles.metaValue}>{customer.industry || '—'}</p>
            </div>
            <div>
              <p className={styles.metaLabel}>Source</p>
              <p className={styles.metaValue}>{customer.source || '—'}</p>
            </div>
            <div>
              <p className={styles.metaLabel}>Assigned to</p>
              <p className={styles.metaValue}>{customer.assigned?.full_name || 'Unassigned'}</p>
            </div>
            <div>
              <p className={styles.metaLabel}>Customer since</p>
              <p className={styles.metaValue}>
                {new Date(customer.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ---- Tabs ---- */}
      <div className={styles.tabs}>
        {[
          { key: 'timeline', label: 'Timeline', icon: Clock },
          { key: 'notes', label: 'Notes', icon: StickyNote },
          { key: 'files', label: 'Files', icon: Paperclip },
        ].map((t) => (
          <button
            key={t.key}
            className={`${styles.tab} ${tab === t.key ? styles.tabActive : ''}`}
            onClick={() => setTab(t.key)}
          >
            <t.icon size={15} /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'timeline' && (
        <div className={`card ${styles.tabCard}`}>
          <form onSubmit={handleLogActivity} className={styles.activityForm}>
            <Select
              value={activityType}
              onChange={(e) => setActivityType(e.target.value)}
              options={ACTIVITY_TYPES}
              className={styles.activityTypeSelect}
            />
            <input
              className={styles.activityInput}
              placeholder="Log a call, email, meeting…"
              value={activityText}
              onChange={(e) => setActivityText(e.target.value)}
            />
            <Button type="submit" size="sm" icon={Plus} loading={loggingActivity}>
              Log
            </Button>
          </form>

          {timeline === null ? (
            <div className={styles.skeletonList}>
              {[0, 1, 2].map((i) => (
                <div key={i} className={`skeleton ${styles.skeletonRow}`} />
              ))}
            </div>
          ) : timeline.length === 0 ? (
            <EmptyState icon={Clock} title="No activity yet" description="Calls, emails, meetings, notes and follow-ups will show up here." />
          ) : (
            <div className={styles.timeline}>
              {timeline.map((item) => (
                <div key={item.id} className={styles.timelineItem}>
                  <span className={styles.timelineDot} />
                  <div>
                    <p className={styles.timelineText}>{item.text}</p>
                    <p className={styles.timelineDate}>
                      {new Date(item.date).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'notes' && (
        <div className={`card ${styles.tabCard}`}>
          <form onSubmit={handleAddNote} className={styles.noteForm}>
            <Textarea
              placeholder="Write a note about this customer…"
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              rows={3}
            />
            <Button type="submit" size="sm" loading={savingNote} className={styles.noteSubmitBtn}>
              Add note
            </Button>
          </form>

          {notes === null ? (
            <div className={styles.skeletonList}>
              {[0, 1].map((i) => (
                <div key={i} className={`skeleton ${styles.skeletonRow}`} />
              ))}
            </div>
          ) : notes.length === 0 ? (
            <EmptyState icon={StickyNote} title="No notes yet" description="Add the first note above." />
          ) : (
            <div className={styles.noteList}>
              {notes.map((note) => (
                <div key={note.id} className={styles.noteItem}>
                  <p className={styles.noteContent}>{note.content}</p>
                  <div className={styles.noteFooter}>
                    <span>{new Date(note.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                    <button onClick={() => handleDeleteNote(note.id)} className={styles.noteDeleteBtn}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'files' && (
        <div className={`card ${styles.tabCard}`}>
          <label className={styles.uploadZone}>
            <Paperclip size={20} />
            <span>{uploading ? 'Uploading…' : 'Click to upload a file'}</span>
            <input type="file" className={styles.hiddenInput} onChange={handleFileUpload} disabled={uploading} />
          </label>

          {files === null ? (
            <div className={styles.skeletonList}>
              {[0, 1].map((i) => (
                <div key={i} className={`skeleton ${styles.skeletonRow}`} />
              ))}
            </div>
          ) : files.length === 0 ? (
            <EmptyState icon={Paperclip} title="No files yet" description="Upload contracts, invoices or any file related to this customer." />
          ) : (
            <div className={styles.fileList}>
              {files.map((file) => (
                <div key={file.id} className={styles.fileItem}>
                  <Paperclip size={15} className={styles.fileIcon} />
                  <div className={styles.fileInfo}>
                    <p className={styles.fileName}>{file.name}</p>
                    <p className={styles.fileMeta}>{formatBytes(file.size_bytes)}</p>
                  </div>
                  <a href={file.file_path} target="_blank" rel="noopener noreferrer" className={styles.fileActionBtn}>
                    <Download size={14} />
                  </a>
                  <button onClick={() => handleDeleteFile(file.id)} className={styles.fileActionBtn}>
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <CustomerFormModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        customer={customer}
        onSubmit={handleEditSubmit}
        saving={saving}
      />

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete this customer?"
        description={`This will permanently remove ${customer.full_name} and cannot be undone.`}
      />
    </div>
  );
}
