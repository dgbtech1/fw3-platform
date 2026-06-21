import { useState, useEffect } from 'react';
import {
  X, Wallet, Copy, Check, ArrowUpRight, ArrowDownRight,
  AlertCircle, RefreshCw, ExternalLink, Lock, Droplets,
  ChevronDown
} from 'lucide-react';
import { useStore } from '../store';
import { t } from '../i18n';
import {
  connectWallet, switchNetwork, sendToken, formatAddress,
  is0GNetwork, detectNetwork, getBlockExplorer,
  ZEROG_TESTNET, ZEROG_MAINNET, NETWORKS,
  type NetworkKey, type Transaction
} from '../wallet';
import { getTokenBalance, TOKEN_ADDRESSES } from '../contracts';

export default function WalletModal({ onClose }: { onClose: () => void }) {
  const { lang, wallet, setWallet, transactions, addTransaction } = useStore();
  const [activeTab, setActiveTab] = useState<'overview' | 'send' | 'receive'>('overview');
  const [sendForm, setSendForm] = useState({ recipient: '', amount: '', token: 'ETH' as 'WEB' | 'ETH' });
  const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showNetworkSwitcher, setShowNetworkSwitcher] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const currentNetwork = wallet.network || 'unknown';
  const isMainnet = currentNetwork === 'mainnet';
  const isOn0G = is0GNetwork(wallet.chainId);
  const blockExplorer = getBlockExplorer(wallet.chainId);

  // Fetch token balances when wallet connects
  useEffect(() => {
    if (wallet.isConnected && wallet.address && isOn0G) {
      refreshBalances();
    }
  }, [wallet.isConnected, wallet.address, wallet.chainId]);

  const refreshBalances = async () => {
    if (!wallet.address || !isOn0G) return;
    setRefreshing(true);
    try {
      const networkKey = detectNetwork(wallet.chainId);
      if (networkKey === 'unknown') { setRefreshing(false); return; }
      const [repBal, webBal] = await Promise.all([
        getTokenBalance(networkKey as 'testnet' | 'mainnet', 'REP', wallet.address),
        getTokenBalance(networkKey as 'testnet' | 'mainnet', 'WEB', wallet.address),
      ]);
      setWallet({ ...wallet, repBalance: repBal, webBalance: webBal });
    } catch {}
    setRefreshing(false);
  };

  const handleConnect = async () => {
    setWallet({ ...wallet, isConnecting: true, error: null });
    try {
      const state = await connectWallet();
      setWallet(state);
    } catch (err: any) {
      setWallet({ ...wallet, isConnecting: false, error: err.message });
    }
  };

  const handleSwitchNetwork = async (target: NetworkKey) => {
    const success = await switchNetwork(target);
    setShowNetworkSwitcher(false);
    if (success) handleConnect();
  };

  const handleDisconnect = () => {
    setWallet({
      address: null, chainId: null, isConnected: false, isConnecting: false,
      error: null, repBalance: '0', webBalance: '0', ethBalance: '0', network: 'unknown',
    });
  };

  const handleCopyAddress = () => {
    if (wallet.address) {
      navigator.clipboard.writeText(wallet.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSend = async () => {
    if (!sendForm.recipient || !sendForm.amount) return;
    setSending(true);
    setError(null);
    try {
      const hash = await sendToken(sendForm.recipient, sendForm.amount, sendForm.token);
      const tx: Transaction = {
        hash, type: 'send', token: sendForm.token, amount: sendForm.amount,
        to: sendForm.recipient, from: wallet.address || '',
        timestamp: Date.now(), status: 'pending',
      };
      addTransaction(tx);
      setSendForm({ recipient: '', amount: '', token: 'ETH' });
      setActiveTab('overview');
    } catch (err: any) {
      setError(err.message || 'Transaction failed');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />
      <div className="relative w-full max-w-md glass rounded-2xl p-6 animate-fade-in-up shadow-xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Wallet className="w-5 h-5" />
            {t('wallet.title', lang)}
          </h2>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-black/5 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {!wallet.isConnected ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 rounded-full bg-black/5 flex items-center justify-center mx-auto mb-4">
              <Wallet className="w-8 h-8 text-[var(--muted)]" />
            </div>
            <p className="text-[var(--muted)] mb-4">{t('wallet.notConnected', lang)}</p>
            {wallet.error && <p className="text-sm text-[var(--error)] mb-4">{wallet.error}</p>}
            <button onClick={handleConnect} disabled={wallet.isConnecting} className="px-6 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50">
              {wallet.isConnecting ? t('wallet.connecting', lang) : t('wallet.connect', lang)}
            </button>
          </div>
        ) : (
          <>
            {/* Mainnet warning */}
            {isMainnet && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200">
                <div className="flex items-center gap-2 mb-1">
                  <AlertCircle className="w-4 h-4 text-[var(--error)] shrink-0" />
                  <p className="text-xs font-semibold text-[var(--error)]">{lang === 'en' ? 'Mainnet — Real Funds' : 'Mainnet — Fonds réels'}</p>
                </div>
                <p className="text-xs text-[var(--muted)] ml-6">{lang === 'en' ? 'All transactions use real A0GI tokens.' : 'Toutes les transactions utilisent de vrais jetons A0GI.'}</p>
              </div>
            )}

            {/* Wrong network */}
            {!isOn0G && (
              <div className="mb-4 p-3 rounded-xl bg-yellow-50 border border-yellow-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-[var(--warning)] shrink-0" />
                <div className="flex-1"><p className="text-xs font-medium text-[var(--warning)]">{t('wallet.wrongNetwork', lang)}</p></div>
                <button onClick={() => handleSwitchNetwork('testnet')} className="px-3 py-1 rounded-lg bg-[var(--warning)] text-white text-xs font-medium">{t('wallet.switchNetwork', lang)}</button>
              </div>
            )}

            {/* Network + Address row */}
            <div className="flex items-center gap-2 mb-4">
              <div className="relative">
                <button onClick={() => setShowNetworkSwitcher(!showNetworkSwitcher)} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${isMainnet ? 'bg-red-100 text-[var(--error)]' : isOn0G ? 'bg-green-100 text-[var(--success)]' : 'bg-yellow-100 text-[var(--warning)]'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${isMainnet ? 'bg-[var(--error)]' : isOn0G ? 'bg-[var(--success)]' : 'bg-[var(--warning)]'}`} />
                  {isOn0G ? (isMainnet ? 'Mainnet' : 'Testnet') : (lang === 'en' ? 'Other' : 'Autre')}
                  <ChevronDown className={`w-3 h-3 transition-transform ${showNetworkSwitcher ? 'rotate-180' : ''}`} />
                </button>
                {showNetworkSwitcher && (
                  <div className="absolute top-full left-0 mt-1 w-48 rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-lg z-10 animate-fade-in">
                    {Object.entries(NETWORKS).map(([key, config]) => (
                      <button key={key} onClick={() => handleSwitchNetwork(key as NetworkKey)} className={`flex items-center gap-2 w-full px-3 py-2.5 text-left text-sm hover:bg-black/3 transition-colors first:rounded-t-xl last:rounded-b-xl ${currentNetwork === key ? 'bg-black/5' : ''}`}>
                        <span className={`w-2 h-2 rounded-full ${key === 'mainnet' ? 'bg-[var(--error)]' : 'bg-[var(--success)]'}`} />
                        <span className="font-medium">{config.chainName}</span>
                        {currentNetwork === key && <Check className="w-3.5 h-3.5 text-[var(--success)] ml-auto" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex-1 flex items-center justify-between p-2.5 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                <p className="font-mono text-sm font-medium">{formatAddress(wallet.address)}</p>
                <div className="flex items-center gap-1">
                  <button onClick={refreshBalances} className="p-1 rounded hover:bg-black/5 transition-colors" title="Refresh">
                    <RefreshCw className={`w-3.5 h-3.5 text-[var(--muted)] ${refreshing ? 'animate-spin' : ''}`} />
                  </button>
                  <button onClick={handleCopyAddress} className="p-1 rounded hover:bg-black/5 transition-colors">
                    {copied ? <Check className="w-3.5 h-3.5 text-[var(--success)]" /> : <Copy className="w-3.5 h-3.5 text-[var(--muted)]" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Faucet link */}
            {currentNetwork === 'testnet' && (
              <a href={ZEROG_TESTNET.faucetUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[var(--web-color)]/10 text-[var(--web-color)] text-xs font-medium mb-4 hover:bg-[var(--web-color)]/15 transition-colors">
                <Droplets className="w-3.5 h-3.5" />
                {lang === 'en' ? 'Get testnet A0GI from faucet' : 'Obtenir des A0GI testnet'}
                <ExternalLink className="w-3 h-3 ml-auto" />
              </a>
            )}

            {/* Tabs */}
            <div className="flex gap-1 mb-4">
              {(['overview', 'send', 'receive'] as const).map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)} className={`flex-1 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${activeTab === tab ? 'bg-[var(--accent)] text-white' : 'bg-black/5 text-[var(--muted)] hover:bg-black/10'}`}>
                  {tab === 'overview' ? (lang === 'en' ? 'Overview' : 'Aperçu') : t(`wallet.${tab}`, lang)}
                </button>
              ))}
            </div>

            {/* Overview */}
            {activeTab === 'overview' && (
              <div className="space-y-3">
                <div className="space-y-2">
                  {/* A0GI */}
                  <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-black/10 flex items-center justify-center"><span className="text-xs font-bold">0G</span></div>
                      <div><p className="text-sm font-semibold">A0GI</p><p className="text-xs text-[var(--muted)]">{lang === 'en' ? 'Native token' : 'Jeton natif'}</p></div>
                    </div>
                    <p className="font-mono text-sm font-bold">{parseFloat(wallet.ethBalance).toFixed(4)}</p>
                  </div>
                  {/* REP */}
                  <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[var(--rep-color)]/15 flex items-center justify-center"><span className="text-xs font-bold token-rep">R</span></div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <p className="text-sm font-semibold">REP</p>
                          <span className="flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded-full bg-black/5 text-[var(--muted)]"><Lock className="w-2.5 h-2.5" />{lang === 'en' ? 'Non-transferable' : 'Non transférable'}</span>
                        </div>
                        <p className="text-xs text-[var(--muted)]">{lang === 'en' ? 'Reputation token' : 'Jeton de réputation'}</p>
                      </div>
                    </div>
                    <p className="font-mono text-sm font-bold token-rep">{parseFloat(wallet.repBalance).toFixed(2)}</p>
                  </div>
                  {/* WEB */}
                  <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[var(--web-color)]/15 flex items-center justify-center"><span className="text-xs font-bold token-web">W</span></div>
                      <div><p className="text-sm font-semibold">WEB</p><p className="text-xs text-[var(--muted)]">{lang === 'en' ? 'Reward token' : 'Jeton de récompense'}</p></div>
                    </div>
                    <p className="font-mono text-sm font-bold token-web">{parseFloat(wallet.webBalance).toFixed(2)}</p>
                  </div>
                </div>

                {/* Transactions */}
                <div className="mt-4">
                  <p className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider mb-2">{t('wallet.transactions', lang)}</p>
                  {transactions.length === 0 ? (
                    <p className="text-sm text-[var(--muted)] text-center py-4">{t('wallet.noTransactions', lang)}</p>
                  ) : (
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {transactions.slice(0, 5).map(tx => (
                        <div key={tx.hash} className="flex items-center gap-3 p-2 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${tx.type === 'send' ? 'bg-red-100' : 'bg-green-100'}`}>
                            {tx.type === 'send' ? <ArrowUpRight className="w-4 h-4 text-[var(--error)]" /> : <ArrowDownRight className="w-4 h-4 text-[var(--success)]" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium">{tx.type === 'send' ? (lang === 'en' ? 'Sent' : 'Envoyé') : (lang === 'en' ? 'Received' : 'Reçu')} {tx.amount} {tx.token}</p>
                            <p className="text-xs text-[var(--muted)] font-mono truncate">{tx.hash.slice(0, 10)}...{tx.hash.slice(-8)}</p>
                          </div>
                          <a href={`${blockExplorer}/tx/${tx.hash}`} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded-lg hover:bg-black/5 transition-colors">
                            <ExternalLink className="w-3.5 h-3.5 text-[var(--muted)]" />
                          </a>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <button onClick={handleDisconnect} className="w-full mt-4 px-4 py-2.5 rounded-xl border border-[var(--border)] text-sm font-medium hover:bg-black/3 transition-colors">
                  {t('wallet.disconnect', lang)}
                </button>
              </div>
            )}

            {/* Send */}
            {activeTab === 'send' && (
              <div className="space-y-4">
                {isMainnet && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-[var(--error)] shrink-0" />
                    <p className="text-xs text-[var(--error)] font-medium">{lang === 'en' ? 'Sending real tokens on mainnet.' : 'Envoi de vrais jetons sur le réseau principal.'}</p>
                  </div>
                )}
                <div className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] flex items-center gap-2">
                  <Lock className="w-4 h-4 text-[var(--muted)] shrink-0" />
                  <p className="text-xs text-[var(--muted)]">{lang === 'en' ? 'REP is non-transferable. Earned only through consensus.' : 'REP est non transférable. Gagné uniquement par le consensus.'}</p>
                </div>
                {error && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-[var(--error)] shrink-0" />
                    <p className="text-xs text-[var(--error)]">{error}</p>
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-[var(--muted)] mb-1">{t('wallet.selectToken', lang)}</label>
                  <select value={sendForm.token} onChange={e => setSendForm({ ...sendForm, token: e.target.value as 'WEB' | 'ETH' })} className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm">
                    <option value="ETH">A0GI (Native)</option>
                    <option value="WEB">WEB</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--muted)] mb-1">{t('wallet.recipient', lang)}</label>
                  <input type="text" placeholder="0x..." value={sendForm.recipient} onChange={e => setSendForm({ ...sendForm, recipient: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm font-mono" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--muted)] mb-1">{t('wallet.amount', lang)}</label>
                  <input type="number" placeholder="0.0" value={sendForm.amount} onChange={e => setSendForm({ ...sendForm, amount: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm font-mono" />
                </div>
                <button onClick={handleSend} disabled={!sendForm.recipient || !sendForm.amount || sending} className="w-full px-4 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                  {sending ? <><RefreshCw className="w-4 h-4 animate-spin" />{lang === 'en' ? 'Sending...' : 'Envoi...'}</> : t('wallet.sendBtn', lang)}
                </button>
              </div>
            )}

            {/* Receive */}
            {activeTab === 'receive' && (
              <div className="text-center py-4">
                <p className="text-sm text-[var(--muted)] mb-4">{t('wallet.copyAddress', lang)}</p>
                <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] mb-4">
                  <p className="font-mono text-sm break-all">{wallet.address}</p>
                </div>
                <button onClick={handleCopyAddress} className="px-6 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-medium hover:opacity-90 transition-opacity flex items-center gap-2 mx-auto">
                  {copied ? <><Check className="w-4 h-4" />{t('wallet.copied', lang)}</> : <><Copy className="w-4 h-4" />{t('wallet.copyAddress', lang)}</>}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
