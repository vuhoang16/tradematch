import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { GiftedChat, IMessage, Send, SendProps, Bubble, BubbleProps } from 'react-native-gifted-chat';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { MatchesStackParamList } from '../../navigation/MainNavigator';
import { useAuthStore } from '../../store/authStore';
import { useMatchStore } from '../../store/matchStore';
import { useMessages, useSendMessage, ChatMessage } from '../../hooks/useMessages';
import { useSocketEvent, useSocketRoom } from '../../lib/socket';
import { useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '../../constants';
import Badge from '../../components/ui/Badge';

type ChatScreenNavigationProp = StackNavigationProp<MatchesStackParamList, 'Chat'>;
type ChatScreenRouteProp = RouteProp<MatchesStackParamList, 'Chat'>;

interface Props {
  navigation: ChatScreenNavigationProp;
  route: ChatScreenRouteProp;
}

function toGiftedMessage(msg: ChatMessage): IMessage {
  return {
    _id: msg.id,
    text: msg.text,
    createdAt: new Date(msg.createdAt),
    user: {
      _id: msg.senderId,
      name: msg.senderName,
      avatar: msg.senderAvatarUrl,
    },
  };
}

export default function ChatScreen({ navigation, route }: Props) {
  const { matchId, hasActiveSubscription } = route.params;
  const user = useAuthStore((s) => s.user);
  const { clearUnread, updateMatch } = useMatchStore();
  const queryClient = useQueryClient();

  const [localMessages, setLocalMessages] = useState<IMessage[]>([]);

  const {
    data,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useMessages(matchId);

  const sendMessageMutation = useSendMessage(matchId);

  // Join socket room for real-time
  useSocketRoom(matchId);

  // Clear unread count when entering chat
  useEffect(() => {
    clearUnread(matchId);
  }, [matchId, clearUnread]);

  // Flatten paginated messages
  const serverMessages = useMemo<IMessage[]>(() => {
    if (!data) return [];
    const allMessages = data.pages.flatMap((page) => page.messages);
    return allMessages.map(toGiftedMessage);
  }, [data]);

  // Merge local and server messages
  const messages = useMemo<IMessage[]>(() => {
    const allIds = new Set(serverMessages.map((m) => m._id));
    const uniqueLocal = localMessages.filter((m) => !allIds.has(m._id));
    return [...uniqueLocal, ...serverMessages];
  }, [serverMessages, localMessages]);

  // Listen for real-time new messages
  useSocketEvent<ChatMessage>('new_message', useCallback((newMsg) => {
    if (newMsg.matchId !== matchId) return;
    if (newMsg.senderId === user?.id) return; // Already shown via send

    const giftedMsg = toGiftedMessage(newMsg);
    setLocalMessages((prev) => GiftedChat.append(prev, [giftedMsg]));

    // Update match list preview
    updateMatch(matchId, {
      lastMessage: newMsg.text,
      lastMessageAt: newMsg.createdAt,
    });

    // Invalidate query to keep server state in sync
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.MESSAGES(matchId) });
  }, [matchId, user?.id, updateMatch, queryClient]));

  // Set up header with subscription badge and services button
  useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={styles.headerRight}>
          {hasActiveSubscription && (
            <Badge label="Subscriber" variant="active" style={styles.headerBadge} />
          )}
          <TouchableOpacity
            style={styles.servicesButton}
            onPress={() => Alert.alert('Services', 'Expert services view coming soon.')}
          >
            <Text style={styles.servicesButtonText}>Services</Text>
          </TouchableOpacity>
        </View>
      ),
    });
  }, [navigation, hasActiveSubscription]);

  const onSend = useCallback(
    async (newMessages: IMessage[] = []) => {
      const [msg] = newMessages;
      if (!msg) return;

      // Optimistic update
      setLocalMessages((prev) => GiftedChat.append(prev, newMessages));

      try {
        await sendMessageMutation.mutateAsync({ text: msg.text as string });

        // Update match preview
        updateMatch(matchId, {
          lastMessage: msg.text as string,
          lastMessageAt: new Date().toISOString(),
        });

        // Remove from local after server confirms (server messages take over)
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.MESSAGES(matchId) });
      } catch {
        Alert.alert('Error', 'Failed to send message. Please try again.');
        // Remove optimistic message
        setLocalMessages((prev) => prev.filter((m) => m._id !== msg._id));
      }
    },
    [sendMessageMutation, matchId, updateMatch, queryClient],
  );

  function renderSend(props: SendProps<IMessage>) {
    return (
      <Send {...props} containerStyle={styles.sendContainer}>
        <View style={styles.sendButton}>
          <Text style={styles.sendIcon}>➤</Text>
        </View>
      </Send>
    );
  }

  function renderBubble(props: BubbleProps<IMessage>) {
    return (
      <Bubble
        {...props}
        wrapperStyle={{
          right: {
            backgroundColor: '#e94560',
          },
          left: {
            backgroundColor: '#f0f0f0',
          },
        }}
        textStyle={{
          right: { color: '#ffffff' },
          left: { color: '#1a1a2e' },
        }}
      />
    );
  }

  function renderLoadEarlier() {
    if (!hasNextPage) return null;
    return (
      <TouchableOpacity style={styles.loadEarlierButton} onPress={() => fetchNextPage()}>
        {isFetchingNextPage ? (
          <ActivityIndicator size="small" color="#e94560" />
        ) : (
          <Text style={styles.loadEarlierText}>Load earlier messages</Text>
        )}
      </TouchableOpacity>
    );
  }

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#e94560" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <GiftedChat
        messages={messages}
        onSend={onSend}
        user={{
          _id: user?.id ?? '',
          name: user?.displayName ?? '',
        }}
        renderSend={renderSend}
        renderBubble={renderBubble}
        renderLoadEarlier={renderLoadEarlier}
        loadEarlier={!!hasNextPage}
        onLoadEarlier={() => fetchNextPage()}
        alwaysShowSend
        scrollToBottom
        isKeyboardInternallyHandled={Platform.OS === 'ios'}
        keyboardShouldPersistTaps="handled"
        placeholder="Type a message..."
        textInputStyle={styles.textInput}
        listViewProps={{
          showsVerticalScrollIndicator: false,
        }}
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
    backgroundColor: '#ffffff',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
    gap: 8,
  },
  headerBadge: {
    alignSelf: 'center',
  },
  servicesButton: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: 'rgba(233,69,96,0.15)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(233,69,96,0.3)',
  },
  servicesButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#e94560',
  },
  sendContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
    marginBottom: 5,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#e94560',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendIcon: {
    fontSize: 16,
    color: '#ffffff',
  },
  textInput: {
    color: '#1a1a2e',
    fontSize: 15,
  },
  loadEarlierButton: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  loadEarlierText: {
    color: '#e94560',
    fontSize: 13,
    fontWeight: '600',
  },
});
