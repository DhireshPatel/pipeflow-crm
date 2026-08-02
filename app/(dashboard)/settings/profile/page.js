'use client';

import { useState } from 'react';
import { User, Camera } from 'lucide-react';
import { motion } from 'framer-motion';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { createClient } from '@/lib/supabase/client';
import styles from '../placeholder.module.css';
import formStyles from './profile.module.css';

export default function ProfilePage() {
  const { user } = useAuth();
  const { success, error: showError } = useToast();
  const supabase = createClient();

  const [fullName, setFullName] = useState(user?.user_metadata?.full_name || '');
  const [saving, setSaving] = useState(false);

  const initials = (fullName || user?.email || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);

    // Update both the auth user's metadata and the profiles table so the
    // name stays consistent everywhere it's displayed in the app.
    const { error: authError } = await supabase.auth.updateUser({
      data: { full_name: fullName },
    });
    const { error: profileError } = await supabase
      .from('profiles')
      .update({ full_name: fullName })
      .eq('id', user.id);

    setSaving(false);

    if (authError || profileError) {
      showError('Could not save your profile. Please try again.');
      return;
    }
    success('Profile updated');
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      <h1 className={formStyles.heading}>Profile</h1>
      <p className={formStyles.subheading}>Update your personal information.</p>

      <div className={`card ${formStyles.card}`}>
        <div className={formStyles.avatarRow}>
          <div className={formStyles.avatarLarge}>{initials}</div>
          <button type="button" className={formStyles.uploadBtn}>
            <Camera size={15} /> Change photo
          </button>
        </div>

        <form onSubmit={handleSave} className={formStyles.form}>
          <Input
            label="Full name"
            icon={User}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
          <Input label="Email" value={user?.email || ''} disabled />

          <Button type="submit" loading={saving}>
            Save changes
          </Button>
        </form>
      </div>
    </motion.div>
  );
}
