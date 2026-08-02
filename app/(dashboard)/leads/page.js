'use client';

import { useCallback, useEffect, useState } from 'react';
import { Target } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import EmptyState from '@/components/ui/EmptyState';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import KanbanBoard from '@/components/kanban/KanbanBoard';
import LeadFormModal from '@/components/leads/LeadFormModal';
import LeadCard from '@/components/leads/LeadCard';
import { useToast } from '@/hooks/useToast';
import { listLeads, createLead, updateLead, updateLeadStatus, deleteLead } from '@/services/leads';

const COLUMNS = [
  { key: 'new', label: 'New', tone: 'primary' },
  { key: 'contacted', label: 'Contacted', tone: 'warning' },
  { key: 'qualified', label: 'Qualified', tone: 'success' },
  { key: 'lost', label: 'Lost', tone: 'danger' },
];

export default function LeadsPage() {
  const { success, error: showError } = useToast();

  const [leads, setLeads] = useState(null);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  const fetchLeads = useCallback(async () => {
    try {
      const data = await listLeads({ search: debouncedSearch });
      setLeads(data);
    } catch (err) {
      console.error('listLeads failed:', err);
      showError(err?.message || 'Could not load leads.');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  function openAddModal() {
    setEditingLead(null);
    setFormOpen(true);
  }

  function openEditModal(lead) {
    setEditingLead(lead);
    setFormOpen(true);
  }

  async function handleFormSubmit(payload) {
    setSaving(true);
    try {
      if (editingLead) {
        await updateLead(editingLead.id, payload);
        success('Lead updated');
      } else {
        await createLead(payload);
        success('Lead added');
      }
      setFormOpen(false);
      fetchLeads();
    } catch (err) {
      showError(err.message || 'Could not save this lead.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteLead(deleteTarget.id);
      success('Lead deleted');
      setDeleteTarget(null);
      fetchLeads();
    } catch (err) {
      showError('Could not delete this lead.');
    } finally {
      setDeleting(false);
    }
  }

  // Optimistically move the card, then persist; revert on failure.
  async function handleMove(lead, newStatus) {
    const previous = leads;
    setLeads((current) => current.map((l) => (l.id === lead.id ? { ...l, status: newStatus } : l)));
    try {
      await updateLeadStatus(lead.id, newStatus);
    } catch (err) {
      setLeads(previous);
      showError('Could not move this lead.');
    }
  }

  return (
    <div>
      <PageHeader
        title="Leads"
        subtitle={leads ? `${leads.length} total lead${leads.length === 1 ? '' : 's'}` : ''}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search leads…"
        actionLabel="Add lead"
        onAction={openAddModal}
      />

      {leads === null ? (
        <div className="card" style={{ padding: 60, textAlign: 'center', color: 'var(--color-text-secondary)' }}>
          Loading leads…
        </div>
      ) : leads.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Target}
            title="No leads yet"
            description="Add your first lead to start tracking your pipeline."
            actionLabel="Add lead"
            onAction={openAddModal}
          />
        </div>
      ) : (
        <KanbanBoard
          columns={COLUMNS}
          items={leads}
          groupField="status"
          getId={(lead) => lead.id}
          onMove={handleMove}
          renderCard={(lead) => (
            <LeadCard lead={lead} onEdit={openEditModal} onDelete={setDeleteTarget} />
          )}
        />
      )}

      <LeadFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        lead={editingLead}
        onSubmit={handleFormSubmit}
        saving={saving}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete this lead?"
        description={`This will permanently remove ${deleteTarget?.name || 'this lead'} and cannot be undone.`}
      />
    </div>
  );
}
