'use client';

import { useCallback, useEffect, useState } from 'react';
import { Handshake } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import EmptyState from '@/components/ui/EmptyState';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import KanbanBoard from '@/components/kanban/KanbanBoard';
import DealFormModal from '@/components/deals/DealFormModal';
import DealCard from '@/components/deals/DealCard';
import { useToast } from '@/hooks/useToast';
import { listDeals, createDeal, updateDeal, updateDealStage, deleteDeal } from '@/services/deals';

const COLUMNS = [
  { key: 'prospecting', label: 'Prospecting', tone: 'primary' },
  { key: 'proposal', label: 'Proposal', tone: 'warning' },
  { key: 'negotiation', label: 'Negotiation', tone: 'warning' },
  { key: 'won', label: 'Won', tone: 'success' },
  { key: 'lost', label: 'Lost', tone: 'danger' },
];

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

export default function DealsPage() {
  const { success, error: showError } = useToast();

  const [deals, setDeals] = useState(null);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingDeal, setEditingDeal] = useState(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  const fetchDeals = useCallback(async () => {
    try {
      const data = await listDeals({ search: debouncedSearch });
      setDeals(data);
    } catch (err) {
      console.error('listDeals failed:', err);
      showError(err?.message || 'Could not load deals.');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  useEffect(() => {
    fetchDeals();
  }, [fetchDeals]);

  function openAddModal() {
    setEditingDeal(null);
    setFormOpen(true);
  }

  function openEditModal(deal) {
    setEditingDeal(deal);
    setFormOpen(true);
  }

  async function handleFormSubmit(payload) {
    setSaving(true);
    try {
      if (editingDeal) {
        await updateDeal(editingDeal.id, payload);
        success('Deal updated');
      } else {
        await createDeal(payload);
        success('Deal added');
      }
      setFormOpen(false);
      fetchDeals();
    } catch (err) {
      showError(err.message || 'Could not save this deal.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteDeal(deleteTarget.id);
      success('Deal deleted');
      setDeleteTarget(null);
      fetchDeals();
    } catch (err) {
      showError('Could not delete this deal.');
    } finally {
      setDeleting(false);
    }
  }

  async function handleMove(deal, newStage) {
    const previous = deals;
    setDeals((current) => current.map((d) => (d.id === deal.id ? { ...d, stage: newStage } : d)));
    try {
      await updateDealStage(deal.id, newStage);
      if (newStage === 'won') success(`🎉 ${deal.title} marked as won!`);
    } catch (err) {
      setDeals(previous);
      showError('Could not move this deal.');
    }
  }

  const totalValue = deals?.reduce((sum, d) => sum + Number(d.amount || 0), 0) || 0;
  const wonValue = deals?.filter((d) => d.stage === 'won').reduce((sum, d) => sum + Number(d.amount || 0), 0) || 0;

  return (
    <div>
      <PageHeader
        title="Deals"
        subtitle={
          deals
            ? `${deals.length} deal${deals.length === 1 ? '' : 's'} · ${currency.format(totalValue)} pipeline · ${currency.format(wonValue)} won`
            : ''
        }
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search deals…"
        actionLabel="Add deal"
        onAction={openAddModal}
      />

      {deals === null ? (
        <div className="card" style={{ padding: 60, textAlign: 'center', color: 'var(--color-text-secondary)' }}>
          Loading deals…
        </div>
      ) : deals.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Handshake}
            title="No deals yet"
            description="Add your first deal to start building your pipeline."
            actionLabel="Add deal"
            onAction={openAddModal}
          />
        </div>
      ) : (
        <KanbanBoard
          columns={COLUMNS}
          items={deals}
          groupField="stage"
          getId={(deal) => deal.id}
          onMove={handleMove}
          renderCard={(deal) => (
            <DealCard deal={deal} onEdit={openEditModal} onDelete={setDeleteTarget} />
          )}
        />
      )}

      <DealFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        deal={editingDeal}
        onSubmit={handleFormSubmit}
        saving={saving}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete this deal?"
        description={`This will permanently remove "${deleteTarget?.title || 'this deal'}" and cannot be undone.`}
      />
    </div>
  );
}
