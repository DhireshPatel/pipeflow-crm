'use client';

import { useEffect, useState } from 'react';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import Button from '@/components/ui/Button';
import styles from '../leads/LeadFormModal.module.css';

const EMPTY_FORM = { name: '', subject: '', body: '' };

export default function EmailTemplateModal({ open, onClose, template, onSubmit, saving }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setForm(template ? { ...EMPTY_FORM, ...template } : EMPTY_FORM);
    setErrors({});
  }, [template, open]);

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  function validate() {
    const next = {};
    if (!form.name.trim()) next.name = 'Template name is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({ name: form.name, subject: form.subject, body: form.body });
  }

  return (
    <Modal open={open} onClose={onClose} title={template ? 'Edit template' : 'New template'} width={520}>
      <form onSubmit={handleSubmit} className={styles.form} noValidate>
        <Input label="Template name" name="name" value={form.name} onChange={handleChange} error={errors.name} />
        <Input label="Subject" name="subject" value={form.subject} onChange={handleChange} />
        <Textarea label="Body" name="body" value={form.body} onChange={handleChange} rows={6} />

        <div className={styles.actions}>
          <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            {template ? 'Save changes' : 'Create template'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
