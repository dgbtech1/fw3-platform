import { useState } from 'react';
import {
  ArrowRight, Users, Vote, Coins, Shield, TrendingUp,
  Check, ChevronRight, Globe, Menu, X
} from 'lucide-react';
import { useStore } from '../store';
import { t } from '../i18n';

const features = [
  {
    icon: Users,
    titleEn: 'Community Governance',
    titleFr: 'Gouvernance communautaire',
    descEn: 'Members participate in weekly consensus meetings to share contributions and rank peers fairly.',
    descFr: 'Les membres participent à des réunions de consensus hebdomadaires pour partager leurs contributions et classer les pairs équitablement.',
    color: 'var(--rep-color)',
  },
  {
    icon: Coins,
    titleEn: 'Token Rewards',
    titleFr: 'Récompenses en jetons',
    descEn: 'Earn REP and WEB tokens through active participation and valuable contributions to the community.',
    descFr: 'Gagnez des jetons REP et WEB grâce à une participation active et des contributions précieuses à la communauté.',
    color: 'var(--web-color)',
  },
  {
    icon: Shield,
    titleEn: 'Council Elections',
    titleFr: 'Élections du conseil',
    descEn: 'Democratic election of council members with multi-signature decision making for transparency.',
    descFr: 'Élection démocratique des membres du conseil avec prise de décision multi-signatures pour la transparence.',
    color: 'var(--warning)',
  },
  {
    icon: TrendingUp,
    titleEn: 'Bitcoin-Style Tokenomics',
    titleFr: 'Tokenomics style Bitcoin',
    descEn: 'Deflationary token model with halving every 3 months and transparent treasury management.',
    descFr: 'Modèle de jeton déflationniste avec halving tous les 3 mois et gestion transparente de la trésorerie.',
    color: 'var(--success)',
  },
];

const steps = [
  {
    step: '01',
    titleEn: 'Request to Join',
    titleFr: 'Demander à rejoindre',
    descEn: 'Submit your request and get approved by existing members to join the community.',
    descFr: 'Soumettez votre demande et obtenez l\'approbation des membres existants pour rejoindre la communauté.',
  },
  {
    step: '02',
    titleEn: 'Participate Weekly',
    titleFr: 'Participez chaque semaine',
    descEn: 'Sign up for consensus meetings, share your contributions, and rank your peers.',
    descFr: 'Inscrivez-vous aux réunions de consensus, partagez vos contributions et classez vos pairs.',
  },
  {
    step: '03',
    titleEn: 'Earn Rewards',
    titleFr: 'Gagnez des récompenses',
    descEn: 'Receive REP and WEB tokens based on your contributions and community recognition.',
    descFr: 'Recevez des jetons REP et WEB basés sur vos contributions et la reconnaissance de la communauté.',
  },
  {
    step: '04',
    titleEn: 'Shape the Future',
    titleFr: 'Façonnez l\'avenir',
    descEn: 'Vote in council elections and participate in governance decisions.',
    descFr: 'Votez aux élections du conseil et participez aux décisions de gouvernance.',
  },
];

export default function HomePage({ onEnterApp }: { onEnterApp: () => void }) {
  const { lang, setLang, setShowJoinModal, showJoinModal, addMember, currentUser } = useStore();
  const [mobileMenu, setMobileMenu] = useState(false);
  const [joinForm, setJoinForm] = useState({ username: '', email: '', address: '', ucaAccepted: false });

  const handleJoinRequest = () => {
    if (!joinForm.username.trim() || !joinForm.email.trim() || !joinForm.ucaAccepted) return;
    const colors = ['#000000', '#7C3AED', '#0EA5E9', '#059669', '#D97706', '#DC2626'];
    addMember({
      id: `u${Date.now()}`,
      username: joinForm.username.trim(),
      email: joinForm.email.trim(),
      avatar: colors[Math.floor(Math.random() * colors.length)],
      address: joinForm.address.trim() || '0x0000...0000',
      type: 'visitor',
      rep: 0,
      web: 0,
      joinedAt: '',
      approvals: 0,
      approvedBy: [],
    });
    setJoinForm({ username: '', email: '', address: '', ucaAccepted: false });
    setShowJoinModal(false);
    onEnterApp();
  };

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-[var(--surface)]/90 backdrop-blur-xl border-b border-[var(--border)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-[var(--accent)] rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">F3</span>
              </div>
              <span className="font-semibold text-xl tracking-tight">FW3</span>
            </div>

            <div className="hidden md:flex items-center gap-6">
              <a href="#features" className="text-sm text-[var(--muted)] hover:text-[var(--text)] transition-colors">
                {lang === 'en' ? 'Features' : 'Fonctionnalités'}
              </a>
              <a href="#how-it-works" className="text-sm text-[var(--muted)] hover:text-[var(--text)] transition-colors">
                {lang === 'en' ? 'How it Works' : 'Comment ça marche'}
              </a>
              <a href="#tokenomics" className="text-sm text-[var(--muted)] hover:text-[var(--text)] transition-colors">
                Tokenomics
              </a>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setLang(lang === 'en' ? 'fr' : 'en')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl hover:bg-black/5 transition-colors text-sm font-medium"
              >
                <Globe className="w-4 h-4" />
                <span className="hidden sm:inline">{lang === 'en' ? 'FR' : 'EN'}</span>
              </button>
              <button
                onClick={onEnterApp}
                className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--accent)] text-white text-sm font-medium hover:opacity-90 transition-opacity"
              >
                {lang === 'en' ? 'Enter App' : 'Entrer'}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                className="md:hidden p-2 rounded-xl hover:bg-black/5 transition-colors"
                onClick={() => setMobileMenu(!mobileMenu)}
              >
                {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenu && (
          <div className="md:hidden border-t border-[var(--border)] bg-[var(--surface)] animate-fade-in">
            <div className="px-4 py-4 space-y-3">
              <a href="#features" className="block text-sm py-2" onClick={() => setMobileMenu(false)}>
                {lang === 'en' ? 'Features' : 'Fonctionnalités'}
              </a>
              <a href="#how-it-works" className="block text-sm py-2" onClick={() => setMobileMenu(false)}>
                {lang === 'en' ? 'How it Works' : 'Comment ça marche'}
              </a>
              <a href="#tokenomics" className="block text-sm py-2" onClick={() => setMobileMenu(false)}>
                Tokenomics
              </a>
              <button
                onClick={() => { setMobileMenu(false); onEnterApp(); }}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-medium"
              >
                {lang === 'en' ? 'Enter App' : 'Entrer'}
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-black/[0.02] to-transparent" />
        <div className="absolute top-20 right-0 w-96 h-96 bg-[var(--rep-color)]/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-[var(--web-color)]/5 rounded-full blur-3xl" />
        
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
          <div className="max-w-3xl animate-fade-in-up">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/5 text-xs font-medium mb-6">
              <span className="w-2 h-2 rounded-full bg-[var(--success)] animate-pulse" />
              {lang === 'en' ? 'Community-powered funding' : 'Financement communautaire'}
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] mb-6">
              {lang === 'en' ? 'Transform Ideas' : 'Transformez vos idées'}
              <br />
              <span className="text-[var(--muted)]">{lang === 'en' ? 'Into Reality' : 'en réalité'}</span>
            </h1>
            
            <p className="text-lg sm:text-xl text-[var(--muted)] leading-relaxed mb-8 max-w-2xl">
              {t('hero.subtitle', lang)}
            </p>
            
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => setShowJoinModal(true)}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--accent)] text-white font-medium hover:opacity-90 transition-opacity"
              >
                {t('hero.cta', lang)}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={onEnterApp}
                className="flex items-center gap-2 px-6 py-3 rounded-xl border border-[var(--border)] font-medium hover:bg-black/3 transition-colors"
              >
                {lang === 'en' ? 'Explore Platform' : 'Explorer la plateforme'}
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-16 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            {[
              { value: '2.45M', label: lang === 'en' ? 'WEB Minted' : 'WEB frappés' },
              { value: '156', label: lang === 'en' ? 'Active Members' : 'Membres actifs' },
              { value: '18', label: lang === 'en' ? 'Consensus Rounds' : 'Tours de consensus' },
              { value: '98%', label: lang === 'en' ? 'Consensus Rate' : 'Taux de consensus' },
            ].map((stat, i) => (
              <div key={i} className="glass rounded-2xl p-4 text-center">
                <p className="font-mono text-2xl font-bold">{stat.value}</p>
                <p className="text-xs text-[var(--muted)] mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 sm:py-28">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 animate-fade-in-up">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
              {lang === 'en' ? 'Built for Communities' : 'Conçu pour les communautés'}
            </h2>
            <p className="text-[var(--muted)] max-w-2xl mx-auto">
              {lang === 'en'
                ? 'A complete platform for community funding, governance, and reward distribution.'
                : 'Une plateforme complète pour le financement communautaire, la gouvernance et la distribution de récompenses.'
              }
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {features.map((f, i) => (
              <div
                key={i}
                className="glass rounded-2xl p-6 glass-hover transition-all duration-200 animate-fade-in-up"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                  style={{ background: `${f.color}15` }}
                >
                  <f.icon className="w-6 h-6" style={{ color: f.color }} />
                </div>
                <h3 className="font-semibold text-lg mb-2">
                  {lang === 'en' ? f.titleEn : f.titleFr}
                </h3>
                <p className="text-sm text-[var(--muted)] leading-relaxed">
                  {lang === 'en' ? f.descEn : f.descFr}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section id="how-it-works" className="py-20 sm:py-28 bg-[var(--surface)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 animate-fade-in-up">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
              {lang === 'en' ? 'How It Works' : 'Comment ça marche'}
            </h2>
            <p className="text-[var(--muted)] max-w-2xl mx-auto">
              {lang === 'en'
                ? 'Join the community, contribute, and earn rewards through transparent consensus.'
                : 'Rejoignez la communauté, contribuez et gagnez des récompenses grâce au consensus transparent.'
              }
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((s, i) => (
              <div
                key={i}
                className="relative animate-fade-in-up"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                {i < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-full w-full h-0.5 bg-gradient-to-r from-[var(--border)] to-transparent z-0" />
                )}
                <div className="relative glass rounded-2xl p-5 h-full">
                  <span className="font-mono text-3xl font-bold text-[var(--border)]">{s.step}</span>
                  <h3 className="font-semibold mt-3 mb-2">
                    {lang === 'en' ? s.titleEn : s.titleFr}
                  </h3>
                  <p className="text-sm text-[var(--muted)]">
                    {lang === 'en' ? s.descEn : s.descFr}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tokenomics Preview */}
      <section id="tokenomics" className="py-20 sm:py-28">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="animate-fade-in-up">
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
                {lang === 'en' ? 'Bitcoin-Style Tokenomics' : 'Tokenomics style Bitcoin'}
              </h2>
              <p className="text-[var(--muted)] mb-6">
                {lang === 'en'
                  ? 'WEB tokens follow a deflationary model inspired by Bitcoin, with transparent treasury management and fair distribution.'
                  : 'Les jetons WEB suivent un modèle déflationniste inspiré de Bitcoin, avec une gestion transparente de la trésorerie et une distribution équitable.'
                }
              </p>
              
              <div className="space-y-4">
                {[
                  { label: lang === 'en' ? 'Max Supply' : 'Offre max', value: '21M WEB' },
                  { label: lang === 'en' ? 'Halving Period' : 'Période de halving', value: lang === 'en' ? '3 months' : '3 mois' },
                  { label: lang === 'en' ? 'Mint Interval' : 'Intervalle de frappe', value: '10 min' },
                  { label: lang === 'en' ? 'Weekly Distribution' : 'Distribution hebdo', value: '30% of Rewards' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between py-3 border-b border-[var(--border)]">
                    <span className="text-sm text-[var(--muted)]">{item.label}</span>
                    <span className="font-mono font-semibold">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
              <div className="glass rounded-2xl p-6">
                <h3 className="font-semibold text-sm mb-4">
                  {lang === 'en' ? 'Treasury Allocation' : 'Allocation de trésorerie'}
                </h3>
                <div className="space-y-4">
                  {[
                    { name: lang === 'en' ? 'Rewards Treasury' : 'Trésorerie Récompenses', pct: 70, color: 'var(--rep-color)' },
                    { name: lang === 'en' ? 'Marketing Treasury' : 'Trésorerie Marketing', pct: 20, color: 'var(--web-color)' },
                    { name: lang === 'en' ? 'Council Treasury' : 'Trésorerie Conseil', pct: 10, color: 'var(--muted)' },
                  ].map((t, i) => (
                    <div key={i}>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-sm">{t.name}</span>
                        <span className="text-sm font-mono font-semibold">{t.pct}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-black/5 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${t.pct}%`, background: t.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 sm:py-28 bg-[var(--accent)]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mb-4">
            {lang === 'en' ? 'Ready to Transform Your Ideas?' : 'Prêt à transformer vos idées ?'}
          </h2>
          <p className="text-white/70 mb-8 max-w-2xl mx-auto">
            {lang === 'en'
              ? 'Join FW3 today and become part of a community that values contribution, transparency, and shared success.'
              : 'Rejoignez FW3 aujourd\'hui et faites partie d\'une communauté qui valorise la contribution, la transparence et le succès partagé.'
            }
          </p>
          <button
            onClick={() => setShowJoinModal(true)}
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-white text-[var(--accent)] font-semibold hover:bg-white/90 transition-colors"
          >
            {t('hero.cta', lang)}
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-[var(--border)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-[var(--accent)] rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xs">F3</span>
              </div>
              <span className="font-semibold">FW3</span>
            </div>
            <p className="text-sm text-[var(--muted)]">
              {lang === 'en' ? 'Transform ideas into reality with community power.' : 'Transformez vos idées en réalité avec la puissance de la communauté.'}
            </p>
            <div className="flex items-center gap-4 text-sm text-[var(--muted)]">
              <span>© 2025 FW3</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Join Modal */}
      {showJoinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setShowJoinModal(false)}>
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />
          <div
            className="relative w-full max-w-md glass rounded-2xl p-6 animate-fade-in-up shadow-xl"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold">{t('membership.request', lang)}</h2>
              <button onClick={() => setShowJoinModal(false)} className="p-1 rounded-lg hover:bg-black/5 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[var(--muted)] mb-1">{t('profile.username', lang)}</label>
                <input
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
                  value={joinForm.username}
                  onChange={e => setJoinForm({ ...joinForm, username: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--muted)] mb-1">{t('profile.email', lang)}</label>
                <input
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
                  type="email"
                  value={joinForm.email}
                  onChange={e => setJoinForm({ ...joinForm, email: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--muted)] mb-1">{t('profile.address', lang)}</label>
                <input
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm font-mono"
                  placeholder="0x..."
                  value={joinForm.address}
                  onChange={e => setJoinForm({ ...joinForm, address: e.target.value })}
                />
              </div>

              <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                <div className="flex items-start gap-3">
                  <button
                    role="checkbox"
                    aria-checked={joinForm.ucaAccepted}
                    onClick={() => setJoinForm({ ...joinForm, ucaAccepted: !joinForm.ucaAccepted })}
                    className={`mt-0.5 w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${
                      joinForm.ucaAccepted ? 'bg-[var(--accent)] border-[var(--accent)]' : 'border-[var(--muted)]'
                    }`}
                  >
                    {joinForm.ucaAccepted && <Check className="w-3 h-3 text-white" />}
                  </button>
                  <div>
                    <p className="text-sm font-medium">{t('membership.uca', lang)}</p>
                    <p className="text-xs text-[var(--muted)] mt-1">{t('membership.uca.text', lang)}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowJoinModal(false)}
                className="flex-1 px-4 py-2.5 rounded-xl border border-[var(--border)] text-sm font-medium hover:bg-black/3 transition-colors"
              >
                {t('common.cancel', lang)}
              </button>
              <button
                onClick={handleJoinRequest}
                disabled={!joinForm.ucaAccepted || !joinForm.username.trim() || !joinForm.email.trim()}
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
