'use client';

import { useEffect, useState } from 'react';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { useToast } from '@/hooks/useToast';
import { getCompanySettings, updateCompanySettings } from '@/services/companySettings';
import styles from '../settings.module.css';

const EMPTY_FORM = { company_name: '', address: '', phone: '', website: '', logo_url: '' };

export default function CompanyInfoTab() {
  const { success, error: showError } = useToast();
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getCompanySettings()
      .then((data) => setForm({ ...EMPTY_FORM, ...data }))
      .catch((err) => showError(err?.message || 'Could not load company settings.'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await updateCompanySettings({
        company_name: form.company_name,
        address: form.address,
        phone: form.phone,
        website: form.website,
        logo_url: form.logo_url,
      });
      success('Company info saved');
    } catch (err) {
      showError(err.message || 'Could not save company info.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className={styles.skeletonWrap}>
        {[0, 1, 2].map((i) => (
          <div key={i} className={`skeleton ${styles.skeletonRow}`} />
        ))}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <div className={styles.grid2}>
        <Input label="Company name" name="company_name" value={form.company_name} onChange={handleChange} />
        <Input label="Website" name="website" value={form.website} onChange={handleChange} />
        <Input label="Phone" name="phone" value={form.phone} onChange={handleChange} />
        <Input label="Logo URL" name="logo_url" value={form.logo_url} onChange={handleChange} placeholder="https://…" />
      </div>
      <Input label="Address" name="address" value={form.address} onChange={handleChange} />

      <div className={styles.formActions}>
        <Button type="submit" loading={saving}>
          Save changes
        </Button>
      </div>
    </form>
  );
}
