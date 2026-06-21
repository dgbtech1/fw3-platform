import { useState } from 'react';
import {
  ChevronRight, Check, AlertCircle, Users, FileText,
  Trophy, Clock, Plus, X, ArrowUpDown, Play
} from 'lucide-react';
import { useStore, FIBONACCI } from '../store';
import { t } from '../i18n';

function ordinalSuffix(n: number, lang: string): string {
  if (lang === 'fr') {
    return n === 1 ? `${n}er` : `${n}e`;
  }
  if (n === 1) return '1st';
  if (n === 2) return '2nd';
  if (n === 3) return '3rd';
  return `${n}th`;
}

export default function Consensus() {
  const {
    lang, currentUser, meeting, signupForMeeting,
    advancePhase, submitContribution, submitRanking,
    finalizeConsensus, startNewMeeting, members
  } = useStore();

  const [contribTexts, setContribTexts] = useState<Record<string, string>>({});
  const [rankings, setRankings] = useState<Record<string, Record<string, number>>>({});
  const [showResults, setShowResults] = useState<Record<string, boolean>>({});

  const getMemberName = (id: string) => members.find(m => m.id === id)?.username || id;
  const getMemberAvatar = (id: string) => members.find(m => m.id === id)?.avatar || '#000';

  // Check if all groups are finalized (meeting is complete)
  const allGroupsFinalized = meeting
    ? meeting.phase === 4 && meeting.groups.length > 0 && meeting.groups.every(g => g.finalized)
    : false;

  // No meeting at all
  if (!meeting) {
    return (
      <div className="space-y-6">
        <div className="animate-fade-in-up">
          <h1 className="text-2xl font-bold tracking-tight">{t('consensus.title', lang)}</h1>
        </div>
        <div className="glass rounded-2xl p-8 text-center animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <Clock className="w-12 h-12 mx-auto text-[var(--muted)] mb-4" />
          <p className="text-[var(--muted)] mb-6">{lang === 'en' ? 'No active consensus meeting' : 'Aucune réunion de consensus active'}</p>
          <button
            onClick={startNewMeeting}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-medium hover:opacity-90 transition-opacity"
          >
            <Play className="w-4 h-4" />
            {lang === 'en' ? 'Start New Meeting' : 'Démarrer une nouvelle réunion'}
          </button>
        </div>
      </div>
    );
  }

  const isParticipant = meeting.participants.includes(currentUser.id);
  const phaseLabels = [
    t('consensus.phase1', lang),
    t('consensus.phase2', lang),
    t('consensus.phase3', lang),
    t('consensus.phase4', lang),
  ];
  const phaseDescriptions = [
    t('consensus.signupDesc', lang),
    t('consensus.contribDesc', lang),
    t('consensus.rankDesc', lang),
    t('consensus.finalDesc', lang),
  ];

  const handleSignup = () => {
    signupForMeeting(currentUser.id);
  };

  const handleNextPhase = () => {
    advancePhase();
  };

  const handleContribution = (groupId: string) => {
    const text = contribTexts[groupId] || '';
    if (text.trim()) {
      submitContribution(groupId, currentUser.id, text);
      setContribTexts({ ...contribTexts, [groupId]: '' });
    }
  };

  const handleRankChange = (groupId: string, targetId: string, rank: number) => {
    const groupRankings = rankings[groupId] || {};
    setRankings({ ...rankings, [groupId]: { ...groupRankings, [targetId]: rank } });
  };

  const handleSubmitRanking = (groupId: string) => {
    const groupRankings = rankings[groupId] || {};
    if (Object.keys(groupRankings).length > 0) {
      submitRanking(groupId, currentUser.id, groupRankings);
    }
  };

  const handleFinalize = (groupId: string) => {
    finalizeConsensus(groupId);
    setShowResults({ ...showResults, [groupId]: true });
  };

  const handleStartNew = () => {
    setContribTexts({});
    setRankings({});
    setShowResults({});
    startNewMeeting();
  };

  const computeDistribution = (groupId: string) => {
    const group = meeting.groups.find(g => g.id === groupId);
    if (!group || !group.consensusReached) return [];
    const rankingLists = Object.values(group.rankings);
    const avgRanks: Record<string, number> = {};
    group.members.forEach(mid => {
      const ranks = rankingLists.map(r => r[mid]).filter(r => r !== undefined);
      avgRanks[mid] = ranks.length > 0 ? ranks.reduce((a, b) => a + b, 0) / ranks.length : 999;
    });
    const sorted = [...group.members].sort((a, b) => avgRanks[a] - avgRanks[b]);
    const n = sorted.length;
    // Use the highest N Fibonacci values (tail of the sequence)
    // For 6 participants: [21, 13, 8, 5, 3, 2]
    // For 3 participants: [21, 13, 8]
    const fibSlice = FIBONACCI.slice(-n).reverse();
    const totalRep = fibSlice.reduce((a, b) => a + b, 0);
    return sorted.map((memberId, i) => {
      const rep = fibSlice[i] || 1;
      const webShare = (rep / totalRep) * meeting.webAvailable;
      return { memberId, rep, webShare, avgRank: avgRanks[memberId] };
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="animate-fade-in-up">
        <h1 className="text-2xl font-bold tracking-tight">{t('consensus.title', lang)}</h1>
        <p className="text-[var(--muted)] mt-1">Week {meeting.week} — {phaseLabels[meeting.phase - 1]}</p>
      </div>

      {/* Phase indicator */}
      <div className="glass rounded-2xl p-5 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
        <div className="flex items-center gap-2 mb-4">
          {phaseLabels.map((label, i) => (
            <div key={i} className="flex items-center gap-2 flex-1">
              <div
                className={`flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold shrink-0 transition-all ${
                  i + 1 === meeting.phase
                    ? 'bg-[var(--accent)] text-white'
                    : i + 1 < meeting.phase
                    ? 'bg-[var(--success)] text-white'
                    : 'bg-black/5 text-[var(--muted)]'
                }`}
              >
                {i + 1 < meeting.phase ? <Check className="w-4 h-4" /> : i + 1}
              </div>
              <span className={`text-xs font-medium hidden sm:block ${i + 1 === meeting.phase ? 'text-[var(--text)]' : 'text-[var(--muted)]'}`}>
                {label}
              </span>
              {i < 3 && <div className={`flex-1 h-0.5 rounded ${i + 1 < meeting.phase ? 'bg-[var(--success)]' : 'bg-black/5'}`} />}
            </div>
          ))}
        </div>
        <p className="text-sm text-[var(--muted)]">{phaseDescriptions[meeting.phase - 1]}</p>
        <div className="flex items-center gap-4 mt-3 text-xs text-[var(--muted)]">
          <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {meeting.participants.length} {t('consensus.participants', lang).toLowerCase()}</span>
          {meeting.groups.length > 0 && <span className="flex items-center gap-1"><FileText className="w-3 h-3" /> {meeting.groups.length} {t('consensus.group', lang).toLowerCase()}(s)</span>}
        </div>
      </div>

      {/* Phase 1: Sign-up */}
      {meeting.phase === 1 && (
        <div className="glass rounded-2xl p-5 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          <h3 className="font-semibold mb-4">{t('consensus.phase1', lang)}</h3>
          {!isParticipant ? (
            <div className="text-center py-6">
              <p className="text-[var(--muted)] mb-4">{t('consensus.minParticipants', lang)}</p>
              <button
                onClick={handleSignup}
                className="px-6 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-medium hover:opacity-90 transition-opacity"
              >
                {t('consensus.signup', lang)}
              </button>
            </div>
          ) : (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Check className="w-4 h-4 text-[var(--success)]" />
                <span className="text-sm text-[var(--success)] font-medium">
                  {lang === 'en' ? 'You are signed up' : 'Vous êtes inscrit'}
                </span>
              </div>
              <div className="flex flex-wrap gap-2 mb-4">
                {meeting.participants.map(pid => (
                  <span key={pid} className="px-3 py-1.5 rounded-xl bg-black/5 text-sm font-medium">
                    {getMemberName(pid)}
                  </span>
                ))}
              </div>
              {meeting.participants.length >= 3 && (
                <button
                  onClick={handleNextPhase}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-medium hover:opacity-90 transition-opacity"
                >
                  {t('consensus.nextPhase', lang)}
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Phase 2: Contribution */}
      {meeting.phase === 2 && meeting.groups.map((group, gi) => (
        <div key={group.id} className="glass rounded-2xl p-5 animate-fade-in-up" style={{ animationDelay: `${0.2 + gi * 0.1}s` }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">{t('consensus.group', lang)} {gi + 1}</h3>
            <span className="text-xs text-[var(--muted)]">{group.members.length} {t('consensus.participants', lang).toLowerCase()}</span>
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            {group.members.map(mid => (
              <span key={mid} className="px-3 py-1.5 rounded-xl bg-black/5 text-sm font-medium">
                {getMemberName(mid)}
              </span>
            ))}
          </div>

          {/* Contribution editor */}
          {group.members.includes(currentUser.id) && (
            <div className="space-y-3">
              <textarea
                className="w-full px-4 py-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm resize-none min-h-[120px]"
                placeholder={t('consensus.writeContrib', lang)}
                value={contribTexts[group.id] || ''}
                onChange={e => setContribTexts({ ...contribTexts, [group.id]: e.target.value })}
              />
              <div className="flex items-center justify-between">
                <div className="flex gap-2">
                  <button className="p-2 rounded-lg border border-[var(--border)] hover:bg-black/3 transition-colors">
                    <Plus className="w-4 h-4 text-[var(--muted)]" />
                  </button>
                </div>
                <button
                  onClick={() => handleContribution(group.id)}
                  className="px-4 py-2 rounded-xl bg-[var(--accent)] text-white text-sm font-medium hover:opacity-90 transition-opacity"
                >
                  {t('common.submit', lang)}
                </button>
              </div>
            </div>
          )}

          {/* Existing contributions */}
          {group.contributions.length > 0 && (
            <div className="mt-4 space-y-3">
              {group.contributions.map((c, ci) => (
                <div key={ci} className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                  <div className="flex items-center gap-2 mb-1.5">
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold"
                      style={{ background: getMemberAvatar(c.memberId) }}
                    >
                      {getMemberName(c.memberId)[0].toUpperCase()}
                    </div>
                    <p className="text-xs font-semibold">{getMemberName(c.memberId)}</p>
                  </div>
                  <p className="text-sm text-[var(--muted)]">{c.text}</p>
                </div>
              ))}
            </div>
          )}

          {gi === meeting.groups.length - 1 && (
            <div className="mt-4 pt-4 border-t border-[var(--border)]">
              <button
                onClick={handleNextPhase}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-medium hover:opacity-90 transition-opacity"
              >
                {t('consensus.nextPhase', lang)}
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      ))}

      {/* Phase 3: Ranking */}
      {meeting.phase === 3 && meeting.groups.map((group, gi) => {
        const myRankings = rankings[group.id] || {};
        const hasSubmitted = !!group.rankings[currentUser.id];
        const usedRanks = new Set(Object.values(myRankings));
        const allRanked = group.members.every(mid => myRankings[mid] !== undefined) && Object.keys(myRankings).length === group.members.length;

        return (
          <div key={group.id} className="glass rounded-2xl p-5 animate-fade-in-up" style={{ animationDelay: `${0.2 + gi * 0.1}s` }}>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold">{t('consensus.group', lang)} {gi + 1} — {t('consensus.rank', lang)}</h3>
              {hasSubmitted && (
                <span className="flex items-center gap-1 text-xs text-[var(--success)] font-medium">
                  <Check className="w-3 h-3" /> {lang === 'en' ? 'Submitted' : 'Soumis'}
                </span>
              )}
            </div>

            <p className="text-xs text-[var(--muted)] mb-4">
              {t('consensus.rankInstruction', lang)}
            </p>

            {!hasSubmitted && group.members.includes(currentUser.id) ? (
              <div className="space-y-3">
                {group.members.map(mid => {
                  const contrib = group.contributions.find(c => c.memberId === mid);
                  const currentRank = myRankings[mid];
                  return (
                    <div key={mid} className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                      <div className="flex items-start gap-3">
                        <div
                          className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0 mt-0.5"
                          style={{ background: getMemberAvatar(mid) }}
                        >
                          {getMemberName(mid)[0].toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold">{getMemberName(mid)}</p>
                          {contrib ? (
                            <p className="text-xs text-[var(--muted)] mt-1 line-clamp-3">{contrib.text}</p>
                          ) : (
                            <p className="text-xs text-[var(--muted)] mt-1 italic">{t('consensus.noContrib', lang)}</p>
                          )}
                        </div>
                        <div className="shrink-0 ml-2">
                          <select
                            value={currentRank || ''}
                            onChange={e => {
                              const val = e.target.value;
                              if (val === '') {
                                const newRankings = { ...myRankings };
                                delete newRankings[mid];
                                setRankings({ ...rankings, [group.id]: newRankings });
                              } else {
                                handleRankChange(group.id, mid, parseInt(val));
                              }
                            }}
                            className="px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm font-medium cursor-pointer min-w-[80px]"
                          >
                            <option value="">{lang === 'en' ? 'Rank...' : 'Rang...'}</option>
                            {Array.from({ length: group.members.length }, (_, i) => i + 1).map(r => (
                              <option
                                key={r}
                                value={r}
                                disabled={usedRanks.has(r) && myRankings[mid] !== r}
                              >
                                {ordinalSuffix(r, lang)}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div className="flex items-center justify-between pt-2">
                  <p className="text-xs text-[var(--muted)]">
                    {Object.keys(myRankings).length}/{group.members.length} {lang === 'en' ? 'ranked' : 'classés'}
                  </p>
                  <button
                    onClick={() => handleSubmitRanking(group.id)}
                    disabled={!allRanked}
                    className="px-5 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {t('common.submit', lang)} {t('consensus.rank', lang).toLowerCase()}
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-sm text-[var(--muted)]">
                {hasSubmitted
                  ? (lang === 'en' ? 'Your rankings have been submitted.' : 'Vos classements ont été soumis.')
                  : (lang === 'en' ? 'Viewing rankings for this group.' : 'Affichage des classements pour ce groupe.')
                }
              </p>
            )}

            {gi === meeting.groups.length - 1 && (
              <div className="mt-4 pt-4 border-t border-[var(--border)]">
                <button
                  onClick={handleNextPhase}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-medium hover:opacity-90 transition-opacity"
                >
                  {t('consensus.nextPhase', lang)}
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        );
      })}

      {/* Phase 4: Finalize */}
      {meeting.phase === 4 && meeting.groups.map((group, gi) => {
        const dist = computeDistribution(group.id);
        const n = group.members.length;
        const threshold = n <= 3 ? n : n <= 5 ? 3 : 4;
        const rankingCount = Object.keys(group.rankings).length;

        return (
          <div key={group.id} className="glass rounded-2xl p-5 animate-fade-in-up" style={{ animationDelay: `${0.2 + gi * 0.1}s` }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">{t('consensus.group', lang)} {gi + 1} — {t('consensus.distribution', lang)}</h3>
              {group.finalized && (
                <span className={`flex items-center gap-1 text-xs font-semibold px-3 py-1 rounded-full ${
                  group.consensusReached
                    ? 'bg-green-100 text-[var(--success)]'
                    : 'bg-red-100 text-[var(--error)]'
                }`}>
                  {group.consensusReached
                    ? <><Check className="w-3 h-3" /> {t('consensus.reached', lang)}</>
                    : <><X className="w-3 h-3" /> {t('consensus.notReached', lang)}</>
                  }
                </span>
              )}
            </div>

            <div className="text-xs text-[var(--muted)] mb-4">
              {lang === 'en'
                ? `${rankingCount} ranking(s) submitted. Threshold: ${threshold} matching rankings needed.`
                : `${rankingCount} classement(s) soumis. Seuil : ${threshold} classements correspondants requis.`
              }
            </div>

            {/* Show submitted rankings summary */}
            {Object.keys(group.rankings).length > 0 && (
              <div className="mb-4 space-y-2">
                <p className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider">
                  {lang === 'en' ? 'Submitted Rankings' : 'Classements soumis'}
                </p>
                {Object.entries(group.rankings).map(([rankerId, rankMap]) => (
                  <div key={rankerId} className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                    <p className="text-xs font-semibold mb-1.5">{getMemberName(rankerId)}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {Object.entries(rankMap)
                        .sort(([, a], [, b]) => (a as number) - (b as number))
                        .map(([mid, rank]) => (
                          <span key={mid} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-black/5 text-xs">
                            <span className="font-semibold">{ordinalSuffix(rank as number, lang)}</span>
                            <span className="text-[var(--muted)]">{getMemberName(mid)}</span>
                          </span>
                        ))
                      }
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!group.finalized ? (
              <button
                onClick={() => handleFinalize(group.id)}
                className="px-5 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-medium hover:opacity-90 transition-opacity"
              >
                {t('consensus.finalize', lang)}
              </button>
            ) : group.consensusReached && dist.length > 0 ? (
              <div className="space-y-2">
                <div className="grid grid-cols-3 gap-2 text-xs font-semibold text-[var(--muted)] px-3">
                  <span>{lang === 'en' ? 'Member' : 'Membre'}</span>
                  <span className="text-center">REP</span>
                  <span className="text-right">WEB</span>
                </div>
                {dist.map((d, di) => (
                  <div key={di} className="grid grid-cols-3 gap-2 items-center p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold"
                        style={{ background: getMemberAvatar(d.memberId) }}
                      >
                        {getMemberName(d.memberId)[0].toUpperCase()}
                      </div>
                      <span className="text-sm font-medium">{getMemberName(d.memberId)}</span>
                    </div>
                    <span className="text-center font-mono text-sm token-rep font-semibold">+{d.rep}</span>
                    <span className="text-right font-mono text-sm token-web font-semibold">+{d.webShare.toFixed(1)}</span>
                  </div>
                ))}
                <div className="mt-2 p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                  <p className="text-xs text-[var(--muted)]">
                    {lang === 'en' ? 'Total REP distributed' : 'Total REP distribué'}: <span className="font-mono font-semibold token-rep">{dist.reduce((a, d) => a + d.rep, 0)}</span>
                  </p>
                  <p className="text-xs text-[var(--muted)] mt-1">
                    {lang === 'en' ? 'Total WEB distributed' : 'Total WEB distribué'}: <span className="font-mono font-semibold token-web">{meeting.webAvailable.toLocaleString()}</span>
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200">
                <div className="flex items-center gap-2 text-[var(--error)]">
                  <AlertCircle className="w-4 h-4" />
                  <span className="text-sm font-medium">{t('consensus.notReached', lang)}</span>
                </div>
                <p className="text-xs text-[var(--muted)] mt-1">
                  {lang === 'en'
                    ? 'Insufficient matching rankings to reach consensus. Tokens will not be distributed this round.'
                    : 'Classements correspondants insuffisants pour atteindre le consensus. Les jetons ne seront pas distribués ce tour.'
                  }
                </p>
              </div>
            )}
          </div>
        );
      })}

      {/* Start New Meeting — shown when all groups finalized */}
      {allGroupsFinalized && (
        <div className="glass rounded-2xl p-6 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="font-semibold flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[var(--success)]" />
                {lang === 'en' ? 'Consensus Round Complete' : 'Tour de consensus terminé'}
              </h3>
              <p className="text-sm text-[var(--muted)] mt-1">
                {lang === 'en'
                  ? 'Week ' + meeting.week + ' consensus has been finalized. Start a new round for next week.'
                  : 'Le consensus de la semaine ' + meeting.week + ' est finalisé. Démarrez un nouveau tour pour la semaine prochaine.'
                }
              </p>
            </div>
            <button
              onClick={handleStartNew}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-medium hover:opacity-90 transition-opacity shrink-0"
            >
              <Play className="w-4 h-4" />
              {lang === 'en' ? 'Start New Meeting' : 'Nouvelle réunion'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
