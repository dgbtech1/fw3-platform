import { useState } from 'react';
import {
  X, AlertTriangle, Check, Loader2, Copy,
  Shield, Coins, Lock, Eye, EyeOff, Plus, ArrowUpRight
} from 'lucide-react';
import { useStore } from '../store';
import { t } from '../i18n';
import {
  deployToken, mintToken, NETWORKS, TOKEN_ADDRESSES,
  type NetworkKey, type DeploymentResult, type MintResult
} from '../contracts';
import { ZEROG_TESTNET, ZEROG_MAINNET, formatAddress } from '../wallet';

export default function TokenAdmin({ onClose }: { onClose: () => void }) {
  const { lang, currentUser, tokenomics, members } = useStore();
  const [activeSection, setActiveSection] = useState<'deploy' | 'mint'>('mint');
  const [privateKey, setPrivateKey] = useState('');
  const [showPrivateKey, setShowPrivateKey] = useState(false);
  const [selectedNetwork, setSelectedNetwork] = useState<NetworkKey>('testnet');
  const [deploying, setDeploying] = useState<'REP' | 'WEB' | null>(null);
  const [results, setResults] = useState<{ REP?: DeploymentResult; WEB?: DeploymentResult }>({});
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  // Mint state
  const [mintToken_type, setMintTokenType] = useState<'REP' | 'WEB'>('WEB');
  const [mintRecipient, setMintRecipient] = useState('');
  const [mintAmount, setMintAmount] = useState('');
  const [minting, setMinting] = useState(false);
  const [mintResult, setMintResult] = useState<MintResult | null>(null);
  const [mintHistory, setMintHistory] = useState<Array<{ to: string; amount: string; token: 'REP' | 'WEB'; hash: string }>>([]);

  const isAdmin = currentUser.type === 'admin';

  const handleDeploy = async (tokenType: 'REP' | 'WEB') => {
    if (!privateKey.trim()) {
      setError(lang === 'en' ? 'Please enter your private key' : 'Veuillez entrer votre clé privée');
      return;
    }
    const cleanKey = privateKey.startsWith('0x') ? privateKey.slice(2) : privateKey;
    if (!/^[0-9a-fA-F]{64}$/.test(cleanKey)) {
      setError(lang === 'en' ? 'Invalid private key format' : 'Format de clé privée invalide');
      return;
    }
    setDeploying(tokenType);
    setError(null);
    const normalizedKey = privateKey.startsWith('0x') ? privateKey : `0x${privateKey}`;
    const result = await deployToken(normalizedKey, selectedNetwork, tokenType, tokenType === 'REP' ? 'Reputation Token' : 'WEB Token', tokenType, tokenType === 'WEB' ? tokenomics.maxSupply.toString() : undefined);
    setResults(prev => ({ ...prev, [tokenType]: result }));
    setDeploying(null);
  };

  const handleMint = async () => {
    if (!privateKey.trim() || !mintRecipient || !mintAmount) return;
    const cleanKey = privateKey.startsWith('0x') ? privateKey.slice(2) : privateKey;
    if (!/^[0-9a-fA-F]{64}$/.test(cleanKey)) {
      setError(lang === 'en' ? 'Invalid private key format' : 'Format de clé privée invalide');
      return;
    }
    setMinting(true);
    setError(null);
    setMintResult(null);
    const normalizedKey = privateKey.startsWith('0x') ? privateKey : `0x${privateKey}`;
    const result = await mintToken(normalizedKey, selectedNetwork, mintToken_type, mintRecipient, mintAmount);
    setMintResult(result);
    if (result.success && result.hash) {
      setMintHistory(prev => [{ to: mintRecipient, amount: mintAmount, token: mintToken_type, hash: result.hash! }, ...prev]);
      setMintAmount('');
    }
    setMinting(false);
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(text);
    setTimeout(() => setCopied(null), 2000);
  };

  const blockExplorer = selectedNetwork === 'mainnet' ? ZEROG_MAINNET.blockExplorer : ZEROG_TESTNET.blockExplorer;

  // Verified members for quick select
  const verifiedMembers = members.filter(m => m.verifiedAddress);

  if (!isAdmin) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
        <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />
        <div className="relative w-full max-w-md glass rounded-2xl p-6 animate-fade-in-up shadow-xl" onClick={e => e.stopPropagation()}>
          <div className="text-center py-8">
            <Shield className="w-12 h-12 mx-auto text-[var(--error)] mb-4" />
            <h2 className="text-lg font-semibold mb-2">{lang === 'en' ? 'Admin Access Required' : 'Accès admin requis'}</h2>
            <p className="text-sm text-[var(--muted)]">{lang === 'en' ? 'Only admin users can access this panel.' : 'Seuls les administrateurs peuvent accéder.'}</p>
          </div>
          <button onClick={onClose} className="w-full px-4 py-2.5 rounded-xl border border-[var(--border)] text-sm font-medium hover:bg-black/3 transition-colors">{t('common.close', lang)}</button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />
      <div className="relative w-full max-w-lg glass rounded-2xl p-6 animate-fade-in-up shadow-xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Coins className="w-5 h-5" />
            {lang === 'en' ? 'Token Admin' : 'Admin Jetons'}
          </h2>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-black/5 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Section tabs */}
        <div className="flex gap-1 mb-4">
          {(['mint', 'deploy'] as const).map(section => (
            <button
              key={section}
              onClick={() => setActiveSection(section)}
              className={`flex-1 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                activeSection === section
                  ? 'bg-[var(--accent)] text-white'
                  : 'bg-black/5 text-[var(--muted)] hover:bg-black/10'
              }`}
            >
              {section === 'mint'
                ? (lang === 'en' ? 'Mint & Distribute' : 'Frapper & Distribuer')
                : (lang === 'en' ? 'Deploy Contracts' : 'Déployer')
              }
            </button>
          ))}
        </div>

        {/* Warning */}
        <div className="p-3 rounded-xl bg-yellow-50 border border-yellow-200 mb-4">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-[var(--warning)] shrink-0 mt-0.5" />
            <p className="text-xs text-[var(--muted)]">
              {lang === 'en'
                ? 'Private key is used locally only. Never share it.'
                : 'La clé privée est utilisée localement uniquement. Ne la partagez jamais.'}
            </p>
          </div>
        </div>

        {/* Network selector */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-[var(--muted)] mb-1">
            {lang === 'en' ? 'Network' : 'Réseau'}
          </label>
          <div className="flex gap-2">
            {(['testnet', 'mainnet'] as const).map(net => (
              <button
                key={net}
                onClick={() => setSelectedNetwork(net)}
                className={`flex-1 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                  selectedNetwork === net
                    ? net === 'mainnet' ? 'bg-red-100 text-[var(--error)] border-2 border-[var(--error)]' : 'bg-green-100 text-[var(--success)] border-2 border-[var(--success)]'
                    : 'bg-black/5 text-[var(--muted)] border-2 border-transparent hover:bg-black/10'
                }`}
              >
                {net === 'mainnet' ? 'Mainnet' : 'Testnet'}
              </button>
            ))}
          </div>
        </div>

        {/* Private key */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-[var(--muted)] mb-1">
            {lang === 'en' ? 'Admin Private Key' : 'Clé privée admin'}
          </label>
          <div className="relative">
            <input
              type={showPrivateKey ? 'text' : 'password'}
              value={privateKey}
              onChange={e => setPrivateKey(e.target.value)}
              placeholder="0x..."
              className="w-full px-3 py-2 pr-10 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm font-mono"
            />
            <button type="button" onClick={() => setShowPrivateKey(!showPrivateKey)} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-black/5 transition-colors">
              {showPrivateKey ? <EyeOff className="w-4 h-4 text-[var(--muted)]" /> : <Eye className="w-4 h-4 text-[var(--muted)]" />}
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 mb-4 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[var(--error)] shrink-0" />
            <p className="text-xs text-[var(--error)]">{error}</p>
          </div>
        )}

        {/* MINT SECTION */}
        {activeSection === 'mint' && (
          <div className="space-y-4">
            {/* Token type */}
            <div>
              <label className="block text-sm font-medium text-[var(--muted)] mb-1">
                {lang === 'en' ? 'Token' : 'Jeton'}
              </label>
              <div className="flex gap-2">
                <button
                  onClick={() => setMintTokenType('WEB')}
                  className={`flex-1 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
                    mintToken_type === 'WEB' ? 'bg-[var(--web-color)] text-white' : 'bg-black/5 text-[var(--muted)] hover:bg-black/10'
                  }`}
                >
                  <Coins className="w-4 h-4" />
                  WEB
                </button>
                <button
                  onClick={() => setMintTokenType('REP')}
                  className={`flex-1 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
                    mintToken_type === 'REP' ? 'bg-[var(--rep-color)] text-white' : 'bg-black/5 text-[var(--muted)] hover:bg-black/10'
                  }`}
                >
                  <Lock className="w-4 h-4" />
                  REP
                </button>
              </div>
            </div>

            {/* Recipient */}
            <div>
              <label className="block text-sm font-medium text-[var(--muted)] mb-1">
                {lang === 'en' ? 'Recipient Address' : 'Adresse du destinataire'}
              </label>
              <input
                type="text"
                value={mintRecipient}
                onChange={e => setMintRecipient(e.target.value)}
                placeholder="0x..."
                className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm font-mono"
              />
              {/* Quick select verified members */}
              {verifiedMembers.length > 0 && (
                <div className="mt-2">
                  <p className="text-[10px] text-[var(--muted)] mb-1">
                    {lang === 'en' ? 'Verified members:' : 'Membres vérifiés :'}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {verifiedMembers.map(m => (
                      <button
                        key={m.id}
                        onClick={() => setMintRecipient(m.verifiedAddress!)}
                        className={`px-2 py-1 rounded-lg text-[10px] font-medium transition-colors ${
                          mintRecipient === m.verifiedAddress ? 'bg-[var(--accent)] text-white' : 'bg-black/5 text-[var(--muted)] hover:bg-black/10'
                        }`}
                      >
                        {m.username}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Amount */}
            <div>
              <label className="block text-sm font-medium text-[var(--muted)] mb-1">
                {lang === 'en' ? 'Amount' : 'Montant'}
              </label>
              <input
                type="number"
                value={mintAmount}
                onChange={e => setMintAmount(e.target.value)}
                placeholder="0.0"
                className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm font-mono"
              />
              {/* Quick amounts */}
              <div className="flex gap-1.5 mt-2">
                {['10', '50', '100', '500', '1000'].map(amt => (
                  <button
                    key={amt}
                    onClick={() => setMintAmount(amt)}
                    className="px-2.5 py-1 rounded-lg text-xs font-medium bg-black/5 text-[var(--muted)] hover:bg-black/10 transition-colors"
                  >
                    {amt}
                  </button>
                ))}
              </div>
            </div>

            {/* Mint button */}
            <button
              onClick={handleMint}
              disabled={minting || !privateKey.trim() || !mintRecipient || !mintAmount}
              className="w-full px-4 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {minting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {lang === 'en' ? 'Minting...' : 'Frappe...'}
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  {lang === 'en' ? `Mint ${mintToken_type}` : `Frapper ${mintToken_type}`}
                </>
              )}
            </button>

            {/* Mint result */}
            {mintResult && (
              <div className={`p-3 rounded-xl border ${mintResult.success ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                {mintResult.success ? (
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[var(--success)] shrink-0" />
                    <div className="flex-1">
                      <p className="text-xs font-medium text-[var(--success)]">
                        {lang === 'en' ? 'Tokens minted successfully!' : 'Jetons frappés avec succès !'}
                      </p>
                      <p className="text-[10px] font-mono text-[var(--muted)] truncate">{mintResult.hash}</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-[var(--error)] shrink-0" />
                    <p className="text-xs text-[var(--error)]">{mintResult.error}</p>
                  </div>
                )}
              </div>
            )}

            {/* Mint history */}
            {mintHistory.length > 0 && (
              <div className="pt-3 border-t border-[var(--border)]">
                <p className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider mb-2">
                  {lang === 'en' ? 'Recent Mints' : 'Frappes récentes'}
                </p>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {mintHistory.map((entry, i) => (
                    <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-[var(--bg)] border border-[var(--border)]">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-[10px] font-bold ${entry.token === 'REP' ? 'bg-[var(--rep-color)]' : 'bg-[var(--web-color)]'}`}>
                        {entry.token[0]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium">+{entry.amount} {entry.token}</p>
                        <p className="text-[10px] font-mono text-[var(--muted)] truncate">{formatAddress(entry.to)}</p>
                      </div>
                      <a href={`${blockExplorer}/tx/${entry.hash}`} target="_blank" rel="noopener noreferrer" className="p-1 rounded hover:bg-black/5 transition-colors">
                        <ArrowUpRight className="w-3 h-3 text-[var(--muted)]" />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* DEPLOY SECTION */}
        {activeSection === 'deploy' && (
          <div className="space-y-3">
            {/* REP */}
            <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[var(--rep-color)]/15 flex items-center justify-center">
                    <span className="text-xs font-bold token-rep">R</span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold">REP Token</p>
                    <p className="text-xs text-[var(--muted)] flex items-center gap-1">
                      <Lock className="w-3 h-3" />
                      {lang === 'en' ? 'Soulbound' : 'Soulbound'}
                    </p>
                  </div>
                </div>
                {results.REP?.success && (
                  <span className="flex items-center gap-1 text-xs text-[var(--success)] font-medium">
                    <Check className="w-3 h-3" />{lang === 'en' ? 'Deployed' : 'Déployé'}
                  </span>
                )}
              </div>
              {results.REP?.success && results.REP.address ? (
                <div className="flex items-center gap-2">
                  <code className="flex-1 px-2 py-1.5 rounded-lg bg-black/5 text-xs font-mono truncate">{results.REP.address}</code>
                  <button onClick={() => handleCopy(results.REP.address!)} className="p-1.5 rounded-lg hover:bg-black/5 transition-colors">
                    {copied === results.REP.address ? <Check className="w-3.5 h-3.5 text-[var(--success)]" /> : <Copy className="w-3.5 h-3.5 text-[var(--muted)]" />}
                  </button>
                </div>
              ) : (
                <button onClick={() => handleDeploy('REP')} disabled={deploying !== null || !privateKey.trim()} className="w-full px-4 py-2 rounded-xl bg-[var(--rep-color)] text-white text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                  {deploying === 'REP' ? <><Loader2 className="w-4 h-4 animate-spin" />{lang === 'en' ? 'Deploying...' : 'Déploiement...'}</> : (lang === 'en' ? 'Deploy REP' : 'Déployer REP')}
                </button>
              )}
              {results.REP?.error && <p className="text-xs text-[var(--error)] mt-2">{results.REP.error}</p>}
            </div>

            {/* WEB */}
            <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[var(--web-color)]/15 flex items-center justify-center">
                    <span className="text-xs font-bold token-web">W</span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold">WEB Token</p>
                    <p className="text-xs text-[var(--muted)]">ERC-20</p>
                  </div>
                </div>
                {results.WEB?.success && (
                  <span className="flex items-center gap-1 text-xs text-[var(--success)] font-medium">
                    <Check className="w-3 h-3" />{lang === 'en' ? 'Deployed' : 'Déployé'}
                  </span>
                )}
              </div>
              <p className="text-xs text-[var(--muted)] mb-3">
                {lang === 'en' ? `Max supply: ${tokenomics.maxSupply.toLocaleString()}` : `Offre max : ${tokenomics.maxSupply.toLocaleString()}`}
              </p>
              {results.WEB?.success && results.WEB.address ? (
                <div className="flex items-center gap-2">
                  <code className="flex-1 px-2 py-1.5 rounded-lg bg-black/5 text-xs font-mono truncate">{results.WEB.address}</code>
                  <button onClick={() => handleCopy(results.WEB.address!)} className="p-1.5 rounded-lg hover:bg-black/5 transition-colors">
                    {copied === results.WEB.address ? <Check className="w-3.5 h-3.5 text-[var(--success)]" /> : <Copy className="w-3.5 h-3.5 text-[var(--muted)]" />}
                  </button>
                </div>
              ) : (
                <button onClick={() => handleDeploy('WEB')} disabled={deploying !== null || !privateKey.trim()} className="w-full px-4 py-2 rounded-xl bg-[var(--web-color)] text-white text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                  {deploying === 'WEB' ? <><Loader2 className="w-4 h-4 animate-spin" />{lang === 'en' ? 'Deploying...' : 'Déploiement...'}</> : (lang === 'en' ? 'Deploy WEB' : 'Déployer WEB')}
                </button>
              )}
              {results.WEB?.error && <p className="text-xs text-[var(--error)] mt-2">{results.WEB.error}</p>}
            </div>

            {/* Current addresses */}
            <div className="pt-3 border-t border-[var(--border)]">
              <p className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider mb-2">
                {lang === 'en' ? 'Current Addresses' : 'Adresses actuelles'}
              </p>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between p-2 rounded-lg bg-[var(--bg)]">
                  <span className="font-medium">REP</span>
                  <code className="font-mono text-[var(--muted)] text-[10px]">{TOKEN_ADDRESSES[selectedNetwork].REP}</code>
                </div>
                <div className="flex items-center justify-between p-2 rounded-lg bg-[var(--bg)]">
                  <span className="font-medium">WEB</span>
                  <code className="font-mono text-[var(--muted)] text-[10px]">{TOKEN_ADDRESSES[selectedNetwork].WEB}</code>
                </div>
              </div>
            </div>
          </div>
        )}

        <button onClick={onClose} className="w-full mt-4 px-4 py-2.5 rounded-xl border border-[var(--border)] text-sm font-medium hover:bg-black/3 transition-colors">
          {t('common.close', lang)}
        </button>
      </div>
    </div>
  );
}
