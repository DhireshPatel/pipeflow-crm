'use client';

import { useCallback, useEffect, useState } from 'react';
import { FileText, Upload, Download, Trash2, Image as ImageIcon, FileSpreadsheet, File as FileIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import PageHeader from '@/components/ui/PageHeader';
import Select from '@/components/ui/Select';
import EmptyState from '@/components/ui/EmptyState';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import { useToast } from '@/hooks/useToast';
import { listDocuments, listDocumentFolders, uploadDocument, deleteDocument } from '@/services/documents';
import styles from './documents.module.css';

const FOLDERS = ['general', 'contracts', 'invoices', 'images'];

function fileIconFor(type) {
  if (!type) return FileIcon;
  if (type.startsWith('image/')) return ImageIcon;
  if (type.includes('sheet') || type.includes('excel') || type.includes('csv')) return FileSpreadsheet;
  return FileText;
}

function formatBytes(bytes) {
  if (!bytes) return '';
  const kb = bytes / 1024;
  return kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb.toFixed(0)} KB`;
}

export default function DocumentsPage() {
  const { success, error: showError } = useToast();

  const [documents, setDocuments] = useState(null);
  const [folder, setFolder] = useState('all');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [uploadFolder, setUploadFolder] = useState('general');
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  const fetchDocuments = useCallback(async () => {
    try {
      const data = await listDocuments({ folder, search: debouncedSearch });
      setDocuments(data);
    } catch (err) {
      console.error('listDocuments failed:', err);
      showError(err?.message || 'Could not load documents.');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [folder, debouncedSearch]);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  async function handleUpload(file) {
    if (!file) return;
    setUploading(true);
    try {
      await uploadDocument(file, uploadFolder);
      success('File uploaded');
      fetchDocuments();
    } catch (err) {
      showError(err.message || 'Upload failed. Make sure the "documents" storage bucket exists (run 02_crm_core.sql).');
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteDocument(deleteTarget.id);
      success('File deleted');
      setDeleteTarget(null);
      fetchDocuments();
    } catch (err) {
      showError('Could not delete this file.');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Documents"
        subtitle={documents ? `${documents.length} file${documents.length === 1 ? '' : 's'}` : ''}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search files…"
      >
        <Select
          value={folder}
          onChange={(e) => setFolder(e.target.value)}
          options={[{ value: 'all', label: 'All folders' }, ...FOLDERS.map((f) => ({ value: f, label: f }))]}
          className={styles.filterSelect}
        />
      </PageHeader>

      <label
        className={`${styles.dropzone} ${dragActive ? styles.dropzoneActive : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          handleUpload(e.dataTransfer.files?.[0]);
        }}
      >
        <Upload size={22} className={styles.dropzoneIcon} />
        <p className={styles.dropzoneTitle}>{uploading ? 'Uploading…' : 'Drag & drop a file, or click to browse'}</p>
        <div className={styles.dropzoneFolder} onClick={(e) => e.preventDefault()}>
          <span>Upload to:</span>
          <Select
            value={uploadFolder}
            onChange={(e) => setUploadFolder(e.target.value)}
            options={FOLDERS}
            className={styles.folderSelect}
          />
        </div>
        <input type="file" className={styles.hiddenInput} onChange={(e) => handleUpload(e.target.files?.[0])} disabled={uploading} />
      </label>

      <div className={`card ${styles.listCard}`}>
        {documents === null ? (
          <div className={styles.skeletonWrap}>
            {[0, 1, 2].map((i) => (
              <div key={i} className={`skeleton ${styles.skeletonRow}`} />
            ))}
          </div>
        ) : documents.length === 0 ? (
          <EmptyState icon={FileText} title="No files yet" description="Upload contracts, invoices or any file above." />
        ) : (
          <div className={styles.list}>
            {documents.map((doc, i) => {
              const Icon = fileIconFor(doc.file_type);
              return (
                <motion.div
                  key={doc.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.2, delay: i * 0.02 }}
                  className={styles.row}
                >
                  <span className={styles.fileIconBox}>
                    <Icon size={16} />
                  </span>
                  <div className={styles.fileInfo}>
                    <p className={styles.fileName}>{doc.name}</p>
                    <p className={styles.fileMeta}>
                      {doc.folder} · {formatBytes(doc.size_bytes)} ·{' '}
                      {new Date(doc.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </p>
                  </div>
                  <a href={doc.file_path} target="_blank" rel="noopener noreferrer" className={styles.actionBtn} aria-label="Download">
                    <Download size={14} />
                  </a>
                  <button className={`${styles.actionBtn} ${styles.danger}`} onClick={() => setDeleteTarget(doc)} aria-label="Delete">
                    <Trash2 size={14} />
                  </button>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete this file?"
        description={`This will permanently remove "${deleteTarget?.name || 'this file'}".`}
      />
    </div>
  );
}
