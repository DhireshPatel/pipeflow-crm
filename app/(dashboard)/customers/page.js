'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Users,
  Pencil,
  Trash2,
  ArrowUpDown,
  Download,
  Upload,
  Mail,
  Phone,
} from 'lucide-react';
import { motion } from 'framer-motion';
import PageHeader from '@/components/ui/PageHeader';
import Select from '@/components/ui/Select';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import Pagination from '@/components/ui/Pagination';
import CustomerFormModal from '@/components/customers/CustomerFormModal';
import ImportCsvModal from '@/components/customers/ImportCsvModal';
import { useToast } from '@/hooks/useToast';
import {
  listCustomers,
  listCustomerIndustries,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  bulkImportCustomers,
  CUSTOMER_STATUSES,
} from '@/services/customers';
import { exportToCsv } from '@/utils/csv';
import styles from './customers.module.css';

const STATUS_TONE = { active: 'success', inactive: 'neutral', lead: 'warning' };
const PAGE_SIZE = 10;

export default function CustomersPage() {
  const router = useRouter();
  const { success, error: showError } = useToast();

  const [customers, setCustomers] = useState(null);
  const [total, setTotal] = useState(0);
  const [industries, setIndustries] = useState([]);

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [industry, setIndustry] = useState('all');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortDir, setSortDir] = useState('desc');
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [importOpen, setImportOpen] = useState(false);
  const [importing, setImporting] = useState(false);

  // Debounce search input so we don't hit Supabase on every keystroke.
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  const fetchCustomers = useCallback(async () => {
    try {
      const { data, count } = await listCustomers({
        search: debouncedSearch,
        status,
        industry,
        sortBy,
        sortDir,
        page,
        pageSize: PAGE_SIZE,
      });
      setCustomers(data);
      setTotal(count);
    } catch (err) {
      console.error('listCustomers failed:', err);
      showError(err?.message || 'Could not load customers.');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, status, industry, sortBy, sortDir, page]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  useEffect(() => {
    listCustomerIndustries().then(setIndustries).catch(() => setIndustries([]));
  }, []);

  function toggleSort(column) {
    if (sortBy === column) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(column);
      setSortDir('asc');
    }
  }

  function openAddModal() {
    setEditingCustomer(null);
    setFormOpen(true);
  }

  function openEditModal(customer, e) {
    e.stopPropagation();
    setEditingCustomer(customer);
    setFormOpen(true);
  }

  async function handleFormSubmit(payload) {
    setSaving(true);
    try {
      if (editingCustomer) {
        await updateCustomer(editingCustomer.id, payload);
        success('Customer updated');
      } else {
        await createCustomer(payload);
        success('Customer added');
      }
      setFormOpen(false);
      fetchCustomers();
    } catch (err) {
      showError(err.message || 'Could not save this customer.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteCustomer(deleteTarget.id);
      success('Customer deleted');
      setDeleteTarget(null);
      fetchCustomers();
    } catch (err) {
      showError('Could not delete this customer.');
    } finally {
      setDeleting(false);
    }
  }

  async function handleImport(rows) {
    setImporting(true);
    try {
      const inserted = await bulkImportCustomers(rows);
      success(`Imported ${inserted.length} customers`);
      setImportOpen(false);
      fetchCustomers();
    } catch (err) {
      showError('Import failed. Check your CSV formatting and try again.');
    } finally {
      setImporting(false);
    }
  }

  function handleExport() {
    if (!customers?.length) return;
    exportToCsv(
      'customers.csv',
      customers.map((c) => ({
        full_name: c.full_name,
        company: c.company,
        email: c.email,
        phone: c.phone,
        city: c.city,
        country: c.country,
        industry: c.industry,
        status: c.status,
        source: c.source,
      }))
    );
  }

  const industryOptions = [{ value: 'all', label: 'All industries' }, ...industries.map((i) => ({ value: i, label: i }))];

  return (
    <div>
      <PageHeader
        title="Customers"
        subtitle={`${total} total customer${total === 1 ? '' : 's'}`}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search name, company, email…"
        actionLabel="Add customer"
        onAction={openAddModal}
      >
        <Select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          options={[{ value: 'all', label: 'All statuses' }, ...CUSTOMER_STATUSES.map((s) => ({ value: s, label: s }))]}
          className={styles.filterSelect}
        />
        <Select
          value={industry}
          onChange={(e) => {
            setIndustry(e.target.value);
            setPage(1);
          }}
          options={industryOptions}
          className={styles.filterSelect}
        />
        <Button variant="secondary" icon={Upload} onClick={() => setImportOpen(true)}>
          Import
        </Button>
        <Button variant="secondary" icon={Download} onClick={handleExport} disabled={!customers?.length}>
          Export
        </Button>
      </PageHeader>

      <div className={`card ${styles.tableCard}`}>
        {customers === null ? (
          <div className={styles.skeletonWrap}>
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className={`skeleton ${styles.skeletonRow}`} />
            ))}
          </div>
        ) : customers.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No customers found"
            description={
              debouncedSearch || status !== 'all' || industry !== 'all'
                ? 'Try adjusting your search or filters.'
                : 'Add your first customer or import a CSV to get started.'
            }
            actionLabel={!debouncedSearch && status === 'all' && industry === 'all' ? 'Add customer' : undefined}
            onAction={openAddModal}
          />
        ) : (
          <>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th onClick={() => toggleSort('full_name')} className={styles.sortable}>
                      Customer <ArrowUpDown size={12} />
                    </th>
                    <th>Contact</th>
                    <th onClick={() => toggleSort('industry')} className={styles.sortable}>
                      Industry <ArrowUpDown size={12} />
                    </th>
                    <th onClick={() => toggleSort('status')} className={styles.sortable}>
                      Status <ArrowUpDown size={12} />
                    </th>
                    <th>Assigned</th>
                    <th onClick={() => toggleSort('created_at')} className={styles.sortable}>
                      Added <ArrowUpDown size={12} />
                    </th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {customers.map((c, i) => (
                    <motion.tr
                      key={c.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.2, delay: i * 0.02 }}
                      className={styles.row}
                      onClick={() => router.push(`/customers/${c.id}`)}
                    >
                      <td>
                        <div className={styles.nameCell}>
                          <span className={styles.avatar}>{(c.full_name || '?').slice(0, 2).toUpperCase()}</span>
                          <div>
                            <p className={styles.name}>{c.full_name}</p>
                            <p className={styles.company}>{c.company || '—'}</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className={styles.contactCell}>
                          {c.email && (
                            <span className={styles.contactRow}>
                              <Mail size={12} /> {c.email}
                            </span>
                          )}
                          {c.phone && (
                            <span className={styles.contactRow}>
                              <Phone size={12} /> {c.phone}
                            </span>
                          )}
                          {!c.email && !c.phone && '—'}
                        </div>
                      </td>
                      <td>{c.industry || '—'}</td>
                      <td>
                        <Badge tone={STATUS_TONE[c.status] || 'neutral'}>{c.status}</Badge>
                      </td>
                      <td>{c.assigned?.full_name || '—'}</td>
                      <td className={styles.dateCell}>
                        {new Date(c.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </td>
                      <td>
                        <div className={styles.rowActions}>
                          <button className={styles.actionBtn} onClick={(e) => openEditModal(c, e)} aria-label="Edit">
                            <Pencil size={14} />
                          </button>
                          <button
                            className={`${styles.actionBtn} ${styles.danger}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteTarget(c);
                            }}
                            aria-label="Delete"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
          </>
        )}
      </div>

      <CustomerFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        customer={editingCustomer}
        onSubmit={handleFormSubmit}
        saving={saving}
      />

      <ImportCsvModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImport={handleImport}
        importing={importing}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete this customer?"
        description={`This will permanently remove ${deleteTarget?.full_name || 'this customer'} and cannot be undone.`}
      />
    </div>
  );
}
