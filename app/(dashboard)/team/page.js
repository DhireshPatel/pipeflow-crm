'use client';

import { useCallback, useEffect, useState } from 'react';
import { UsersRound, Trash2, Mail } from 'lucide-react';
import { motion } from 'framer-motion';
import PageHeader from '@/components/ui/PageHeader';
import Select from '@/components/ui/Select';
import Badge from '@/components/ui/Badge';
import EmptyState from '@/components/ui/EmptyState';
import InviteMemberModal from '@/components/team/InviteMemberModal';
import { useToast } from '@/hooks/useToast';
import { listTeamMembers, updateMemberRole, listTeamInvites, createTeamInvite, deleteTeamInvite } from '@/services/team';
import styles from './team.module.css';

const ROLES = ['admin', 'manager', 'sales_executive'];
const ROLE_TONE = { admin: 'danger', manager: 'warning', sales_executive: 'primary' };

export default function TeamPage() {
  const { success, error: showError } = useToast();

  const [members, setMembers] = useState(null);
  const [invites, setInvites] = useState(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviting, setInviting] = useState(false);

  const fetchAll = useCallback(async () => {
    try {
      const [m, i] = await Promise.all([listTeamMembers(), listTeamInvites()]);
      setMembers(m);
      setInvites(i);
    } catch (err) {
      console.error('team fetch failed:', err);
      showError(err?.message || 'Could not load the team.');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  async function handleRoleChange(member, role) {
    const previous = members;
    setMembers((current) => current.map((m) => (m.id === member.id ? { ...m, role } : m)));
    try {
      await updateMemberRole(member.id, role);
      success(`${member.full_name || 'Member'}'s role updated`);
    } catch (err) {
      setMembers(previous);
      showError('Could not update this role.');
    }
  }

  async function handleInvite(email, role) {
    setInviting(true);
    try {
      await createTeamInvite(email, role);
      success('Invite sent (recorded as pending)');
      setInviteOpen(false);
      fetchAll();
    } catch (err) {
      showError(err.message || 'Could not send this invite.');
    } finally {
      setInviting(false);
    }
  }

  async function handleCancelInvite(id) {
    try {
      await deleteTeamInvite(id);
      fetchAll();
    } catch (err) {
      showError('Could not cancel this invite.');
    }
  }

  return (
    <div>
      <PageHeader
        title="Team"
        subtitle={members ? `${members.length} member${members.length === 1 ? '' : 's'}` : ''}
        actionLabel="Invite member"
        onAction={() => setInviteOpen(true)}
      />

      <div className={`card ${styles.section}`}>
        <h3 className={styles.sectionTitle}>Members</h3>
        {members === null ? (
          <div className={styles.skeletonWrap}>
            {[0, 1, 2].map((i) => (
              <div key={i} className={`skeleton ${styles.skeletonRow}`} />
            ))}
          </div>
        ) : members.length === 0 ? (
          <EmptyState icon={UsersRound} title="No team members yet" />
        ) : (
          <div className={styles.list}>
            {members.map((member, i) => {
              const initials = (member.full_name || '?').slice(0, 2).toUpperCase();
              return (
                <motion.div key={member.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2, delay: i * 0.02 }} className={styles.row}>
                  <span className={styles.avatar}>{initials}</span>
                  <div className={styles.rowInfo}>
                    <p className={styles.name}>{member.full_name || 'Unnamed'}</p>
                  </div>
                  <Select
                    value={member.role}
                    onChange={(e) => handleRoleChange(member, e.target.value)}
                    options={ROLES}
                    className={styles.roleSelect}
                  />
                  <Badge tone={ROLE_TONE[member.role] || 'neutral'}>{member.role.replace('_', ' ')}</Badge>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      <div className={`card ${styles.section}`}>
        <h3 className={styles.sectionTitle}>Pending invites</h3>
        {invites === null ? (
          <div className={styles.skeletonWrap}>
            <div className={`skeleton ${styles.skeletonRow}`} />
          </div>
        ) : invites.length === 0 ? (
          <p className={styles.emptyText}>No pending invites.</p>
        ) : (
          <div className={styles.list}>
            {invites.map((invite) => (
              <div key={invite.id} className={styles.row}>
                <span className={styles.mailIcon}>
                  <Mail size={15} />
                </span>
                <div className={styles.rowInfo}>
                  <p className={styles.name}>{invite.email}</p>
                  <p className={styles.meta}>Invited as {invite.role.replace('_', ' ')}</p>
                </div>
                <Badge tone="warning">{invite.status}</Badge>
                <button className={styles.cancelBtn} onClick={() => handleCancelInvite(invite.id)} aria-label="Cancel invite">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <InviteMemberModal open={inviteOpen} onClose={() => setInviteOpen(false)} onSubmit={handleInvite} saving={inviting} />
    </div>
  );
}
