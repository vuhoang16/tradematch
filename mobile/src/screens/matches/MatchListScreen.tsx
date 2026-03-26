import React, { useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { MatchesStackParamList } from '../../navigation/MainNavigator';
import { useMatches } from '../../hooks/useMatches';
import { useMatchStore, Match } from '../../store/matchStore';
import { useAuthStore } from '../../store/authStore';
import { USER_ROLES } from '../../constants';

type MatchListScreenNavigationProp = StackNavigationProp<MatchesStackParamList, 'MatchList'>;

interface Props {
  navigation: MatchListScreenNavigationProp;
}

function formatTime(dateStr?: string): string {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const hours = diff / (1000 * 60 * 60);

  if (hours < 1) {
    const mins = Math.floor(diff / (1000 * 60));
    return `${mins}m ago`;
  }
  if (hours < 24) {
    return `${Math.floor(hours)}h ago`;
  }
  if (hours < 48) {
    return 'Yesterday';
  }
  return date.toLocaleDateString();
}

function AvatarView({ uri, name }: { uri?: string; name: string }) {
  if (uri) {
    return <Image source={{ uri }} style={styles.avatar} />;
  }
  return (
    <View style={styles.avatarPlaceholder}>
      <Text style={styles.avatarInitial}>{name.charAt(0).toUpperCase()}</Text>
    </View>
  );
}

function MatchRow({
  match,
  unreadCount,
  isExpert,
  onPress,
}: {
  match: Match;
  unreadCount: number;
  isExpert: boolean;
  onPress: () => void;
}) {
  const otherName = isExpert ? match.retailName : match.expertName;
  const otherAvatarUrl = isExpert ? match.retailAvatarUrl : match.expertAvatarUrl;

  return (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.avatarContainer}>
        <AvatarView uri={otherAvatarUrl} name={otherName} />
        {match.hasActiveSubscription && (
          <View style={styles.activeDot} />
        )}
      </View>

      <View style={styles.rowContent}>
        <View style={styles.rowHeader}>
          <Text style={styles.matchName} numberOfLines={1}>
            {otherName}
          </Text>
          <Text style={styles.timeText}>{formatTime(match.lastMessageAt)}</Text>
        </View>

        <View style={styles.rowFooter}>
          <Text
            style={[styles.lastMessage, unreadCount > 0 && styles.lastMessageUnread]}
            numberOfLines={1}
          >
            {match.lastMessage ?? 'Start a conversation'}
          </Text>
          {unreadCount > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadCount}>
                {unreadCount > 99 ? '99+' : unreadCount}
              </Text>
            </View>
          )}
        </View>

        {match.hasActiveSubscription && (
          <Text style={styles.subscriptionLabel}>Active Subscriber</Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

export default function MatchListScreen({ navigation }: Props) {
  const user = useAuthStore((s) => s.user);
  const isExpert = user?.role === USER_ROLES.EXPERT;

  const { data: matches, isLoading, error, refetch, isRefetching } = useMatches();
  const { setMatches, unreadCounts } = useMatchStore();

  useEffect(() => {
    if (matches) {
      setMatches(matches);
    }
  }, [matches, setMatches]);

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#e94560" />
        <Text style={styles.loadingText}>Loading matches...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorIcon}>⚠️</Text>
        <Text style={styles.errorText}>Failed to load matches</Text>
        <TouchableOpacity onPress={() => refetch()} style={styles.retryButton}>
          <Text style={styles.retryText}>Try again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!matches || matches.length === 0) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyIcon}>💬</Text>
        <Text style={styles.emptyTitle}>No matches yet</Text>
        <Text style={styles.emptyText}>
          {isExpert
            ? 'Retail traders will appear here when they match with you.'
            : 'Start swiping to find your perfect trading expert!'}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={matches}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <MatchRow
            match={item}
            unreadCount={unreadCounts[item.id] ?? 0}
            isExpert={isExpert}
            onPress={() =>
              navigation.navigate('Chat', {
                matchId: item.id,
                matchName: isExpert ? item.retailName : item.expertName,
                hasActiveSubscription: item.hasActiveSubscription,
              })
            }
          />
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            tintColor="#e94560"
          />
        }
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    backgroundColor: '#ffffff',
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
  emptyIcon: {
    fontSize: 56,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1a1a2e',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#888888',
    textAlign: 'center',
    lineHeight: 20,
  },
  listContent: {
    paddingVertical: 8,
  },
  row: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 14,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
  },
  avatarPlaceholder: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#1a1a2e',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    fontSize: 22,
    fontWeight: '700',
    color: '#e94560',
  },
  activeDot: {
    position: 'absolute',
    bottom: 1,
    right: 1,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#10b981',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  rowContent: {
    flex: 1,
  },
  rowHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  matchName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a2e',
    flex: 1,
    marginRight: 8,
  },
  timeText: {
    fontSize: 12,
    color: '#aaaaaa',
  },
  rowFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lastMessage: {
    fontSize: 13,
    color: '#888888',
    flex: 1,
    marginRight: 8,
  },
  lastMessageUnread: {
    color: '#1a1a2e',
    fontWeight: '600',
  },
  unreadBadge: {
    backgroundColor: '#e94560',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  unreadCount: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  subscriptionLabel: {
    fontSize: 11,
    color: '#3b82f6',
    fontWeight: '600',
    marginTop: 3,
  },
  separator: {
    height: 1,
    backgroundColor: '#f5f5f5',
    marginLeft: 84,
  },
});
