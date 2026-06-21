import { useState } from 'react';
import {
  Shield, Vote, Check, X, Plus, ChevronDown, Users, Coins, FileText, TrendingUp
} from 'lucide-react';
import { useStore } from '../store';
import { t } from '../i18n';

export default function Council() {
  const { lang, currentUser, councilMembers, proposals, signProposal, addProposal, tokenomics, distributeWeeklyTokens, members } = useStore();
  const [showNewProposal, setShowNewProposal] = useState(false);
  const [proposalForm, setProposalForm] = useState({ title: '', description: '', type: 'council' as 'council' | 'community' });
  const [activeFilter, setActiveFilter] = useState<'all' | 'council' | 'community'>('all');

  const isCouncil = currentUser.type === 'council' || currentUser.type === 'admin';

  const filteredProposals = proposals.filter(p => activeFilter === 'all' || p.type === activeFilter);

  const handleSign = (proposalId: string) => {
    signProposal(proposalId, currentUser.id);
  };

  const handleSubmitProposal = () => {
    if (!proposalForm.title.trim() || !proposalForm.description.trim()) return;
    addProposal(proposalForm.title, proposalForm.description, proposalForm.type);
    setProposalForm({ title: '', description: '', type: 'council' });
    setShowNewProposal(false);
  };

  const handleDistribute = () => {
    distributeWeeklyTokens();
  };

  const getAvgRep = (member: { repHistory: number[] }) => {
    if (member.repHistory.length === 0) return 0;
    return Math.round(member.repHistory.reduce((a, b) => a + b, 0) / member.repHistory.length);
  };

  const getMemberName = (id: string) => members.find(m => m.id === id)?.username || id;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="animate-fade-in-up">
        <h1 className="text-2xl font-bold tracking-tight">{t('council.title', lang)}</h1>
        <p className="text-[var(--muted)] mt-1">{t('council.topRep', lang)}</p>
      </div>

      {/* Council Members */}
      <div className="glass rounded-2xl p-5 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
        <h3 className="font-semibold text-sm mb-4 flex items-center gap-2">
          <Shield className="w-4 h-4" />
          {t('council.members', lang)} ({councilMembers.length})
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {councilMembers.map((m, i) => (
            <div key={m.id} className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold" style={{ background: m.avatar }}>
                  {m.username[0].toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-sm">{m.username}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full badge-council`}>
                    #{i + 1}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--muted)]">{t('council.avgRep', lang)}</span>
                <span className="font-mono font-semibold token-rep">{getAvgRep(m)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Responsibilities */}
      <div className="glass rounded-2xl p-5 animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
        <h3 className="font-semibold text-sm mb-3">{t('council.responsibilities', lang)}</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] flex items-center gap-2">
            <Users className="w-4 h-4 text-[var(--muted)]" />
            <span>{t('council.respMembership', lang)}</span>
          </div>
          <div className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] flex items-center gap-2">
            <Coins className="w-4 h-4 text-[var(--muted)]" />
            <span>{t('council.respTreasury', lang)}</span>
          </div>
          <div className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[var(--muted)]" />
            <span>{t('council.respDistribution', lang)}</span>
          </div>
          <div className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] flex items-center gap-2">
            <FileText className="w-4 h-4 text-[var(--muted)]" />
            <span>{t('council.respProposals', lang)}</span>
          </div>
        </div>
      </div>

      {/* Weekly Distribution (Council only) */}
      {isCouncil && (
        <div className="glass rounded-2xl p-5 animate-fade-in-up border-2 border-[var(--accent)]/20" style={{ animationDelay: '0.2s' }}>
          <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
            <Coins className="w-4 h-4" />
            {t('admin.weeklyDist', lang)}
          </h3>
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-xs text-[var(--muted)]">{lang === 'en' ? 'Available to distribute' : 'Disponible'}</p>
              <p className="font-mono text-lg font-bold token-web">{(tokenomics.rewardsTreasury * tokenomics.weeklyDistPct / 100).toLocaleString()} WEB</p>
            </div>
            <button onClick={handleDistribute} className="px-4 py-2 rounded-xl bg-[var(--web-color)] text-white text-sm font-medium hover:opacity-90 transition-opacity">
              {t('admin.distBtn', lang)}
            </button>
          </div>
          <div className="text-xs text-[var(--muted)]">
            {lang === 'en' ? `Already distributed: ${tokenomics.weeklyDistributed.toLocaleString()} WEB this cycle` : `Distribué : ${tokenomics.weeklyDistributed.toLocaleString()} WEB`}
          </div>
        </div>
      )}

      {/* Proposals */}
      <div className="glass rounded-2xl p-5 animate-fade-in-up" style={{ animationDelay: '0.25s' }}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-sm">{t('council.proposals', lang)}</h3>
          {isCouncil && (
            <button onClick={() => setShowNewProposal(true)} className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[var(--accent)] text-white text-xs font-medium hover:opacity-90 transition-opacity">
              <Plus className="w-3 h-3" />
              {t('council.newProposal', lang)}
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="flex gap-1.5 mb-4">
          {(['all', 'council', 'community'] as const).map(f => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                activeFilter === f ? 'bg-[var(--accent)] text-white' : 'bg-black/5 text-[var(--muted)] hover:bg-black/10'
              }`}
            >
              {f === 'all' ? (lang === 'en' ? 'All' : 'Tous') : t(`council.${f}Proposals`, lang)}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {filteredProposals.map(p => {
            const isSigned = p.signatures.includes(currentUser.id);
            const isExecuted = p.status === 'executed';
            const canSign = isCouncil || p.type === 'community';
            return (
              <div key={p.id} className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="text-sm font-semibold">{p.title}</h4>
                    <p className="text-xs text-[var(--muted)] mt-1">{p.description}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${
                    p.status === 'executed' ? 'bg-green-100 text-[var(--success)]' : p.status === 'rejected' ? 'bg-red-100 text-[var(--error)]' : 'bg-yellow-100 text-[var(--warning)]'
                  }`}>
                    {p.status === 'executed' ? (lang === 'en' ? 'Executed' : 'Exécuté') : p.status === 'rejected' ? (lang === 'en' ? 'Rejected' : 'Refusé') : (lang === 'en' ? 'Active' : 'Actif')}
                  </span>
                </div>

                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center gap-2">
                    <Users className="w-3 h-3 text-[var(--muted)]" />
                    <span className="text-xs text-[var(--muted)]">
                      {p.signatures.length}/{p.requiredSigs} {lang === 'en' ? 'signatures' : 'signatures'}
                    </span>
                    <div className="flex gap-1">
                      {Array.from({ length: p.requiredSigs }).map((_, i) => (
                        <div key={i} className={`w-2 h-2 rounded-full ${i < p.signatures.length ? 'bg-[var(--success)]' : 'bg-black/10'}`} />
                      ))}
                    </div>
                  </div>

                  {canSign && !isSigned && p.status === 'active' && (
                    <button onClick={() => handleSign(p.id)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent)] text-white text-xs font-medium hover:opacity-90 transition-opacity">
                      <Check className="w-3 h-3" />
                      {t('council.sign', lang)}
                    </button>
                  )}

                  {isSigned && !isExecuted && (
                    <span className="flex items-center gap-1 text-xs text-[var(--success)] font-medium">
                      <Check className="w-3 h-3" />
                      {t('council.signed', lang)}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5 mt-3">
                  {p.signatures.map(sid => (
                    <span key={sid} className="text-xs px-2 py-0.5 rounded-full bg-black/5 font-medium">
                      {getMemberName(sid)}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* New Proposal Modal */}
      {showNewProposal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setShowNewProposal(false)}>
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />
          <div className="relative w-full max-w-md glass rounded-2xl p-6 animate-fade-in-up shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold">{t('council.newProposal', lang)}</h2>
              <button onClick={() => setShowNewProposal(false)} className="p-1 rounded-lg hover:bg-black/5 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[var(--muted)] mb-1">{t('council.proposalTitle', lang)}</label>
                <input
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
                  value={proposalForm.title}
                  onChange={e => setProposalForm({ ...proposalForm, title: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--muted)] mb-1">{t('council.proposalDesc', lang)}</label>
                <textarea
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm resize-none min-h-[100px]"
                  value={proposalForm.description}
                  onChange={e => setProposalForm({ ...proposalForm, description: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--muted)] mb-1">{t('council.proposalType', lang)}</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setProposalForm({ ...proposalForm, type: 'council' })}
                    className={`flex-1 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      proposalForm.type === 'council' ? 'bg-[var(--accent)] text-white' : 'bg-black/5 text-[var(--muted)] hover:bg-black/10'
                    }`}
                  >
                    {t('council.councilType', lang)}
                  </button>
                  <button
                    onClick={() => setProposalForm({ ...proposalForm, type: 'community' })}
                    className={`flex-1 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      proposalForm.type === 'community' ? 'bg-[var(--accent)] text-white' : 'bg-black/5 text-[var(--muted)] hover:bg-black/10'
                    }`}
                  >
                    {t('council.communityType', lang)}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowNewProposal(false)} className="flex-1 px-4 py-2.5 rounded-xl border border-[var(--border)] text-sm font-medium hover:bg-black/3 transition-colors">
                {t('common.cancel', lang)}
              </button>
              <button
                onClick={handleSubmitProposal}
                disabled={!proposalForm.title.trim() || !proposalForm.description.trim()}
                className="flex-1 px-4 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {t('council.submitProposal', lang)}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
