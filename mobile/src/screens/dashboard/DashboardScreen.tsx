import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
  Image,
} from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';
import { useAuthStore } from '../../store/authStore';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { QUERY_KEYS } from '../../constants';

interface DashboardStats {
  subscriberCount: number;
  mrr: number;
  totalMatches: number;
  responseRate: number;
  rating?: number;
}

interface RecentMatch {
  id: string;
  retailName: string;
  retailAvatarUrl?: string;
  matchedAt: string;
  hasActiveSubscription: boolean;
  lastMessage?: string;
}

interface InterestedTrader {
  id: string;
  swipeId: string;
  retailId: string;
  retailName: string;
  retailAvatarUrl?: string;
  markets: string[];
  interestedAt: string;
}

interface DashboardData {
  stats: DashboardStats;
  recentMatches: RecentMatch[];
  interestedTraders: InterestedTrader[];
}

async function fetchDashboard(): Promise<DashboardData> {
  const [statsRes, matchesRes, interestedRes] = await Promise.all([
    api.get('/profile/stats'),
    api.get('/matches?limit=5'),
    api.get('/discovery/interested'),
  ]);

  return {
    stats: statsRes.data,
    recentMatches: matchesRes.data.matches,
    interestedTraders: interestedRes.data.traders,
  };
}

async function respondToInterest(swipeId: string, action: 'accept' | 'decline') {
  return api.post(`/discovery/respond`, { swipeId, action });
}

function StatBlock({
  label,
  value,
  sub,
  color,
}: {
  label: string;
  value: string;
  sub?: string;
  color?: string;
}) {
  return (
    <View style={styles.statBlock}>
      <Text style={[styles.statBlockValue, color ? { color } : null]}>{value}</Text>
      {sub ? <Text style={styles.statBlockSub}>{sub}</Text> : null}
      <Text style={styles.statBlockLabel}>{label}</Text>
    </View>
  );
}

function AvatarView({ uri, name }: { uri?: string; name: string }) {
  if (uri) {
    return <Image source={{ uri }} style={styles.rowAvatar} />;
  }
  return (
    <View style={styles.rowAvatarPlaceholder}>
      <Text style={styles.rowAvatarInitial}>{name.charAt(0).toUpperCase()}</Text>
    </View>
  );
}

export default function DashboardScreen() {
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();
  const [respondingTo, setRespondingTo] = useState<string | null>(null);

  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: QUERY_KEYS.DASHBOARD,
    queryFn: fetchDashboard,
    staleTime: 30 * 1000,
  });

  const respondMutation = useMutation({
    mutationFn: ({ swipeId, action }: { swipeId: string; action: 'accept' | 'decline' }) =>
      respondToInterest(swipeId, action),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.DASHBOARD });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.MATCHES });
    },
    onError: () => {
      Alert.alert('Error', 'Failed to respond. Please try again.');
    },
    onSettled: () => {
      setRespondingTo(null);
    },
  });

  function handleRespond(swipeId: string, action: 'accept' | 'decline') {
    setRespondingTo(swipeId);
    respondMutation.mutate({ swipeId, action });
  }

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#e94560" />
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorIcon}>⚠️</Text>
        <Text style={styles.errorText}>Failed to load dashboard</Text>
        <TouchableOpacity onPress={() => refetch()} style={styles.retryButton}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const { stats, recentMatches, interestedTraders } = data ?? {
    stats: { subscriberCount: 0, mrr: 0, totalMatches: 0, responseRate: 0 },
    recentMatches: [],
    interestedTraders: [],
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={isRefetching}
          onRefresh={refetch}
          tintColor="#e94560"
        />
      }
    >
      {/* Welcome */}
      <View style={styles.welcomeSection}>
        <Text style={styles.welcomeText}>
          Welcome back, {user?.displayName?.split(' ')[0] ?? 'Expert'} 👋
        </Text>
        <Text style={styles.welcomeSubtext}>
          Here's how your business is performing
        </Text>
      </View>

      {/* Stats grid */}
      <View style={styles.statsGrid}>
        <StatBlock
          label="Subscribers"
          value={String(stats.subscriberCount)}
          color="#e94560"
        />
        <StatBlock
          label="MRR"
          value={`$${stats.mrr.toLocaleString()}`}
          color="#10b981"
        />
        <StatBlock
          label="Total Matches"
          value={String(stats.totalMatches)}
        />
        <StatBlock
          label="Response Rate"
          value={`${stats.responseRate}%`}
          sub={stats.responseRate >= 80 ? 'Great!' : undefined}
          color={stats.responseRate >= 80 ? '#10b981' : '#f59e0b'}
        />
      </View>

      {/* Interested traders queue */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Interested Traders</Text>
          {interestedTraders.length > 0 && (
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{interestedTraders.length}</Text>
            </View>
          )}
        </View>

        {interestedTraders.length === 0 ? (
          <Text style={styles.emptyText}>No pending traders right now</Text>
        ) : (
          interestedTraders.map((trader) => (
            <View key={trader.swipeId} style={styles.traderRow}>
              <AvatarView uri={trader.retailAvatarUrl} name={trader.retailName} />

              <View style={styles.traderInfo}>
                <Text style={styles.traderName}>{trader.retailName}</Text>
                <View style={styles.traderMarkets}>
                  {trader.markets.slice(0, 3).map((m) => (
                    <View key={m} style={styles.marketChip}>
                      <Text style={styles.marketChipText}>{m}</Text>
                    </View>
                  ))}
                </View>
              </View>

              <View style={styles.traderActions}>
                {respondingTo === trader.swipeId ? (
                  <ActivityIndicator size="small" color="#e94560" />
                ) : (
                  <>
                    <TouchableOpacity
                      style={styles.acceptButton}
                      onPress={() => handleRespond(trader.swipeId, 'accept')}
                    >
                      <Text style={styles.acceptButtonText}>✓</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.declineButton}
                      onPress={() => handleRespond(trader.swipeId, 'decline')}
                    >
                      <Text style={styles.declineButtonText}>✕</Text>
                    </TouchableOpacity>
                  </>
                )}
              </View>
            </View>
          ))
        )}
      </View>

      {/* Recent matches */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Matches</Text>

        {recentMatches.length === 0 ? (
          <Text style={styles.emptyText}>No matches yet</Text>
        ) : (
          recentMatches.map((match) => (
            <View key={match.id} style={styles.matchRow}>
              <AvatarView uri={match.retailAvatarUrl} name={match.retailName} />

              <View style={styles.matchInfo}>
                <View style={styles.matchNameRow}>
                  <Text style={styles.matchName}>{match.retailName}</Text>
                  {match.hasActiveSubscription && (
                    <Badge label="Subscriber" variant="active" />
                  )}
                </View>
                {match.lastMessage ? (
                  <Text style={styles.matchLastMessage} numberOfLines={1}>
                    {match.lastMessage}
                  </Text>
                ) : (
                  <Text style={styles.matchNoMessage}>No messages yet</Text>
                )}
              </View>

              <Text style={styles.matchTime}>
                {new Date(match.matchedAt).toLocaleDateString()}
              </Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666666',
  },
  errorIcon: {
    fontSize: 40,
    marginBottom: 8,
  },
  errorText: {
    fontSize: 16,
    color: '#666666',
    marginBottom: 12,
  },
  retryButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#e94560',
    borderRadius: 10,
  },
  retryText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  welcomeSection: {
    backgroundColor: '#1a1a2e',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
  },
  welcomeText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#ffffff',
    marginBottom: 4,
  },
  welcomeSubtext: {
    fontSize: 13,
    color: '#888888',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 12,
    gap: 10,
    backgroundColor: '#1a1a2e',
    paddingBottom: 20,
  },
  statBlock: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
  },
  statBlockValue: {
    fontSize: 26,
    fontWeight: '900',
    color: '#ffffff',
    marginBottom: 2,
  },
  statBlockSub: {
    fontSize: 11,
    color: '#10b981',
    fontWeight: '600',
    marginBottom: 2,
  },
  statBlockLabel: {
    fontSize: 11,
    color: '#888888',
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  section: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1a1a2e',
    marginBottom: 14,
  },
  countBadge: {
    backgroundColor: '#e94560',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
    marginBottom: 14,
  },
  countBadgeText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  emptyText: {
    fontSize: 13,
    color: '#aaaaaa',
    textAlign: 'center',
    paddingVertical: 12,
  },
  traderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
    gap: 10,
  },
  rowAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  rowAvatarPlaceholder: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1a1a2e',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowAvatarInitial: {
    fontSize: 18,
    fontWeight: '700',
    color: '#e94560',
  },
  traderInfo: {
    flex: 1,
  },
  traderName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1a1a2e',
    marginBottom: 4,
  },
  traderMarkets: {
    flexDirection: 'row',
    gap: 4,
    flexWrap: 'wrap',
  },
  marketChip: {
    backgroundColor: '#f0f4ff',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  marketChipText: {
    fontSize: 10,
    color: '#3b82f6',
    fontWeight: '600',
  },
  traderActions: {
    flexDirection: 'row',
    gap: 8,
  },
  acceptButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#10b981',
    alignItems: 'center',
    justifyContent: 'center',
  },
  acceptButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  declineButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#e94560',
    alignItems: 'center',
    justifyContent: 'center',
  },
  declineButtonText: {
    color: '#e94560',
    fontSize: 14,
    fontWeight: '700',
  },
  matchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
    gap: 10,
  },
  matchInfo: {
    flex: 1,
  },
  matchNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  matchName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  matchLastMessage: {
    fontSize: 12,
    color: '#888888',
  },
  matchNoMessage: {
    fontSize: 12,
    color: '#cccccc',
    fontStyle: 'italic',
  },
  matchTime: {
    fontSize: 11,
    color: '#aaaaaa',
  },
});
