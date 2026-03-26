import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';
import { QUERY_KEYS } from '../constants';

export interface ChatMessage {
  id: string;
  matchId: string;
  senderId: string;
  senderName: string;
  senderAvatarUrl?: string;
  text: string;
  createdAt: string;
  readAt?: string;
}

interface MessagesPage {
  messages: ChatMessage[];
  nextCursor?: string;
  hasMore: boolean;
}

interface SendMessagePayload {
  text: string;
}

const PAGE_SIZE = 30;

async function fetchMessages(
  matchId: string,
  cursor?: string,
): Promise<MessagesPage> {
  const params: Record<string, string | number> = { limit: PAGE_SIZE };
  if (cursor) params.cursor = cursor;

  const response = await api.get<MessagesPage>(
    `/matches/${matchId}/messages`,
    { params },
  );
  return response.data;
}

async function sendMessage(
  matchId: string,
  payload: SendMessagePayload,
): Promise<ChatMessage> {
  const response = await api.post<{ message: ChatMessage }>(
    `/matches/${matchId}/messages`,
    payload,
  );
  return response.data.message;
}

export function useMessages(matchId: string) {
  return useInfiniteQuery({
    queryKey: QUERY_KEYS.MESSAGES(matchId),
    queryFn: ({ pageParam }) =>
      fetchMessages(matchId, pageParam as string | undefined),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? lastPage.nextCursor : undefined,
    staleTime: 60 * 1000, // 1 minute
    gcTime: 5 * 60 * 1000,
  });
}

export function useSendMessage(matchId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: SendMessagePayload) => sendMessage(matchId, payload),
    onSuccess: (newMessage) => {
      // Optimistically update the messages cache
      queryClient.setQueryData(
        QUERY_KEYS.MESSAGES(matchId),
        (old: { pages: MessagesPage[]; pageParams: unknown[] } | undefined) => {
          if (!old) return old;
          const firstPage = old.pages[0];
          if (!firstPage) return old;

          return {
            ...old,
            pages: [
              {
                ...firstPage,
                messages: [newMessage, ...firstPage.messages],
              },
              ...old.pages.slice(1),
            ],
          };
        },
      );
    },
  });
}
