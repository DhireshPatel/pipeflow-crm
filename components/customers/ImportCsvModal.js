'use client';

import { useState } from 'react';
import Papa from 'papaparse';
import { UploadCloud, FileSpreadsheet, X } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import styles from './ImportCsvModal.module.css';

export default function ImportCsvModal({ open, onClose, onImport, importing }) {
  const [rows, setRows] = useState([]);
  const [fileName, setFileName] = useState('');
  const [parseError, setParseError] = useState('');

  function handleFile(file) {
    if (!file) return;
    setFileName(file.name);
    setParseError('');

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (!results.data.length) {
          setParseError('No rows found in this file.');
          return;
        }
        setRows(results.data);
      },
      error: (err) => setParseError(err.message || 'Could not parse this CSV.'),
    });
  }

  function reset() {
    setRows([]);
    setFileName('');
    setParseError('');
  }

  function handleClose() {
    reset();
    onClose();
  }

  return (
    <Modal open={open} onClose={handleClose} title="Import customers from CSV" width={520}>
      {!rows.length ? (
        <>
          <label className={styles.dropzone}>
            <UploadCloud size={26} className={styles.dropzoneIcon} />
            <p className={styles.dropzoneTitle}>Click to choose a CSV file</p>
            <p className={styles.dropzoneHint}>
              Expected columns: full_name, company, email, phone, city, country, industry, status, source
            </p>
            <input
              type="file"
              accept=".csv"
              className={styles.hiddenInput}
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
          </label>
          {parseError && <p className={styles.error}>{parseError}</p>}
        </>
      ) : (
        <div>
          <div className={styles.filePreview}>
            <FileSpreadsheet size={18} className={styles.fileIcon} />
            <div className={styles.fileInfo}>
              <p className={styles.fileName}>{fileName}</p>
              <p className={styles.fileMeta}>{rows.length} rows detected</p>
            </div>
            <button className={styles.clearBtn} onClick={reset} aria-label="Choose a different file">
              <X size={15} />
            </button>
          </div>

          <div className={styles.previewTableWrap}>
            <table className={styles.previewTable}>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Company</th>
                  <th>Email</th>
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, 5).map((row, i) => (
                  <tr key={i}>
                    <td>{row.full_name || row['Full Name'] || '—'}</td>
                    <td>{row.company || row['Company'] || '—'}</td>
                    <td>{row.email || row['Email'] || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {rows.length > 5 && <p className={styles.moreRows}>+ {rows.length - 5} more rows</p>}
          </div>

          <div className={styles.actions}>
            <Button variant="secondary" onClick={reset} disabled={importing}>
              Choose different file
            </Button>
            <Button onClick={() => onImport(rows)} loading={importing}>
              Import {rows.length} customers
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
