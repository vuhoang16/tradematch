import { useQuery } from '@tanstack/react-query';
import api from '../lib/api';
import { QUERY_KEYS } from '../constants';

export interface ExpertProfile {
  id: string;
  userId: string;
  displayName: string;
  avatarUrl?: string;
  isVerified: boolean;
  headline: string;
  bio?: string;
  markets: string[];
  serviceType: 'signals' | 'mentoring' | 'analysis' | 'education';
  startingPrice: number;
  currency: string;
  winRate?: number;
  totalReturnPercent?: number;
  yearsExperience?: number;
  subscriberCount?: number;
  rating?: number;
}

interface DiscoveryQueueResponse {
  experts: ExpertProfile[];
  hasMore: boolean;
}

async function fetchDiscoveryQueue(): Promise<ExpertProfile[]> {
  const response = await api.get<DiscoveryQueueResponse>('/discovery/queue');
  return response.data.experts;
}

export function useDiscoveryQueue() {
  return useQuery({
    queryKey: QUERY_KEYS.DISCOVERY_QUEUE,
    queryFn: fetchDiscoveryQueue,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    retry: 2,
  });
}
