import { create } from 'zustand';

export interface Match {
  id: string;
  expertId: string;
  retailId: string;
  expertName: string;
  retailName: string;
  expertAvatarUrl?: string;
  retailAvatarUrl?: string;
  lastMessage?: string;
  lastMessageAt?: string;
  hasActiveSubscription: boolean;
  createdAt: string;
}

interface MatchState {
  matches: Match[];
  unreadCounts: Record<string, number>;
}

interface MatchActions {
  setMatches: (matches: Match[]) => void;
  addMatch: (match: Match) => void;
  updateMatch: (matchId: string, updates: Partial<Match>) => void;
  incrementUnread: (matchId: string) => void;
  clearUnread: (matchId: string) => void;
  clearAllUnread: () => void;
  getTotalUnread: () => number;
}

type MatchStore = MatchState & MatchActions;

export const useMatchStore = create<MatchStore>((set, get) => ({
  // State
  matches: [],
  unreadCounts: {},

  // Actions
  setMatches: (matches: Match[]) => {
    set({ matches });
  },

  addMatch: (match: Match) => {
    set((state) => ({
      matches: [match, ...state.matches.filter((m) => m.id !== match.id)],
    }));
  },

  updateMatch: (matchId: string, updates: Partial<Match>) => {
    set((state) => ({
      matches: state.matches.map((m) =>
        m.id === matchId ? { ...m, ...updates } : m,
      ),
    }));
  },

  incrementUnread: (matchId: string) => {
    set((state) => ({
      unreadCounts: {
        ...state.unreadCounts,
        [matchId]: (state.unreadCounts[matchId] ?? 0) + 1,
      },
    }));
  },

  clearUnread: (matchId: string) => {
    set((state) => {
      const newCounts = { ...state.unreadCounts };
      delete newCounts[matchId];
      return { unreadCounts: newCounts };
    });
  },

  clearAllUnread: () => {
    set({ unreadCounts: {} });
  },

  getTotalUnread: () => {
    const { unreadCounts } = get();
    return Object.values(unreadCounts).reduce((sum, count) => sum + count, 0);
  },
}));
