import { create } from 'zustand';
import type { Lang } from './i18n';

export type MemberType = 'visitor' | 'member' | 'active' | 'council' | 'admin';

export interface Member {
  id: string;
  username: string;
  email: string;
  avatar: string;
  address: string;
  verifiedAddress: string | null;
  addressVerifiedAt: string | null;
  type: MemberType;
  rep: number;
  web: number;
  repHistory: number[];
  joinedAt: string;
  approvals: number;
  approvedBy: string[];
}

export interface Contribution {
  memberId: string;
  text: string;
  attachments: string[];
}

export interface ConsensusGroup {
  id: string;
  members: string[];
  contributions: Contribution[];
  rankings: Record<string, Record<string, number>>;
  finalized: boolean;
  consensusReached: boolean;
}

export interface ConsensusMeeting {
  id: string;
  week: number;
  phase: 1 | 2 | 3 | 4;
  participants: string[];
  groups: ConsensusGroup[];
  signupDeadline: string;
  contributionDeadline: string;
  rankingDeadline: string;
  webAvailable: number;
}

export interface Proposal {
  id: string;
  title: string;
  description: string;
  proposedBy: string;
  signatures: string[];
  requiredSigs: number;
  type: 'council' | 'community';
  status: 'active' | 'executed' | 'rejected';
}

export interface TokenomicsConfig {
  maxSupply: number;
  halvingPeriod: number;
  postMaxInflation: number;
  mintInterval: number;
  rewardsPct: number;
  marketingPct: number;
  councilPct: number;
  weeklyDistPct: number;
  launchDate: string;
  totalMinted: number;
  rewardsTreasury: number;
  marketingTreasury: number;
  councilTreasury: number;
  weeklyDistributed: number;
}

interface AppState {
  lang: Lang;
  setLang: (l: Lang) => void;
  currentUser: Member;
  setCurrentUser: (m: Member) => void;
  members: Member[];
  setMembers: (m: Member[]) => void;
  addMember: (m: Member) => void;
  approveMember: (id: string, approverId: string) => void;
  refuseMember: (id: string) => void;
  verifyMemberAddress: (memberId: string, address: string) => void;
  updateCouncilMembers: () => void;
  councilMembers: Member[];
  meeting: ConsensusMeeting | null;
  setMeeting: (m: ConsensusMeeting | null) => void;
  advancePhase: () => void;
  signupForMeeting: (memberId: string) => void;
  submitContribution: (groupId: string, memberId: string, text: string) => void;
  submitRanking: (groupId: string, rankerId: string, rankings: Record<string, number>) => void;
  finalizeConsensus: (groupId: string) => void;
  startNewMeeting: () => void;
  distributeWeeklyTokens: () => void;
  tokenomics: TokenomicsConfig;
  setTokenomics: (c: TokenomicsConfig) => void;
  proposals: Proposal[];
  signProposal: (proposalId: string, memberId: string) => void;
  addProposal: (title: string, description: string, type: 'council' | 'community') => void;
  showJoinModal: boolean;
  setShowJoinModal: (v: boolean) => void;
  showProfileModal: boolean;
  setShowProfileModal: (v: boolean) => void;
  showNotif: boolean;
  setShowNotif: (v: boolean) => void;
  showWalletModal: boolean;
  setShowWalletModal: (v: boolean) => void;
  wallet: WalletState;
  setWallet: (w: WalletState) => void;
  transactions: Transaction[];
  addTransaction: (t: Transaction) => void;
}

const FIBONACCI = [2, 3, 5, 8, 13, 21];

function generateAvatar(name: string): string {
  const colors = ['#000000','#7C3AED','#0EA5E9','#059669','#D97706','#DC2626','#2563EB','#B45309'];
  const idx = name.split('').reduce((a, c) => a + c.charCodeAt(0), 0) % colors.length;
  return colors[idx];
}

const mockMembers: Member[] = [
  { id: 'u1', username: 'alice', email: 'alice@fw3.io', avatar: generateAvatar('alice'), address: '0x7a3b...f1e2', verifiedAddress: '0x7a3b2c4d5e6f7890abcdef1234567890abcdef12', addressVerifiedAt: '2024-01-20', type: 'admin', rep: 342, web: 1580, repHistory: [280,290,300,310,320,330,340,342,340,345,350,342], joinedAt: '2024-01-15', approvals: 2, approvedBy: ['u2','u3'] },
  { id: 'u2', username: 'bob', email: 'bob@fw3.io', avatar: generateAvatar('bob'), address: '0x9c4d...a3b7', verifiedAddress: '0x9c4d5e6f7890abcdef1234567890abcdef1234', addressVerifiedAt: '2024-02-10', type: 'council', rep: 218, web: 940, repHistory: [150,160,170,180,190,200,210,215,218,220,218,218], joinedAt: '2024-02-03', approvals: 2, approvedBy: ['u1','u3'] },
  { id: 'u3', username: 'carol', email: 'carol@fw3.io', avatar: generateAvatar('carol'), address: '0x2e8f...c5d9', verifiedAddress: '0x2e8f9a1b2c3d4e5f6789012345678901234567', addressVerifiedAt: '2024-03-01', type: 'council', rep: 189, web: 720, repHistory: [120,130,140,150,160,170,180,185,189,190,188,189], joinedAt: '2024-02-20', approvals: 2, approvedBy: ['u1','u2'] },
  { id: 'u4', username: 'dave', email: 'dave@fw3.io', avatar: generateAvatar('dave'), address: '0x5b1a...e8c3', verifiedAddress: '0x5b1a2c3d4e5f678901234567890123456789ab', addressVerifiedAt: '2024-03-15', type: 'council', rep: 87, web: 310, repHistory: [50,55,60,65,70,75,80,85,87,88,86,87], joinedAt: '2024-03-10', approvals: 2, approvedBy: ['u1','u2'] },
  { id: 'u5', username: 'eve', email: 'eve@fw3.io', avatar: generateAvatar('eve'), address: '0x8d6c...b2a4', verifiedAddress: '0x8d6c7e8f9012345678901234567890123456789', addressVerifiedAt: '2024-04-05', type: 'council', rep: 55, web: 180, repHistory: [30,35,40,45,48,50,52,54,55,56,54,55], joinedAt: '2024-04-01', approvals: 2, approvedBy: ['u3','u4'] },
  { id: 'u6', username: 'frank', email: 'frank@fw3.io', avatar: generateAvatar('frank'), address: '0x1f9e...d7b6', verifiedAddress: null, addressVerifiedAt: null, type: 'member', rep: 42, web: 120, repHistory: [20,25,30,35,38,40,42,42,41,43,42,42], joinedAt: '2024-04-15', approvals: 2, approvedBy: ['u2','u5'] },
  { id: 'u7', username: 'grace', email: 'grace@fw3.io', avatar: generateAvatar('grace'), address: '0x4a2b...f9c1', verifiedAddress: null, addressVerifiedAt: null, type: 'visitor', rep: 0, web: 0, repHistory: [], joinedAt: '', approvals: 1, approvedBy: ['u1'] },
];

function computeCouncilMembers(members: Member[]): Member[] {
  const eligible = members.filter(m => m.type !== 'visitor' && m.repHistory.length >= 12);
  const sorted = eligible.sort((a, b) => {
    const avgA = a.repHistory.reduce((x, y) => x + y, 0) / a.repHistory.length;
    const avgB = b.repHistory.reduce((x, y) => x + y, 0) / b.repHistory.length;
    return avgB - avgA;
  });
  return sorted.slice(0, 5);
}

const mockTokenomics: TokenomicsConfig = {
  maxSupply: 21000000,
  halvingPeriod: 3,
  postMaxInflation: 2,
  mintInterval: 10,
  rewardsPct: 70,
  marketingPct: 20,
  councilPct: 10,
  weeklyDistPct: 30,
  launchDate: '2025-01-01',
  totalMinted: 2450000,
  rewardsTreasury: 1715000,
  marketingTreasury: 490000,
  councilTreasury: 245000,
  weeklyDistributed: 0,
};

const mockProposals: Proposal[] = [
  { id: 'p1', title: 'Approve New Member: john_doe', description: 'Membership approval for john_doe (0x1234...5678)', proposedBy: 'u1', signatures: ['u1'], requiredSigs: 3, type: 'council', status: 'active' },
  { id: 'p2', title: 'Weekly Token Distribution W19', description: 'Distribute 51,450 WEB to consensus participants', proposedBy: 'u2', signatures: ['u2','u3'], requiredSigs: 3, type: 'council', status: 'active' },
  { id: 'p3', title: 'Community Event Budget', description: 'Allocate 25,000 WEB for community meetup', proposedBy: 'u4', signatures: ['u1','u2','u3'], requiredSigs: 3, type: 'council', status: 'executed' },
  { id: 'p4', title: 'Feature Request: Mobile App', description: 'Proposal to develop FW3 mobile application', proposedBy: 'u6', signatures: ['u6','u1'], requiredSigs: 2, type: 'community', status: 'active' },
];

import type { WalletState, Transaction } from './wallet';

const initialWalletState: WalletState = {
  address: null, chainId: null, isConnected: false, isConnecting: false,
  error: null, repBalance: '0', webBalance: '0', ethBalance: '0', network: 'unknown',
};

function assignGroups(participantIds: string[]): ConsensusGroup[] {
  const shuffled = [...participantIds].sort(() => Math.random() - 0.5);
  const groups: ConsensusGroup[] = [];
  const groupSize = 6;
  for (let i = 0; i < shuffled.length; i += groupSize) {
    const chunk = shuffled.slice(i, i + groupSize);
    if (chunk.length >= 3) {
      groups.push({ id: `g${groups.length + 1}`, members: chunk, contributions: [], rankings: {}, finalized: false, consensusReached: false });
    } else if (groups.length > 0) {
      groups[groups.length - 1].members.push(...chunk);
    } else {
      groups.push({ id: 'g1', members: chunk, contributions: [], rankings: {}, finalized: false, consensusReached: false });
    }
  }
  return groups;
}

export const useStore = create<AppState>((set, get) => ({
  lang: 'en',
  setLang: (l) => set({ lang: l }),
  currentUser: mockMembers[0],
  setCurrentUser: (m) => set({ currentUser: m }),
  members: mockMembers,
  setMembers: (m) => set({ members: m }),
  addMember: (m) => set((s) => ({ members: [...s.members, m] })),
  approveMember: (id, approverId) => set((s) => {
    const approver = s.members.find(m => m.id === approverId);
    const members = s.members.map(m => {
      if (m.id === id && !m.approvedBy.includes(approverId)) {
        const newApprovals = m.approvals + 1;
        const newApprovedBy = [...m.approvedBy, approverId];
        // Admin can approve alone, others need 2 approvals
        const threshold = approver?.type === 'admin' ? 1 : 2;
        const newType = newApprovals >= threshold ? 'member' : m.type;
        return { ...m, approvals: newApprovals, approvedBy: newApprovedBy, type: newType as MemberType, joinedAt: newApprovals >= threshold ? new Date().toISOString().split('T')[0] : '' };
      }
      return m;
    });
    return { members };
  }),
  refuseMember: (id) => set((s) => ({ members: s.members.filter(m => m.id !== id) })),
  verifyMemberAddress: (memberId, address) => set((s) => {
    const members = s.members.map(m => {
      if (m.id === memberId) {
        return { ...m, verifiedAddress: address, addressVerifiedAt: new Date().toISOString().split('T')[0] };
      }
      return m;
    });
    const currentUser = s.currentUser.id === memberId 
      ? { ...s.currentUser, verifiedAddress: address, addressVerifiedAt: new Date().toISOString().split('T')[0] }
      : s.currentUser;
    return { members, currentUser };
  }),
  updateCouncilMembers: () => set((s) => {
    const council = computeCouncilMembers(s.members);
    const members = s.members.map(m => ({
      ...m,
      type: council.find(c => c.id === m.id) ? 'council' : (m.type === 'council' ? 'active' : m.type) as MemberType
    }));
    const currentUser = { ...s.currentUser, type: members.find(m => m.id === s.currentUser.id)?.type || s.currentUser.type };
    return { members, currentUser, councilMembers: council };
  }),
  councilMembers: computeCouncilMembers(mockMembers),
  meeting: null,
  setMeeting: (m) => set({ meeting: m }),
  advancePhase: () => set((s) => {
    if (!s.meeting) return {};
    const meeting = { ...s.meeting };
    if (meeting.phase < 4) {
      const newPhase = (meeting.phase + 1) as 1 | 2 | 3 | 4;
      meeting.phase = newPhase;
      if (newPhase === 2) {
        meeting.groups = assignGroups(meeting.participants);
      }
    }
    return { meeting };
  }),
  signupForMeeting: (memberId) => set((s) => {
    if (!s.meeting) return {};
    if (s.meeting.participants.includes(memberId)) return {};
    return { meeting: { ...s.meeting, participants: [...s.meeting.participants, memberId] } };
  }),
  submitContribution: (groupId, memberId, text) => set((s) => {
    if (!s.meeting) return {};
    const groups = s.meeting.groups.map(g => {
      if (g.id === groupId) {
        const existing = g.contributions.findIndex(c => c.memberId === memberId);
        const contribs = [...g.contributions];
        if (existing >= 0) {
          contribs[existing] = { memberId, text, attachments: [] };
        } else {
          contribs.push({ memberId, text, attachments: [] });
        }
        return { ...g, contributions: contribs };
      }
      return g;
    });
    return { meeting: { ...s.meeting, groups } };
  }),
  submitRanking: (groupId, rankerId, rankings) => set((s) => {
    if (!s.meeting) return {};
    const groups = s.meeting.groups.map(g => {
      if (g.id === groupId) {
        return { ...g, rankings: { ...g.rankings, [rankerId]: rankings } };
      }
      return g;
    });
    return { meeting: { ...s.meeting, groups } };
  }),
  finalizeConsensus: (groupId) => set((s) => {
    if (!s.meeting) return {};
    const groups = s.meeting.groups.map(g => {
      if (g.id === groupId) {
        const rankingLists = Object.values(g.rankings);
        if (rankingLists.length === 0) return { ...g, finalized: true, consensusReached: false };
        const n = g.members.length;
        const threshold = n <= 3 ? n : n <= 5 ? 3 : 4;
        const rankingStrings = rankingLists.map(r =>
          Object.entries(r)
            .sort(([, a], [, b]) => (a as number) - (b as number))
            .map(([id]) => id)
            .join(',')
        );
        const counts: Record<string, number> = {};
        rankingStrings.forEach(rs => { counts[rs] = (counts[rs] || 0) + 1; });
        const maxCount = Math.max(...Object.values(counts));
        const consensusReached = maxCount >= threshold;
        return { ...g, finalized: true, consensusReached };
      }
      return g;
    });
    return { meeting: { ...s.meeting, groups } };
  }),
  startNewMeeting: () => set((s) => {
    const prevWeek = s.meeting?.week || 0;
    const weeklyAvailable = s.tokenomics.rewardsTreasury * (s.tokenomics.weeklyDistPct / 100);
    const newMeeting: ConsensusMeeting = {
      id: `m${Date.now()}`,
      week: prevWeek + 1,
      phase: 1,
      participants: [],
      groups: [],
      signupDeadline: '',
      contributionDeadline: '',
      rankingDeadline: '',
      webAvailable: weeklyAvailable,
    };
    return { meeting: newMeeting };
  }),
  distributeWeeklyTokens: () => set((s) => {
    const weeklyAmount = s.tokenomics.rewardsTreasury * (s.tokenomics.weeklyDistPct / 100);
    return {
      tokenomics: {
        ...s.tokenomics,
        rewardsTreasury: s.tokenomics.rewardsTreasury - weeklyAmount,
        weeklyDistributed: s.tokenomics.weeklyDistributed + weeklyAmount,
      }
    };
  }),
  tokenomics: mockTokenomics,
  setTokenomics: (c) => set({ tokenomics: c }),
  proposals: mockProposals,
  signProposal: (proposalId, memberId) => set((s) => {
    const proposals = s.proposals.map(p => {
      if (p.id === proposalId && !p.signatures.includes(memberId)) {
        const newSigs = [...p.signatures, memberId];
        const status = newSigs.length >= p.requiredSigs ? 'executed' as const : p.status;
        return { ...p, signatures: newSigs, status };
      }
      return p;
    });
    return { proposals };
  }),
  addProposal: (title, description, type) => set((s) => {
    const requiredSigs = type === 'council' ? 3 : 2;
    const proposal: Proposal = {
      id: `p${Date.now()}`,
      title,
      description,
      proposedBy: s.currentUser.id,
      signatures: [],
      requiredSigs,
      type,
      status: 'active',
    };
    return { proposals: [...s.proposals, proposal] };
  }),
  showJoinModal: false,
  setShowJoinModal: (v) => set({ showJoinModal: v }),
  showProfileModal: false,
  setShowProfileModal: (v) => set({ showProfileModal: v }),
  showNotif: false,
  setShowNotif: (v) => set({ showNotif: v }),
  showWalletModal: false,
  setShowWalletModal: (v) => set({ showWalletModal: v }),
  wallet: initialWalletState,
  setWallet: (w) => set({ wallet: w }),
  transactions: [],
  addTransaction: (t) => set((s) => ({ transactions: [t, ...s.transactions] })),
}));

export { FIBONACCI };
