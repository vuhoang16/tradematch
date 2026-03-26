import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  PanResponder,
  Dimensions,
  Modal,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';
import { useDiscoveryQueue, ExpertProfile } from '../../hooks/useDiscoveryQueue';
import { QUERY_KEYS } from '../../constants';
import ExpertCardComponent, { CARD_WIDTH, CARD_HEIGHT } from './ExpertCardComponent';
import Button from '../../components/ui/Button';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.25;
const ROTATION_ANGLE = 15;

interface SwipePayload {
  expertId: string;
  direction: 'left' | 'right';
}

interface SwipeResponse {
  matched: boolean;
  matchId?: string;
}

async function postSwipe(payload: SwipePayload): Promise<SwipeResponse> {
  const response = await api.post<SwipeResponse>('/discovery/swipe', payload);
  return response.data;
}

function MatchModal({
  visible,
  expertName,
  onClose,
}: {
  visible: boolean;
  expertName: string;
  onClose: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.matchModal}>
          <Text style={styles.matchEmoji}>🎉</Text>
          <Text style={styles.matchTitle}>It's a Match!</Text>
          <Text style={styles.matchSubtitle}>
            You and <Text style={styles.matchName}>{expertName}</Text> have
            matched! Start a conversation to begin your trading journey.
          </Text>
          <Button
            title="Say Hello 👋"
            onPress={onClose}
            variant="primary"
            style={styles.matchButton}
          />
          <TouchableOpacity onPress={onClose} style={styles.matchSkipButton}>
            <Text style={styles.matchSkipText}>Keep Swiping</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

export default function DiscoverScreen() {
  const queryClient = useQueryClient();
  const { data: experts, isLoading, error, refetch } = useDiscoveryQueue();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [matchedExpert, setMatchedExpert] = useState<ExpertProfile | null>(null);
  const [showMatchModal, setShowMatchModal] = useState(false);

  const position = useRef(new Animated.ValueXY()).current;
  const rotation = position.x.interpolate({
    inputRange: [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
    outputRange: [`-${ROTATION_ANGLE}deg`, '0deg', `${ROTATION_ANGLE}deg`],
    extrapolate: 'clamp',
  });

  const likeOpacity = position.x.interpolate({
    inputRange: [0, SWIPE_THRESHOLD],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const nopeOpacity = position.x.interpolate({
    inputRange: [-SWIPE_THRESHOLD, 0],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const swipeMutation = useMutation({
    mutationFn: postSwipe,
    onSuccess: (data, variables) => {
      if (data.matched) {
        const expert = experts?.find((e) => e.id === variables.expertId);
        if (expert) {
          setMatchedExpert(expert);
          setShowMatchModal(true);
          // Invalidate matches list so it refreshes
          queryClient.invalidateQueries({ queryKey: QUERY_KEYS.MATCHES });
        }
      }
    },
    onError: () => {
      Alert.alert('Error', 'Failed to record swipe. Please try again.');
    },
  });

  const advanceCard = useCallback(() => {
    setCurrentIndex((i) => i + 1);
    position.setValue({ x: 0, y: 0 });
  }, [position]);

  const swipeCard = useCallback(
    (direction: 'left' | 'right') => {
      if (!experts || currentIndex >= experts.length) return;

      const expert = experts[currentIndex];
      const toValue = direction === 'right' ? SCREEN_WIDTH * 1.5 : -SCREEN_WIDTH * 1.5;

      Animated.timing(position, {
        toValue: { x: toValue, y: 0 },
        duration: 300,
        useNativeDriver: false,
      }).start(() => {
        swipeMutation.mutate({ expertId: expert.id, direction });
        advanceCard();
      });
    },
    [experts, currentIndex, position, swipeMutation, advanceCard],
  );

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gesture) => {
        position.setValue({ x: gesture.dx, y: gesture.dy });
      },
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dx > SWIPE_THRESHOLD) {
          swipeCard('right');
        } else if (gesture.dx < -SWIPE_THRESHOLD) {
          swipeCard('left');
        } else {
          Animated.spring(position, {
            toValue: { x: 0, y: 0 },
            useNativeDriver: false,
          }).start();
        }
      },
    }),
  ).current;

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#e94560" />
        <Text style={styles.loadingText}>Finding experts for you...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorIcon}>⚠️</Text>
        <Text style={styles.errorText}>Failed to load discovery queue</Text>
        <Button title="Retry" onPress={() => refetch()} variant="outline" fullWidth={false} style={styles.retryButton} />
      </View>
    );
  }

  const hasCards = experts && currentIndex < experts.length;

  if (!hasCards) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyIcon}>🔍</Text>
        <Text style={styles.emptyTitle}>You've seen everyone!</Text>
        <Text style={styles.emptyText}>
          Check back later for new expert traders in your area of interest.
        </Text>
        <Button
          title="Refresh"
          onPress={() => {
            setCurrentIndex(0);
            refetch();
          }}
          variant="primary"
          fullWidth={false}
          style={styles.retryButton}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Card stack */}
      <View style={styles.cardStack}>
        {/* Render next card underneath (static) */}
        {experts[currentIndex + 1] && (
          <View style={[styles.cardWrapper, styles.cardBehind]}>
            <ExpertCardComponent expert={experts[currentIndex + 1]} />
          </View>
        )}

        {/* Render current card on top (animated) */}
        <Animated.View
          style={[
            styles.cardWrapper,
            {
              transform: [
                { translateX: position.x },
                { translateY: position.y },
                { rotate: rotation },
              ],
            },
          ]}
          {...panResponder.panHandlers}
        >
          {/* Like overlay */}
          <Animated.View
            style={[styles.overlayLabel, styles.likeLabel, { opacity: likeOpacity }]}
          >
            <Text style={styles.overlayLabelText}>LIKE</Text>
          </Animated.View>

          {/* Nope overlay */}
          <Animated.View
            style={[styles.overlayLabel, styles.nopeLabel, { opacity: nopeOpacity }]}
          >
            <Text style={styles.overlayLabelText}>NOPE</Text>
          </Animated.View>

          <ExpertCardComponent expert={experts[currentIndex]} />
        </Animated.View>
      </View>

      {/* Action buttons */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.actionButton, styles.nopeButton]}
          onPress={() => swipeCard('left')}
          disabled={swipeMutation.isPending}
        >
          <Text style={styles.actionButtonIcon}>✕</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.superlikeButton]}
          onPress={() => {}}
        >
          <Text style={styles.actionButtonIcon}>⭐</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.likeButton]}
          onPress={() => swipeCard('right')}
          disabled={swipeMutation.isPending}
        >
          <Text style={styles.actionButtonIcon}>♥</Text>
        </TouchableOpacity>
      </View>

      {/* Remaining count */}
      <Text style={styles.remainingText}>
        {experts.length - currentIndex} expert{experts.length - currentIndex !== 1 ? 's' : ''} remaining
      </Text>

      {/* Match modal */}
      <MatchModal
        visible={showMatchModal}
        expertName={matchedExpert?.displayName ?? ''}
        onClose={() => {
          setShowMatchModal(false);
          setMatchedExpert(null);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 15,
    color: '#666666',
  },
  errorIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  errorText: {
    fontSize: 16,
    color: '#666666',
    marginBottom: 16,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1a1a2e',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#888888',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  retryButton: {
    paddingHorizontal: 28,
  },
  cardStack: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    marginTop: 24,
    position: 'relative',
    alignItems: 'center',
  },
  cardWrapper: {
    position: 'absolute',
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
  },
  cardBehind: {
    transform: [{ scale: 0.96 }, { translateY: 8 }],
  },
  overlayLabel: {
    position: 'absolute',
    top: 20,
    zIndex: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 3,
  },
  likeLabel: {
    left: 16,
    borderColor: '#10b981',
    transform: [{ rotate: '-15deg' }],
  },
  nopeLabel: {
    right: 16,
    borderColor: '#e94560',
    transform: [{ rotate: '15deg' }],
  },
  overlayLabelText: {
    fontSize: 22,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: 2,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 28,
    gap: 20,
  },
  actionButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  nopeButton: {
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#e94560',
  },
  superlikeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#f59e0b',
  },
  likeButton: {
    backgroundColor: '#e94560',
  },
  actionButtonIcon: {
    fontSize: 22,
  },
  remainingText: {
    marginTop: 16,
    fontSize: 12,
    color: '#aaaaaa',
  },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  matchModal: {
    backgroundColor: '#1a1a2e',
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    width: '100%',
  },
  matchEmoji: {
    fontSize: 56,
    marginBottom: 12,
  },
  matchTitle: {
    fontSize: 32,
    fontWeight: '900',
    color: '#e94560',
    marginBottom: 12,
  },
  matchSubtitle: {
    fontSize: 15,
    color: '#aaaaaa',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 28,
  },
  matchName: {
    color: '#ffffff',
    fontWeight: '700',
  },
  matchButton: {
    marginBottom: 12,
  },
  matchSkipButton: {
    paddingVertical: 8,
  },
  matchSkipText: {
    fontSize: 14,
    color: '#666666',
  },
});
