import { useState } from 'react';
import { Coins, TrendingUp, Clock, PieChart, Edit, Check, X } from 'lucide-react';
import { useStore } from '../store';
import { t } from '../i18n';
import { PieChart as RePieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

export default function Tokenomics() {
  const { lang, tokenomics, setTokenomics, currentUser } = useStore();
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState(tokenomics);

  const isAdmin = currentUser.type === 'admin';

  const treasuryData = [
    { name: t('tokenomics.rewards', lang), value: tokenomics.rewardsPct, color: 'var(--rep-color)' },
    { name: t('tokenomics.marketing', lang), value: tokenomics.marketingPct, color: 'var(--web-color)' },
    { name: t('tokenomics.councilTreasury', lang), value: tokenomics.councilPct, color: 'var(--muted)' },
  ];

  const supplyData = [
    { name: lang === 'en' ? 'Minted' : 'Frapé', value: tokenomics.totalMinted, color: 'var(--accent)' },
    { name: lang === 'en' ? 'Remaining' : 'Restant', value: tokenomics.maxSupply - tokenomics.totalMinted, color: '#E5E7EB' },
  ];

  const weeklyAvailable = tokenomics.rewardsTreasury * (tokenomics.weeklyDistPct / 100);

  const handleSave = () => {
    setTokenomics(editForm);
    setEditing(false);
  };

  const handleCancel = () => {
    setEditForm(tokenomics);
    setEditing(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between animate-fade-in-up">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t('tokenomics.title', lang)}</h1>
          <p className="text-[var(--muted)] mt-1">
            WEB Token — Bitcoin-style tokenomics
          </p>
        </div>
        {isAdmin && (
          <button
            onClick={() => setEditing(!editing)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border)] text-sm font-medium hover:bg-black/3 transition-colors"
          >
            <Edit className="w-4 h-4" />
            {editing ? (lang === 'en' ? 'Viewing' : 'Affichage') : (lang === 'en' ? 'Edit' : 'Modifier')}
          </button>
        )}
      </div>

      {/* Key metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: t('tokenomics.maxSupply', lang), value: `${(tokenomics.maxSupply / 1000000).toFixed(0)}M`, sub: 'WEB' },
          { label: t('tokenomics.minted', lang), value: `${(tokenomics.totalMinted / 1000000).toFixed(2)}M`, sub: `${((tokenomics.totalMinted / tokenomics.maxSupply) * 100).toFixed(1)}%` },
          { label: t('tokenomics.available', lang), value: weeklyAvailable.toLocaleString(), sub: 'WEB' },
          { label: t('tokenomics.launchDate', lang), value: tokenomics.launchDate, sub: '' },
        ].map((metric, i) => (
          <div
            key={i}
            className="glass rounded-2xl p-5 glass-hover transition-all duration-200 animate-fade-in-up"
            style={{ animationDelay: `${i * 0.08}s` }}
          >
            <p className="text-xs text-[var(--muted)] mb-1">{metric.label}</p>
            <p className="font-mono text-xl font-bold tracking-tight">{metric.value}</p>
            {metric.sub && <p className="text-xs text-[var(--muted)] mt-0.5">{metric.sub}</p>}
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Supply pie chart */}
        <div className="glass rounded-2xl p-5 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
          <h3 className="font-semibold text-sm mb-4">{lang === 'en' ? 'Supply Distribution' : 'Distribution de l\'offre'}</h3>
          <div className="flex items-center gap-6">
            <ResponsiveContainer width={160} height={160}>
              <RePieChart>
                <Pie data={supplyData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value" strokeWidth={0}>
                  {supplyData.map((_, i) => (
                    <Cell key={i} fill={i === 0 ? '#000000' : '#E5E7EB'} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: number) => v.toLocaleString()} />
              </RePieChart>
            </ResponsiveContainer>
            <div className="space-y-3">
              {supplyData.map((d, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ background: i === 0 ? '#000000' : '#E5E7EB' }} />
                  <span className="text-sm">{d.name}</span>
                  <span className="text-sm font-mono font-semibold ml-auto">{(d.value / 1000000).toFixed(2)}M</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Minting allocation pie chart */}
        <div className="glass rounded-2xl p-5 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
          <h3 className="font-semibold text-sm mb-4">{lang === 'en' ? 'Minting Allocation' : 'Allocation de frappe'}</h3>
          <div className="flex items-center gap-6">
            <ResponsiveContainer width={160} height={160}>
              <RePieChart>
                <Pie data={treasuryData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value" strokeWidth={0}>
                  <Cell fill="#7C3AED" />
                  <Cell fill="#0EA5E9" />
                  <Cell fill="#6B6B6B" />
                </Pie>
                <Tooltip formatter={(v: number) => `${v}%`} />
              </RePieChart>
            </ResponsiveContainer>
            <div className="space-y-3">
              {treasuryData.map((d, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ background: d.color }} />
                  <span className="text-sm">{d.name}</span>
                  <span className="text-sm font-mono font-semibold ml-auto">{d.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Treasury accounts */}
      <div className="glass rounded-2xl p-5 animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
        <h3 className="font-semibold text-sm mb-4">{lang === 'en' ? 'Treasury Accounts' : 'Comptes de trésorerie'}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { name: t('tokenomics.rewards', lang), amount: tokenomics.rewardsTreasury, color: 'var(--rep-color)', pct: tokenomics.rewardsPct },
            { name: t('tokenomics.marketing', lang), amount: tokenomics.marketingTreasury, color: 'var(--web-color)', pct: tokenomics.marketingPct },
            { name: t('tokenomics.councilTreasury', lang), amount: tokenomics.councilTreasury, color: 'var(--muted)', pct: tokenomics.councilPct },
          ].map((treasury, i) => (
            <div key={i} className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full" style={{ background: treasury.color }} />
                <span className="text-xs font-medium text-[var(--muted)]">{treasury.name}</span>
                <span className="text-xs text-[var(--muted)] ml-auto">{treasury.pct}%</span>
              </div>
              <p className="font-mono text-lg font-bold">{treasury.amount.toLocaleString()}</p>
              <p className="text-xs text-[var(--muted)]">WEB</p>
            </div>
          ))}
        </div>
      </div>

      {/* Admin edit panel */}
      {editing && isAdmin && (
        <div className="glass rounded-2xl p-5 animate-fade-in-up border-2 border-[var(--accent)]/20">
          <h3 className="font-semibold text-sm mb-4 flex items-center gap-2">
            <Edit className="w-4 h-4" />
            {lang === 'en' ? 'Edit Tokenomics Configuration' : 'Modifier la configuration tokenomics'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { key: 'maxSupply', label: t('tokenomics.maxSupply', lang) },
              { key: 'halvingPeriod', label: t('tokenomics.halving', lang) + ' (months)' },
              { key: 'postMaxInflation', label: t('tokenomics.inflation', lang) + ' (%)' },
              { key: 'mintInterval', label: t('tokenomics.mintInterval', lang) + ' (min)' },
              { key: 'rewardsPct', label: t('tokenomics.rewards', lang) + ' (%)' },
              { key: 'marketingPct', label: t('tokenomics.marketing', lang) + ' (%)' },
              { key: 'councilPct', label: t('tokenomics.councilTreasury', lang) + ' (%)' },
              { key: 'weeklyDistPct', label: t('tokenomics.weeklyDist', lang) + ' (%)' },
              { key: 'launchDate', label: t('tokenomics.launchDate', lang) },
            ].map(({ key, label }) => (
              <div key={key}>
                <label className="block text-xs font-medium text-[var(--muted)] mb-1">{label}</label>
                <input
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm font-mono"
                  type={key === 'launchDate' ? 'date' : 'number'}
                  value={(editForm as Record<string, string | number>)[key]}
                  onChange={e => setEditForm({ ...editForm, [key]: key === 'launchDate' ? e.target.value : Number(e.target.value) })}
                />
              </div>
            ))}
          </div>
          <div className="flex gap-3 mt-6">
            <button
              onClick={handleCancel}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border)] text-sm font-medium hover:bg-black/3 transition-colors"
            >
              <X className="w-4 h-4" />
              {t('common.cancel', lang)}
            </button>
            <button
              onClick={handleSave}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-medium hover:opacity-90 transition-opacity"
            >
              <Check className="w-4 h-4" />
              {t('common.save', lang)}
            </button>
          </div>
        </div>
      )}

      {/* Tokenomics rules */}
      <div className="glass rounded-2xl p-5 animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
        <h3 className="font-semibold text-sm mb-4">{lang === 'en' ? 'Tokenomics Rules' : 'Règles tokenomics'}</h3>
        <div className="space-y-3 text-sm text-[var(--muted)]">
          <div className="flex items-start gap-3 p-3 rounded-xl bg-[var(--bg)]">
            <Coins className="w-4 h-4 mt-0.5 shrink-0" />
            <p>{lang === 'en'
              ? `Max supply of ${(tokenomics.maxSupply / 1000000).toFixed(0)}M WEB tokens with halving every ${tokenomics.halvingPeriod} months.`
              : `Offre maximale de ${(tokenomics.maxSupply / 1000000).toFixed(0)}M jetons WEB avec halving tous les ${tokenomics.halvingPeriod} mois.`
            }</p>
          </div>
          <div className="flex items-start gap-3 p-3 rounded-xl bg-[var(--bg)]">
            <TrendingUp className="w-4 h-4 mt-0.5 shrink-0" />
            <p>{lang === 'en'
              ? `${tokenomics.postMaxInflation}% inflation after max supply is reached.`
              : `${tokenomics.postMaxInflation}% d'inflation après que l'offre maximale est atteinte.`
            }</p>
          </div>
          <div className="flex items-start gap-3 p-3 rounded-xl bg-[var(--bg)]">
            <Clock className="w-4 h-4 mt-0.5 shrink-0" />
            <p>{lang === 'en'
              ? `Tokens minted every ${tokenomics.mintInterval} minutes and distributed: ${tokenomics.rewardsPct}% Rewards, ${tokenomics.marketingPct}% Marketing, ${tokenomics.councilPct}% Council.`
              : `Jetons frappés toutes les ${tokenomics.mintInterval} minutes et distribués : ${tokenomics.rewardsPct}% Récompenses, ${tokenomics.marketingPct}% Marketing, ${tokenomics.councilPct}% Conseil.`
            }</p>
          </div>
          <div className="flex items-start gap-3 p-3 rounded-xl bg-[var(--bg)]">
            <PieChart className="w-4 h-4 mt-0.5 shrink-0" />
            <p>{lang === 'en'
              ? `${tokenomics.weeklyDistPct}% of Rewards treasury made available each week for consensus distribution.`
              : `${tokenomics.weeklyDistPct}% de la trésorerie Récompenses disponible chaque semaine pour la distribution du consensus.`
            }</p>
          </div>
        </div>
      </div>
    </div>
  );
}
