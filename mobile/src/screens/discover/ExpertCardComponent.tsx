import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { ExpertProfile } from '../../hooks/useDiscoveryQueue';
import Badge from '../../components/ui/Badge';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
export const CARD_WIDTH = SCREEN_WIDTH - 32;
export const CARD_HEIGHT = CARD_WIDTH * 1.4;

interface ExpertCardProps {
  expert: ExpertProfile;
}

function formatCurrency(amount: number, currency: string): string {
  return `${currency === 'USD' ? '$' : currency}${amount.toLocaleString()}`;
}

function formatServiceType(type: ExpertProfile['serviceType']): string {
  const labels: Record<ExpertProfile['serviceType'], string> = {
    signals: 'Trade Signals',
    mentoring: 'Mentoring',
    analysis: 'Market Analysis',
    education: 'Education',
  };
  return labels[type] ?? type;
}

function formatStat(value: number | undefined, suffix: string): string {
  if (value === undefined) return 'N/A';
  return `${value}${suffix}`;
}

export default function ExpertCardComponent({ expert }: ExpertCardProps) {
  return (
    <View style={styles.card}>
      {/* Avatar / Photo area */}
      <View style={styles.imageContainer}>
        {expert.avatarUrl ? (
          <Image
            source={{ uri: expert.avatarUrl }}
            style={styles.avatar}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.avatarInitial}>
              {expert.displayName.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}

        {/* Gradient overlay */}
        <View style={styles.gradient} />

        {/* Top badges */}
        <View style={styles.topBadges}>
          {expert.isVerified && (
            <Badge label="Verified" variant="verified" icon="✓" />
          )}
          {expert.subscriberCount !== undefined && expert.subscriberCount > 100 && (
            <Badge label="Popular" variant="premium" icon="★" />
          )}
        </View>
      </View>

      {/* Content area */}
      <View style={styles.content}>
        {/* Name & headline */}
        <View style={styles.nameRow}>
          <Text style={styles.name} numberOfLines={1}>
            {expert.displayName}
          </Text>
          {expert.isVerified && (
            <Text style={styles.verifiedIcon}>✓</Text>
          )}
        </View>
        <Text style={styles.headline} numberOfLines={2}>
          {expert.headline}
        </Text>

        {/* Key stat */}
        <View style={styles.headlineStat}>
          {expert.winRate !== undefined && (
            <View style={styles.statPill}>
              <Text style={styles.statValue}>
                {formatStat(expert.winRate, '% win rate')}
              </Text>
            </View>
          )}
          {expert.totalReturnPercent !== undefined && (
            <View style={styles.statPill}>
              <Text style={styles.statValue}>
                {expert.totalReturnPercent >= 0 ? '+' : ''}
                {formatStat(expert.totalReturnPercent, '% return')}
              </Text>
            </View>
          )}
        </View>

        {/* Markets */}
        <View style={styles.marketsRow}>
          {expert.markets.slice(0, 4).map((market) => (
            <View key={market} style={styles.marketTag}>
              <Text style={styles.marketTagText}>{market}</Text>
            </View>
          ))}
          {expert.markets.length > 4 && (
            <View style={styles.marketTag}>
              <Text style={styles.marketTagText}>
                +{expert.markets.length - 4}
              </Text>
            </View>
          )}
        </View>

        {/* Footer: service type + price */}
        <View style={styles.footer}>
          <View>
            <Text style={styles.serviceTypeLabel}>Service</Text>
            <Text style={styles.serviceType}>
              {formatServiceType(expert.serviceType)}
            </Text>
          </View>
          <View style={styles.priceContainer}>
            <Text style={styles.priceLabel}>From</Text>
            <Text style={styles.price}>
              {formatCurrency(expert.startingPrice, expert.currency)}
              <Text style={styles.priceSuffix}>/mo</Text>
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 24,
    backgroundColor: '#ffffff',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 10,
    overflow: 'hidden',
  },
  imageContainer: {
    height: CARD_HEIGHT * 0.55,
    position: 'relative',
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  avatarPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#1a1a2e',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    fontSize: 72,
    fontWeight: '800',
    color: '#e94560',
  },
  gradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  topBadges: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    gap: 6,
  },
  content: {
    flex: 1,
    padding: 16,
    justifyContent: 'space-between',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  name: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1a1a2e',
    flex: 1,
  },
  verifiedIcon: {
    fontSize: 16,
    color: '#10b981',
    fontWeight: '700',
  },
  headline: {
    fontSize: 13,
    color: '#666666',
    lineHeight: 18,
    marginBottom: 8,
  },
  headlineStat: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  statPill: {
    backgroundColor: 'rgba(233,69,96,0.1)',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  statValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#e94560',
  },
  marketsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
  },
  marketTag: {
    backgroundColor: '#f0f4ff',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  marketTagText: {
    fontSize: 11,
    color: '#3b82f6',
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  serviceTypeLabel: {
    fontSize: 10,
    color: '#aaaaaa',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  serviceType: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1a1a2e',
  },
  priceContainer: {
    alignItems: 'flex-end',
  },
  priceLabel: {
    fontSize: 10,
    color: '#aaaaaa',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  price: {
    fontSize: 18,
    fontWeight: '800',
    color: '#e94560',
  },
  priceSuffix: {
    fontSize: 12,
    fontWeight: '500',
    color: '#aaaaaa',
  },
});
