'use client';

import { useCallback, useEffect, useState } from 'react';
import { Mail, Plus, Pencil, Trash2, FileText as FileTextIcon, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import PageHeader from '@/components/ui/PageHeader';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import EmptyState from '@/components/ui/EmptyState';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import ComposeEmailModal from '@/components/emails/ComposeEmailModal';
import EmailTemplateModal from '@/components/emails/EmailTemplateModal';
import { useToast } from '@/hooks/useToast';
import {
  listEmailTemplates,
  createEmailTemplate,
  updateEmailTemplate,
  deleteEmailTemplate,
  listEmails,
  composeEmail,
} from '@/services/emails';
import styles from './emails.module.css';

export default function EmailsPage() {
  const { success, error: showError } = useToast();
  const [tab, setTab] = useState('history');

  const [templates, setTemplates] = useState(null);
  const [emails, setEmails] = useState(null);

  const [composeOpen, setComposeOpen] = useState(false);
  const [composing, setComposing] = useState(false);

  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [savingTemplate, setSavingTemplate] = useState(false);
  const [deleteTemplateTarget, setDeleteTemplateTarget] = useState(null);
  const [deletingTemplate, setDeletingTemplate] = useState(false);

  const fetchAll = useCallback(async () => {
    try {
      const [t, e] = await Promise.all([listEmailTemplates(), listEmails()]);
      setTemplates(t);
      setEmails(e);
    } catch (err) {
      console.error('emails fetch failed:', err);
      showError(err?.message || 'Could not load emails.');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  async function handleCompose(payload) {
    setComposing(true);
    try {
      await composeEmail(payload);
      success(payload.status === 'scheduled' ? 'Email scheduled' : 'Email sent');
      setComposeOpen(false);
      fetchAll();
    } catch (err) {
      showError(err.message || 'Could not send this email.');
    } finally {
      setComposing(false);
    }
  }

  async function handleTemplateSubmit(payload) {
    setSavingTemplate(true);
    try {
      if (editingTemplate) {
        await updateEmailTemplate(editingTemplate.id, payload);
        success('Template updated');
      } else {
        await createEmailTemplate(payload);
        success('Template created');
      }
      setTemplateModalOpen(false);
      fetchAll();
    } catch (err) {
      showError(err.message || 'Could not save this template.');
    } finally {
      setSavingTemplate(false);
    }
  }

  async function handleDeleteTemplate() {
    setDeletingTemplate(true);
    try {
      await deleteEmailTemplate(deleteTemplateTarget.id);
      success('Template deleted');
      setDeleteTemplateTarget(null);
      fetchAll();
    } catch (err) {
      showError('Could not delete this template.');
    } finally {
      setDeletingTemplate(false);
    }
  }

  return (
    <div>
      <PageHeader title="Emails" subtitle="Templates, compose, and send history" actionLabel="Compose email" onAction={() => setComposeOpen(true)} />

      <div className={styles.tabs}>
        <button className={`${styles.tab} ${tab === 'history' ? styles.tabActive : ''}`} onClick={() => setTab('history')}>
          <Clock size={14} /> History
        </button>
        <button className={`${styles.tab} ${tab === 'templates' ? styles.tabActive : ''}`} onClick={() => setTab('templates')}>
          <FileTextIcon size={14} /> Templates
        </button>
      </div>

      {tab === 'history' && (
        <div className={`card ${styles.listCard}`}>
          {emails === null ? (
            <div className={styles.skeletonWrap}>
              {[0, 1, 2].map((i) => (
                <div key={i} className={`skeleton ${styles.skeletonRow}`} />
              ))}
            </div>
          ) : emails.length === 0 ? (
            <EmptyState icon={Mail} title="No emails yet" description="Compose your first email above." actionLabel="Compose email" onAction={() => setComposeOpen(true)} />
          ) : (
            <div className={styles.list}>
              {emails.map((email, i) => (
                <motion.div key={email.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2, delay: i * 0.02 }} className={styles.row}>
                  <span className={styles.mailIcon}>
                    <Mail size={15} />
                  </span>
                  <div className={styles.rowInfo}>
                    <p className={styles.subject}>{email.subject || '(no subject)'}</p>
                    <p className={styles.meta}>
                      To {email.to_email} ·{' '}
                      {new Date(email.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </p>
                  </div>
                  <Badge tone={email.status === 'scheduled' ? 'warning' : 'success'}>{email.status}</Badge>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'templates' && (
        <div className={`card ${styles.listCard}`}>
          <div className={styles.templateHeader}>
            <p className={styles.templateHeaderText}>Reusable templates you can start a compose from.</p>
            <Button
              size="sm"
              icon={Plus}
              onClick={() => {
                setEditingTemplate(null);
                setTemplateModalOpen(true);
              }}
            >
              New template
            </Button>
          </div>

          {templates === null ? (
            <div className={styles.skeletonWrap}>
              {[0, 1].map((i) => (
                <div key={i} className={`skeleton ${styles.skeletonRow}`} />
              ))}
            </div>
          ) : templates.length === 0 ? (
            <EmptyState icon={FileTextIcon} title="No templates yet" description="Create a template to reuse across compose." />
          ) : (
            <div className={styles.list}>
              {templates.map((template) => (
                <div key={template.id} className={styles.row}>
                  <span className={styles.mailIcon}>
                    <FileTextIcon size={15} />
                  </span>
                  <div className={styles.rowInfo}>
                    <p className={styles.subject}>{template.name}</p>
                    <p className={styles.meta}>{template.subject || 'No subject'}</p>
                  </div>
                  <div className={styles.rowActions}>
                    <button
                      className={styles.actionBtn}
                      onClick={() => {
                        setEditingTemplate(template);
                        setTemplateModalOpen(true);
                      }}
                      aria-label="Edit template"
                    >
                      <Pencil size={13} />
                    </button>
                    <button className={`${styles.actionBtn} ${styles.danger}`} onClick={() => setDeleteTemplateTarget(template)} aria-label="Delete template">
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <ComposeEmailModal
        open={composeOpen}
        onClose={() => setComposeOpen(false)}
        templates={templates || []}
        onSubmit={handleCompose}
        saving={composing}
      />

      <EmailTemplateModal
        open={templateModalOpen}
        onClose={() => setTemplateModalOpen(false)}
        template={editingTemplate}
        onSubmit={handleTemplateSubmit}
        saving={savingTemplate}
      />

      <ConfirmDialog
        open={!!deleteTemplateTarget}
        onClose={() => setDeleteTemplateTarget(null)}
        onConfirm={handleDeleteTemplate}
        loading={deletingTemplate}
        title="Delete this template?"
        description={`This will permanently remove "${deleteTemplateTarget?.name || 'this template'}".`}
      />
    </div>
  );
}
