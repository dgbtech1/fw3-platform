import { useState } from 'react';
import {
  LayoutDashboard, Users, Vote, Coins, Shield, User,
  Bell, Globe, Menu, X, ChevronRight, Check, ArrowLeft,
  ChevronDown, LogIn, Wallet, Settings
} from 'lucide-react';
import { useStore, type MemberType } from './store';
import { t } from './i18n';
import DashboardView from './components/Dashboard';
import ConsensusView from './components/Consensus';
import MembershipView from './components/Membership';
import TokenomicsView from './components/Tokenomics';
import CouncilView from './components/Council';
import HomePage from './components/HomePage';
import WalletModal from './components/Wallet';
import TokenAdmin from './components/TokenAdmin';

const navItems = [
  { key: 'dashboard', icon: LayoutDashboard, labelKey: 'nav.dashboard' },
  { key: 'consensus', icon: Vote, labelKey: 'nav.consensus' },
  { key: 'membership', icon: Users, labelKey: 'nav.membership' },
  { key: 'tokenomics', icon: Coins, labelKey: 'nav.tokenomics' },
  { key: 'council', icon: Shield, labelKey: 'nav.council' },
];

function getBadgeClass(type: MemberType) {
  switch (type) {
    case 'admin': return 'badge-admin';
    case 'council': return 'badge-council';
    case 'active': return 'badge-active';
    case 'member': return 'badge-member';
    default: return 'badge-visitor';
  }
}

export default function App() {
  const [showApp, setShowApp] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenu, setMobileMenu] = useState(false);
  const { lang, setLang, currentUser, showNotif, setShowNotif, showProfileModal, setShowProfileModal, showWalletModal, setShowWalletModal, wallet } = useStore();
  const [showTokenAdmin, setShowTokenAdmin] = useState(false);

  const notifications = [
    { id: 1, text: lang === 'en' ? 'Consensus meeting Phase 2 started' : 'Phase 2 du consensus commencée', time: '2h' },
    { id: 2, text: lang === 'en' ? 'New member request from grace' : 'Nouvelle demande de grace', time: '5h' },
    { id: 3, text: lang === 'en' ? 'Council proposal needs your signature' : 'Proposition du conseil nécessite votre signature', time: '1d' },
  ];

  if (!showApp) {
    return <HomePage onEnterApp={() => setShowApp(true)} />;
  }

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[var(--surface)]/80 backdrop-blur-xl border-b border-[var(--border)]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <button
                className="lg:hidden p-2 rounded-xl hover:bg-black/5 transition-colors"
                onClick={() => setMobileMenu(!mobileMenu)}
              >
                {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
              <button
                onClick={() => setShowApp(false)}
                className="flex items-center gap-2 text-sm text-[var(--muted)] hover:text-[var(--text)] transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline">{lang === 'en' ? 'Back to Home' : 'Retour'}</span>
              </button>
              <div className="flex items-center gap-2.5 ml-2">
                <div className="w-8 h-8 bg-[var(--accent)] rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">F3</span>
                </div>
                <span className="font-semibold text-lg tracking-tight hidden sm:block">FW3</span>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setLang(lang === 'en' ? 'fr' : 'en')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl hover:bg-black/5 transition-colors text-sm font-medium"
              >
                <Globe className="w-4 h-4" />
                <span>{t('lang.switch', lang)}</span>
              </button>

              {/* Wallet Button */}
              <button
                onClick={() => setShowWalletModal(true)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl transition-colors text-sm font-medium ${
                  wallet.isConnected
                    ? 'bg-green-100 text-[var(--success)]'
                    : 'bg-black/5 text-[var(--text)] hover:bg-black/10'
                }`}
              >
                <Wallet className="w-4 h-4" />
                <span className="hidden sm:inline">
                  {wallet.isConnected
                    ? `${wallet.address?.slice(0, 6)}...${wallet.address?.slice(-4)}`
                    : t('wallet.connect', lang)
                  }
                </span>
              </button>

              {/* Admin Button */}
              {currentUser.type === 'admin' && (
                <button
                  onClick={() => setShowTokenAdmin(true)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/5 text-[var(--text)] hover:bg-black/10 transition-colors text-sm font-medium"
                  title="Token Admin"
                >
                  <Settings className="w-4 h-4" />
                  <span className="hidden sm:inline">{lang === 'en' ? 'Admin' : 'Admin'}</span>
                </button>
              )}

              <button
                onClick={() => setShowNotif(!showNotif)}
                className="relative p-2 rounded-xl hover:bg-black/5 transition-colors"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[var(--error)] rounded-full" />
              </button>

              <button
                onClick={() => setShowProfileModal(!showProfileModal)}
                className="flex items-center gap-2 ml-2 pl-3 pr-2 py-1.5 rounded-xl hover:bg-black/5 transition-colors"
              >
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold"
                  style={{ background: currentUser.avatar }}
                >
                  {currentUser.username[0].toUpperCase()}
                </div>
                <span className="text-sm font-medium hidden sm:block">{currentUser.username}</span>
                <ChevronDown className="w-4 h-4 text-[var(--muted)] hidden sm:block" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Notification dropdown */}
      {showNotif && (
        <div className="fixed top-16 right-4 z-50 w-80 animate-fade-in">
          <div className="glass rounded-2xl p-4 shadow-lg">
            <div className="flex items-center justify-between mb-3">
              <span className="font-semibold text-sm">Notifications</span>
              <button onClick={() => setShowNotif(false)} className="text-xs text-[var(--muted)] hover:text-[var(--text)]">
                {t('common.close', lang)}
              </button>
            </div>
            <div className="space-y-2">
              {notifications.map(n => (
                <div key={n.id} className="flex items-start gap-3 p-2 rounded-xl hover:bg-black/3 transition-colors">
                  <div className="w-2 h-2 rounded-full bg-[var(--accent)] mt-1.5 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm leading-snug">{n.text}</p>
                    <p className="text-xs text-[var(--muted)] mt-0.5">{n.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-6">
          {/* Sidebar */}
          <aside className={`fixed lg:sticky top-[73px] left-0 z-40 h-[calc(100vh-73px)] w-64 bg-[var(--surface)] lg:bg-transparent p-4 lg:p-0 transition-transform lg:translate-x-0 ${mobileMenu ? 'translate-x-0' : '-translate-x-full'} lg:block`}>
            <nav className="space-y-1">
              {navItems.map(({ key, icon: Icon, labelKey }) => (
                <button
                  key={key}
                  onClick={() => { setActiveTab(key); setMobileMenu(false); }}
                  className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                    activeTab === key
                      ? 'bg-[var(--accent)] text-white shadow-md'
                      : 'text-[var(--muted)] hover:text-[var(--text)] hover:bg-black/5'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {t(labelKey, lang)}
                </button>
              ))}
            </nav>

            {/* User card in sidebar */}
            <div className="mt-6 p-4 rounded-2xl bg-[var(--bg)] border border-[var(--border)]">
              <div className="flex items-center gap-3 mb-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
                  style={{ background: currentUser.avatar }}
                >
                  {currentUser.username[0].toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-sm">{currentUser.username}</p>
                  <div className="flex items-center gap-1.5">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${getBadgeClass(currentUser.type)}`}>
                      {t(`membership.${currentUser.type === 'active' ? 'active' : currentUser.type}`, lang)}
                    </span>
                    {currentUser.verifiedAddress && (
                      <span className="flex items-center text-xs text-[var(--success)]">
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2 rounded-lg bg-[var(--surface)]">
                  <span className="token-rep font-mono font-semibold">{currentUser.rep}</span>
                  <span className="text-[var(--muted)] ml-1">REP</span>
                </div>
                <div className="p-2 rounded-lg bg-[var(--surface)]">
                  <span className="token-web font-mono font-semibold">{currentUser.web}</span>
                  <span className="text-[var(--muted)] ml-1">WEB</span>
                </div>
              </div>
            </div>
          </aside>

          {/* Mobile overlay */}
          {mobileMenu && (
            <div className="fixed inset-0 z-30 bg-black/20 lg:hidden" onClick={() => setMobileMenu(false)} />
          )}

          {/* Main content */}
          <main className="flex-1 min-w-0">
            {activeTab === 'dashboard' && <DashboardView />}
            {activeTab === 'consensus' && <ConsensusView />}
            {activeTab === 'membership' && <MembershipView />}
            {activeTab === 'tokenomics' && <TokenomicsView />}
            {activeTab === 'council' && <CouncilView />}
          </main>
        </div>
      </div>

      {/* Profile Modal */}
      {showProfileModal && <ProfileModal onClose={() => setShowProfileModal(false)} />}

      {/* Wallet Modal */}
      {showWalletModal && <WalletModal onClose={() => setShowWalletModal(false)} />}

      {/* Token Admin Modal */}
      {showTokenAdmin && <TokenAdmin onClose={() => setShowTokenAdmin(false)} />}
    </div>
  );
}

function ProfileModal({ onClose }: { onClose: () => void }) {
  const { currentUser, setCurrentUser, lang, members, verifyMemberAddress, wallet } = useStore();
  const [form, setForm] = useState({
    username: currentUser.username,
    email: currentUser.email,
    address: currentUser.address,
  });
  const [showUserSwitcher, setShowUserSwitcher] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [verifySuccess, setVerifySuccess] = useState(false);

  const handleSave = () => {
    setCurrentUser({ ...currentUser, ...form });
    onClose();
  };

  const handleSwitchUser = (memberId: string) => {
    const user = members.find(m => m.id === memberId);
    if (user) {
      setCurrentUser(user);
      setForm({ username: user.username, email: user.email, address: user.address });
      setShowUserSwitcher(false);
    }
  };

  const handleVerifyWallet = async () => {
    if (!wallet.isConnected || !wallet.address) {
      return;
    }

    setVerifying(true);
    try {
      const message = `Verify wallet ownership for FW3 membership.\n\nAddress: ${wallet.address}\nTimestamp: ${Date.now()}`;
      const { signature, address } = await import('./wallet').then(m => m.signMessage(message));
      
      if (address.toLowerCase() === wallet.address.toLowerCase()) {
        verifyMemberAddress(currentUser.id, address);
        setVerifySuccess(true);
        setTimeout(() => setVerifySuccess(false), 3000);
      }
    } catch (error) {
      console.error('Verification failed:', error);
    } finally {
      setVerifying(false);
    }
  };

  const isWalletVerified = currentUser.verifiedAddress && 
    currentUser.verifiedAddress.toLowerCase() === wallet.address?.toLowerCase();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-md glass rounded-2xl p-6 animate-fade-in-up shadow-xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold">{t('profile.title', lang)}</h2>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-black/5 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center text-white text-2xl font-bold"
            style={{ background: currentUser.avatar }}
          >
            {currentUser.username[0].toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-xs px-2 py-0.5 rounded-full ${getBadgeClass(currentUser.type)}`}>
                {t(`membership.${currentUser.type === 'active' ? 'active' : currentUser.type}`, lang)}
              </span>
              {currentUser.verifiedAddress && (
                <span className="flex items-center gap-1 text-xs text-[var(--success)] font-medium">
                  <Check className="w-3 h-3" />
                  {t('common.verified', lang)}
                </span>
              )}
            </div>
            <div className="flex gap-3 mt-2 text-xs">
              <span className="token-rep font-mono font-semibold">{currentUser.rep} REP</span>
              <span className="token-web font-mono font-semibold">{currentUser.web} WEB</span>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[var(--muted)] mb-1">{t('profile.username', lang)}</label>
            <input
              className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
              value={form.username}
              onChange={e => setForm({ ...form, username: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--muted)] mb-1">{t('profile.email', lang)}</label>
            <input
              className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--muted)] mb-1">{t('profile.address', lang)}</label>
            <input
              className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm font-mono"
              value={form.address}
              onChange={e => setForm({ ...form, address: e.target.value })}
            />
          </div>
        </div>

        {/* Wallet Verification Section */}
        <div className="mt-6 pt-4 border-t border-[var(--border)]">
          <p className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider mb-3">
            {t('profile.walletLinked', lang)}
          </p>
          
          {isWalletVerified ? (
            <div className="p-3 rounded-xl bg-green-50 border border-green-200 flex items-center gap-2">
              <Check className="w-4 h-4 text-[var(--success)] shrink-0" />
              <div className="flex-1">
                <p className="text-xs font-medium text-[var(--success)]">
                  {t('profile.walletVerified', lang)}
                </p>
                <p className="text-[10px] text-[var(--muted)] font-mono truncate">
                  {currentUser.verifiedAddress}
                </p>
              </div>
            </div>
          ) : wallet.isConnected ? (
            <div className="space-y-2">
              <p className="text-xs text-[var(--muted)]">
                {t('membership.verifyWalletDesc', lang)}
              </p>
              <button
                onClick={handleVerifyWallet}
                disabled={verifying}
                className="w-full px-4 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {verifying ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    {lang === 'en' ? 'Verifying...' : 'Vérification...'}
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    {t('wallet.signToVerify', lang)}
                  </>
                )}
              </button>
              {verifySuccess && (
                <p className="text-xs text-[var(--success)] text-center">
                  {t('membership.verifySuccess', lang)}
                </p>
              )}
            </div>
          ) : (
            <div className="text-center py-3">
              <p className="text-xs text-[var(--muted)] mb-2">
                {lang === 'en' ? 'Connect your wallet to verify' : 'Connectez votre portefeuille pour vérifier'}
              </p>
              <button
                onClick={() => {
                  onClose();
                  setTimeout(() => setShowWalletModal(true), 100);
                }}
                className="px-4 py-2 rounded-xl bg-black/5 text-sm font-medium hover:bg-black/10 transition-colors"
              >
                {t('wallet.connect', lang)}
              </button>
            </div>
          )}
        </div>

        {/* User Switcher */}
        <div className="mt-6 pt-4 border-t border-[var(--border)]">
          <button
            onClick={() => setShowUserSwitcher(!showUserSwitcher)}
            className="flex items-center justify-between w-full px-3 py-2.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm font-medium hover:bg-black/3 transition-colors"
          >
            <span className="flex items-center gap-2">
              <LogIn className="w-4 h-4 text-[var(--muted)]" />
              {lang === 'en' ? 'Switch User' : 'Changer d\'utilisateur'}
            </span>
            <ChevronDown className={`w-4 h-4 text-[var(--muted)] transition-transform ${showUserSwitcher ? 'rotate-180' : ''}`} />
          </button>

          {showUserSwitcher && (
            <div className="mt-2 max-h-64 overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--surface)] animate-fade-in">
              {members.map(member => (
                <button
                  key={member.id}
                  onClick={() => handleSwitchUser(member.id)}
                  className={`flex items-center gap-3 w-full px-3 py-2.5 text-left hover:bg-black/3 transition-colors ${
                    currentUser.id === member.id ? 'bg-black/5' : ''
                  }`}
                >
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                    style={{ background: member.avatar }}
                  >
                    {member.username[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{member.username}</p>
                    <p className="text-xs text-[var(--muted)] font-mono truncate">{member.address}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${getBadgeClass(member.type)}`}>
                      {t(`membership.${member.type === 'active' ? 'active' : member.type}`, lang)}
                    </span>
                    {member.verifiedAddress && (
                      <Check className="w-3 h-3 text-[var(--success)]" />
                    )}
                    {currentUser.id === member.id && (
                      <Check className="w-3 h-3 text-[var(--accent)]" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-xl border border-[var(--border)] text-sm font-medium hover:bg-black/3 transition-colors"
          >
            {t('common.cancel', lang)}
          </button>
          <button
            onClick={handleSave}
            className="flex-1 px-4 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-medium hover:opacity-90 transition-opacity"
          >
            {t('profile.save', lang)}
          </button>
        </div>
      </div>
    </div>
  );
}
