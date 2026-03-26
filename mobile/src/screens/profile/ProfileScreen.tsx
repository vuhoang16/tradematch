import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
  Switch,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../../store/authStore';
import { USER_ROLES } from '../../constants';
import api from '../../lib/api';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';

interface ExpertProfileData {
  winRate?: number;
  totalReturnPercent?: number;
  subscriberCount?: number;
  mrr?: number;
  isLive: boolean;
  kycStatus: 'pending' | 'approved' | 'rejected';
  services: Array<{
    id: string;
    name: string;
    price: number;
    currency: string;
    subscribers: number;
  }>;
  markets: string[];
  rating?: number;
}

interface RetailProfileData {
  preferences: {
    markets: string[];
    serviceTypes: string[];
    maxBudget?: number;
  };
  activeSubscriptions: Array<{
    id: string;
    expertName: string;
    serviceName: string;
    price: number;
    renewsAt: string;
  }>;
}

async function fetchProfile(): Promise<ExpertProfileData | RetailProfileData> {
  const response = await api.get('/profile/me');
  return response.data;
}

function StatCard({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <View style={styles.statCard}>
      <Text style={[styles.statValue, color ? { color } : null]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function ExpertProfile({
  data,
  displayName,
  avatarUrl,
  onToggleLive,
  isTogglingLive,
}: {
  data: ExpertProfileData;
  displayName: string;
  avatarUrl?: string;
  onToggleLive: (value: boolean) => void;
  isTogglingLive: boolean;
}) {
  const kycVariant = data.kycStatus === 'approved'
    ? 'verified'
    : data.kycStatus === 'rejected'
    ? 'danger'
    : 'pending';

  return (
    <>
      {/* Stats */}
      <View style={styles.statsGrid}>
        <StatCard
          label="Win Rate"
          value={data.winRate !== undefined ? `${data.winRate}%` : 'N/A'}
          color="#10b981"
        />
        <StatCard
          label="Total Return"
          value={
            data.totalReturnPercent !== undefined
              ? `${data.totalReturnPercent >= 0 ? '+' : ''}${data.totalReturnPercent}%`
              : 'N/A'
          }
          color={
            data.totalReturnPercent !== undefined && data.totalReturnPercent >= 0
              ? '#10b981'
              : '#e94560'
          }
        />
        <StatCard
          label="Subscribers"
          value={String(data.subscriberCount ?? 0)}
        />
        <StatCard
          label="MRR"
          value={data.mrr !== undefined ? `$${data.mrr.toLocaleString()}` : '$0'}
          color="#e94560"
        />
      </View>

      {/* KYC Status */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Verification</Text>
        <View style={styles.kycRow}>
          <Badge
            label={`KYC: ${data.kycStatus.charAt(0).toUpperCase() + data.kycStatus.slice(1)}`}
            variant={kycVariant}
          />
          {data.kycStatus === 'pending' && (
            <Text style={styles.kycHint}>
              Submit documents to verify your identity
            </Text>
          )}
        </View>
      </View>

      {/* Go Live Toggle */}
      <View style={styles.section}>
        <View style={styles.toggleRow}>
          <View>
            <Text style={styles.toggleTitle}>Available for Matches</Text>
            <Text style={styles.toggleSubtitle}>
              {data.isLive
                ? 'You are visible in the discovery feed'
                : 'You are hidden from discovery'}
            </Text>
          </View>
          {isTogglingLive ? (
            <ActivityIndicator size="small" color="#e94560" />
          ) : (
            <Switch
              value={data.isLive}
              onValueChange={onToggleLive}
              trackColor={{ false: '#cccccc', true: '#e94560' }}
              thumbColor="#ffffff"
            />
          )}
        </View>
      </View>

      {/* Services */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>My Services</Text>
        {data.services.length === 0 ? (
          <Text style={styles.emptyText}>No services yet. Add your first service.</Text>
        ) : (
          data.services.map((service) => (
            <View key={service.id} style={styles.serviceCard}>
              <View>
                <Text style={styles.serviceName}>{service.name}</Text>
                <Text style={styles.serviceSubscribers}>
                  {service.subscribers} subscriber{service.subscribers !== 1 ? 's' : ''}
                </Text>
              </View>
              <Text style={styles.servicePrice}>
                ${service.price}
                <Text style={styles.servicePriceSuffix}>/mo</Text>
              </Text>
            </View>
          ))
        )}
        <TouchableOpacity style={styles.addServiceButton}>
          <Text style={styles.addServiceText}>+ Add Service</Text>
        </TouchableOpacity>
      </View>

      {/* Markets */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Markets</Text>
        <View style={styles.marketsRow}>
          {data.markets.map((market) => (
            <View key={market} style={styles.marketTag}>
              <Text style={styles.marketTagText}>{market}</Text>
            </View>
          ))}
        </View>
      </View>
    </>
  );
}

function RetailProfile({
  data,
}: {
  data: RetailProfileData;
}) {
  return (
    <>
      {/* Preferences */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>My Preferences</Text>
          <TouchableOpacity>
            <Text style={styles.editLink}>Edit</Text>
          </TouchableOpacity>
        </View>

        {data.preferences.markets.length > 0 && (
          <View style={styles.preferenceItem}>
            <Text style={styles.preferenceLabel}>Markets</Text>
            <View style={styles.marketsRow}>
              {data.preferences.markets.map((m) => (
                <View key={m} style={styles.marketTag}>
                  <Text style={styles.marketTagText}>{m}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {data.preferences.serviceTypes.length > 0 && (
          <View style={styles.preferenceItem}>
            <Text style={styles.preferenceLabel}>Service Types</Text>
            <View style={styles.marketsRow}>
              {data.preferences.serviceTypes.map((st) => (
                <View key={st} style={styles.marketTag}>
                  <Text style={styles.marketTagText}>{st}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {data.preferences.maxBudget !== undefined && (
          <View style={styles.preferenceItem}>
            <Text style={styles.preferenceLabel}>Max Budget</Text>
            <Text style={styles.preferenceValue}>
              ${data.preferences.maxBudget}/month
            </Text>
          </View>
        )}
      </View>

      {/* Active subscriptions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Active Subscriptions</Text>
        {data.activeSubscriptions.length === 0 ? (
          <Text style={styles.emptyText}>No active subscriptions</Text>
        ) : (
          data.activeSubscriptions.map((sub) => (
            <View key={sub.id} style={styles.subscriptionCard}>
              <View>
                <Text style={styles.subscriptionExpert}>{sub.expertName}</Text>
                <Text style={styles.subscriptionService}>{sub.serviceName}</Text>
                <Text style={styles.subscriptionRenews}>
                  Renews {new Date(sub.renewsAt).toLocaleDateString()}
                </Text>
              </View>
              <Text style={styles.subscriptionPrice}>${sub.price}/mo</Text>
            </View>
          ))
        )}
      </View>
    </>
  );
}

export default function ProfileScreen() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const isExpert = user?.role === USER_ROLES.EXPERT;
  const [isTogglingLive, setIsTogglingLive] = useState(false);

  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: QUERY_KEYS.PROFILE,
    queryFn: fetchProfile,
  });

  async function handleLogout() {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          try {
            await logout();
          } catch {
            // logout clears state regardless
          }
        },
      },
    ]);
  }

  async function handleToggleLive(value: boolean) {
    setIsTogglingLive(true);
    try {
      await api.patch('/profile/availability', { isLive: value });
      refetch();
    } catch {
      Alert.alert('Error', 'Failed to update availability.');
    } finally {
      setIsTogglingLive(false);
    }
  }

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
      {/* Profile header */}
      <View style={styles.profileHeader}>
        <View style={styles.avatarWrapper}>
          {user?.avatarUrl ? (
            <Image source={{ uri: user.avatarUrl }} style={styles.profileAvatar} />
          ) : (
            <View style={styles.profileAvatarPlaceholder}>
              <Text style={styles.profileAvatarInitial}>
                {user?.displayName?.charAt(0)?.toUpperCase() ?? '?'}
              </Text>
            </View>
          )}
          <TouchableOpacity style={styles.editAvatarButton}>
            <Text style={styles.editAvatarIcon}>✎</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.profileName}>{user?.displayName ?? 'User'}</Text>
        <Text style={styles.profileEmail}>{user?.email ?? ''}</Text>

        <View style={styles.roleBadgeRow}>
          <Badge
            label={isExpert ? 'Expert Trader' : 'Retail Trader'}
            variant={isExpert ? 'premium' : 'active'}
          />
        </View>
      </View>

      {/* Content */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#e94560" />
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Failed to load profile data</Text>
          <TouchableOpacity onPress={() => refetch()}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : isExpert && data ? (
        <ExpertProfile
          data={data as ExpertProfileData}
          displayName={user?.displayName ?? ''}
          avatarUrl={user?.avatarUrl}
          onToggleLive={handleToggleLive}
          isTogglingLive={isTogglingLive}
        />
      ) : data ? (
        <RetailProfile data={data as RetailProfileData} />
      ) : null}

      {/* Logout */}
      <View style={styles.logoutSection}>
        <Button
          title="Sign Out"
          onPress={handleLogout}
          variant="danger"
        />
      </View>
    </ScrollView>
  );
}

const QUERY_KEYS = {
  PROFILE: ['profile'],
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  profileHeader: {
    backgroundColor: '#1a1a2e',
    alignItems: 'center',
    paddingTop: 32,
    paddingBottom: 28,
    paddingHorizontal: 24,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 12,
  },
  profileAvatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 3,
    borderColor: '#e94560',
  },
  profileAvatarPlaceholder: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#16213e',
    borderWidth: 3,
    borderColor: '#e94560',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileAvatarInitial: {
    fontSize: 36,
    fontWeight: '800',
    color: '#e94560',
  },
  editAvatarButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#e94560',
    alignItems: 'center',
    justifyContent: 'center',
  },
  editAvatarIcon: {
    fontSize: 12,
    color: '#ffffff',
  },
  profileName: {
    fontSize: 22,
    fontWeight: '800',
    color: '#ffffff',
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 13,
    color: '#888888',
    marginBottom: 12,
  },
  roleBadgeRow: {
    flexDirection: 'row',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 10,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1a1a2e',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#888888',
    fontWeight: '500',
  },
  section: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginBottom: 12,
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
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1a1a2e',
    marginBottom: 12,
  },
  kycRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  kycHint: {
    fontSize: 12,
    color: '#888888',
    flex: 1,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  toggleTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1a1a2e',
    marginBottom: 2,
  },
  toggleSubtitle: {
    fontSize: 12,
    color: '#888888',
  },
  serviceCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  serviceName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  serviceSubscribers: {
    fontSize: 12,
    color: '#888888',
    marginTop: 2,
  },
  servicePrice: {
    fontSize: 16,
    fontWeight: '800',
    color: '#e94560',
  },
  servicePriceSuffix: {
    fontSize: 11,
    fontWeight: '400',
    color: '#aaaaaa',
  },
  addServiceButton: {
    marginTop: 12,
    paddingVertical: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e94560',
    borderRadius: 8,
    borderStyle: 'dashed',
  },
  addServiceText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#e94560',
  },
  marketsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  marketTag: {
    backgroundColor: '#f0f4ff',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  marketTagText: {
    fontSize: 12,
    color: '#3b82f6',
    fontWeight: '600',
  },
  editLink: {
    fontSize: 13,
    color: '#e94560',
    fontWeight: '600',
  },
  preferenceItem: {
    marginBottom: 12,
  },
  preferenceLabel: {
    fontSize: 12,
    color: '#888888',
    fontWeight: '500',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  preferenceValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1a1a2e',
  },
  subscriptionCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  subscriptionExpert: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  subscriptionService: {
    fontSize: 13,
    color: '#666666',
    marginTop: 2,
  },
  subscriptionRenews: {
    fontSize: 11,
    color: '#aaaaaa',
    marginTop: 2,
  },
  subscriptionPrice: {
    fontSize: 16,
    fontWeight: '800',
    color: '#e94560',
  },
  emptyText: {
    fontSize: 13,
    color: '#aaaaaa',
    textAlign: 'center',
    paddingVertical: 12,
  },
  loadingContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  errorContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  errorText: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 8,
  },
  retryText: {
    fontSize: 14,
    color: '#e94560',
    fontWeight: '600',
  },
  logoutSection: {
    paddingHorizontal: 16,
    marginTop: 8,
  },
});
