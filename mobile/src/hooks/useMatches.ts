import { useQuery } from '@tanstack/react-query';
import api from '../lib/api';
import { QUERY_KEYS } from '../constants';
import { Match } from '../store/matchStore';

interface MatchesResponse {
  matches: Match[];
  total: number;
}

async function fetchMatches(): Promise<Match[]> {
  const response = await api.get<MatchesResponse>('/matches');
  return response.data.matches;
}

export function useMatches() {
  return useQuery({
    queryKey: QUERY_KEYS.MATCHES,
    queryFn: fetchMatches,
    staleTime: 30 * 1000, // 30 seconds
    gcTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
  });
}
