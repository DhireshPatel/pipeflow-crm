'use client';

import { useEffect, useState } from 'react';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Textarea from '@/components/ui/Textarea';
import Button from '@/components/ui/Button';
import styles from '../leads/LeadFormModal.module.css';

const EMPTY_FORM = { to_email: '', subject: '', body: '', status: 'sent', scheduled_at: '' };

export default function ComposeEmailModal({ open, onClose, templates, onSubmit, saving }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (open) setForm(EMPTY_FORM);
    setErrors({});
  }, [open]);

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  function applyTemplate(templateId) {
    const template = templates.find((t) => t.id === templateId);
    if (template) {
      setForm((f) => ({ ...f, subject: template.subject || '', body: template.body || '' }));
    }
  }

  function validate() {
    const next = {};
    if (!form.to_email.trim()) next.to_email = 'Recipient email is required';
    if (!form.subject.trim()) next.subject = 'Subject is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      to_email: form.to_email,
      subject: form.subject,
      body: form.body,
      status: form.status,
      scheduled_at: form.status === 'scheduled' && form.scheduled_at ? form.scheduled_at : null,
    });
  }

  return (
    <Modal open={open} onClose={onClose} title="Compose email" width={560}>
      <form onSubmit={handleSubmit} className={styles.form} noValidate>
        {templates.length > 0 && (
          <Select
            label="Start from a template (optional)"
            options={[{ value: '', label: 'Blank email' }, ...templates.map((t) => ({ value: t.id, label: t.name }))]}
            onChange={(e) => applyTemplate(e.target.value)}
          />
        )}
        <Input label="To" name="to_email" type="email" value={form.to_email} onChange={handleChange} error={errors.to_email} />
        <Input label="Subject" name="subject" value={form.subject} onChange={handleChange} error={errors.subject} />
        <Textarea label="Body" name="body" value={form.body} onChange={handleChange} rows={6} />

        <div className={styles.grid2}>
          <Select
            label="Send"
            name="status"
            value={form.status}
            onChange={handleChange}
            options={[{ value: 'sent', label: 'Send now' }, { value: 'scheduled', label: 'Schedule for later' }]}
          />
          {form.status === 'scheduled' && (
            <Input label="Scheduled for" name="scheduled_at" type="datetime-local" value={form.scheduled_at} onChange={handleChange} />
          )}
        </div>

        <p style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
          Note: no email provider is connected yet, so this records the email in history but doesn&apos;t actually deliver it.
        </p>

        <div className={styles.actions}>
          <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            {form.status === 'scheduled' ? 'Schedule' : 'Send'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
