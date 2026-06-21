import { useState } from 'react';
import { UserPlus, Check, X, Shield, Users, AlertCircle, Lock } from 'lucide-react';
import { useStore, type Member, type MemberType } from '../store';
import { t } from '../i18n';

export default function Membership() {
  const { lang, members, currentUser, addMember, approveMember, refuseMember, showJoinModal, setShowJoinModal } = useStore();
  const [ucaAccepted, setUcaAccepted] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const typeOrder: Record<MemberType, number> = { admin: 0, council: 1, active: 2, member: 3, visitor: 4 };

  const filteredMembers = members
    .filter(m => filterType === 'all' || m.type === filterType)
    .filter(m => m.username.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => typeOrder[a.type] - typeOrder[b.type]);

  const handleJoinRequest = () => {
    if (!newUsername.trim() || !newEmail.trim()) return;
    const colors = ['#000000','#7C3AED','#0EA5E9','#059669','#D97706','#DC2626'];
    const newMember: Member = {
      id: `u${Date.now()}`,
      username: newUsername.trim(),
      email: newEmail.trim(),
      avatar: colors[Math.floor(Math.random() * colors.length)],
      address: newAddress.trim() || '0x0000...0000',
      verifiedAddress: null,
      addressVerifiedAt: null,
      type: 'visitor',
      rep: 0,
      web: 0,
      repHistory: [],
      joinedAt: '',
      approvals: 0,
      approvedBy: [],
    };
    addMember(newMember);
    setNewUsername('');
    setNewEmail('');
    setNewAddress('');
    setUcaAccepted(false);
    setShowJoinModal(false);
  };

  const pendingMembers = members.filter(m => m.type === 'visitor');

  const getBadgeClass = (type: MemberType) => {
    switch (type) {
      case 'admin': return 'badge-admin';
      case 'council': return 'badge-council';
      case 'active': return 'badge-active';
      case 'member': return 'badge-member';
      default: return 'badge-visitor';
    }
  };

  const isAdmin = currentUser.type === 'admin';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between animate-fade-in-up">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t('membership.title', lang)}</h1>
          <p className="text-[var(--muted)] mt-1">
            {members.filter(m => m.type !== 'visitor').length} {lang === 'en' ? 'approved' : 'approuvés'}
            {pendingMembers.length > 0 && ` · ${pendingMembers.length} ${lang === 'en' ? 'pending' : 'en attente'}`}
          </p>
        </div>
        <button onClick={() => setShowJoinModal(true)} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-medium hover:opacity-90 transition-opacity">
          <UserPlus className="w-4 h-4" />
          {t('membership.request', lang)}
        </button>
      </div>

      {/* Pending approvals */}
      {pendingMembers.length > 0 && (
        <div className="glass rounded-2xl p-5 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <h3 className="font-semibold text-sm mb-4 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-[var(--warning)]" />
            {t('membership.pending', lang)} ({pendingMembers.length})
          </h3>
          <div className="space-y-3">
            {pendingMembers.map(m => (
              <div key={m.id} className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold" style={{ background: m.avatar }}>
                    {m.username[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{m.username}</p>
                    <p className="text-xs text-[var(--muted)]">{m.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[var(--muted)]">
                    {isAdmin ? t('membership.adminApprove', lang) : `${m.approvals}/2 ${t('membership.approvalsNeeded', lang)}`}
                  </span>
                  <button onClick={() => approveMember(m.id, currentUser.id)} className="p-2 rounded-lg bg-green-100 text-[var(--success)] hover:bg-green-200 transition-colors">
                    <Check className="w-4 h-4" />
                  </button>
                  <button onClick={() => refuseMember(m.id)} className="p-2 rounded-lg bg-red-100 text-[var(--error)] hover:bg-red-200 transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
        <input
          className="px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm w-48"
          placeholder={t('common.search', lang)}
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
        />
        <div className="flex gap-1.5">
          {['all', 'admin', 'council', 'active', 'member', 'visitor'].map(type => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                filterType === type ? 'bg-[var(--accent)] text-white' : 'bg-black/5 text-[var(--muted)] hover:bg-black/10'
              }`}
            >
              {type === 'all' ? (lang === 'en' ? 'All' : 'Tous') : t(`membership.${type}`, lang)}
            </button>
          ))}
        </div>
      </div>

      {/* Members list */}
      <div className="glass rounded-2xl overflow-hidden animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
        <div className="grid grid-cols-12 gap-2 px-5 py-3 text-xs font-semibold text-[var(--muted)] border-b border-[var(--border)]">
          <span className="col-span-4">{lang === 'en' ? 'Member' : 'Membre'}</span>
          <span className="col-span-2">{t('membership.type', lang)}</span>
          <span className="col-span-2 text-center">REP</span>
          <span className="col-span-2 text-center">WEB</span>
          <span className="col-span-2 text-right">{lang === 'en' ? 'Verified' : 'Vérifié'}</span>
        </div>
        {filteredMembers.map((m) => (
          <div key={m.id} className="grid grid-cols-12 gap-2 items-center px-5 py-3 hover:bg-black/[0.02] transition-colors border-b border-[var(--border)] last:border-0">
            <div className="col-span-4 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0" style={{ background: m.avatar }}>
                {m.username[0].toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">{m.username}</p>
                <p className="text-xs text-[var(--muted)] truncate font-mono">{m.address}</p>
              </div>
            </div>
            <div className="col-span-2">
              <span className={`text-xs px-2 py-0.5 rounded-full ${getBadgeClass(m.type)}`}>
                {t(`membership.${m.type}`, lang)}
              </span>
            </div>
            <div className="col-span-2 text-center font-mono text-sm token-rep font-semibold">{m.rep}</div>
            <div className="col-span-2 text-center font-mono text-sm token-web font-semibold">{m.web}</div>
            <div className="col-span-2 text-right">
              {m.verifiedAddress ? (
                <span className="flex items-center gap-1 text-xs text-[var(--success)] justify-end">
                  <Check className="w-3 h-3" />
                  {t('membership.verified', lang)}
                </span>
              ) : (
                <span className="text-xs text-[var(--muted)]">{t('membership.unverified', lang)}</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Join Modal */}
      {showJoinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setShowJoinModal(false)}>
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />
          <div className="relative w-full max-w-md glass rounded-2xl p-6 animate-fade-in-up shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold">{t('membership.request', lang)}</h2>
              <button onClick={() => setShowJoinModal(false)} className="p-1 rounded-lg hover:bg-black/5 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[var(--muted)] mb-1">{t('profile.username', lang)}</label>
                <input className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm" value={newUsername} onChange={e => setNewUsername(e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--muted)] mb-1">{t('profile.email', lang)}</label>
                <input className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm" value={newEmail} onChange={e => setNewEmail(e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--muted)] mb-1">{t('profile.address', lang)}</label>
                <input className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm font-mono" placeholder="0x..." value={newAddress} onChange={e => setNewAddress(e.target.value)} />
              </div>

              <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                <div className="flex items-start gap-3">
                  <button
                    role="checkbox"
                    aria-checked={ucaAccepted}
                    onClick={() => setUcaAccepted(!ucaAccepted)}
                    className={`mt-0.5 w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${ucaAccepted ? 'bg-[var(--accent)] border-[var(--accent)]' : 'border-[var(--muted)]'}`}
                  >
                    {ucaAccepted && <Check className="w-3 h-3 text-white" />}
                  </button>
                  <div>
                    <p className="text-sm font-medium">{t('membership.uca', lang)}</p>
                    <p className="text-xs text-[var(--muted)] mt-1">{lang === 'en' ? 'I agree to the User Contributor Agreement and commit to contributing positively.' : 'J\'accepte l\'accord et m\'engage à contribuer positivement.'}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowJoinModal(false)} className="flex-1 px-4 py-2.5 rounded-xl border border-[var(--border)] text-sm font-medium hover:bg-black/3 transition-colors">
                {t('common.cancel', lang)}
              </button>
              <button
                onClick={handleJoinRequest}
                disabled={!ucaAccepted || !newUsername.trim() || !newEmail.trim()}
                className="flex-1 px-4 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {t('common.submit', lang)}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
