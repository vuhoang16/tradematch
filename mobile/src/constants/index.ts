export const API_BASE_URL = 'http://localhost:3000/api/v1';

export const STRIPE_PUBLISHABLE_KEY = 'pk_test_placeholder';

export const SOCKET_URL = 'http://localhost:3000';

export const TOKEN_KEYS = {
  ACCESS_TOKEN: 'tradematch_access_token',
  REFRESH_TOKEN: 'tradematch_refresh_token',
} as const;

export const QUERY_KEYS = {
  MATCHES: ['matches'],
  DISCOVERY_QUEUE: ['discovery', 'queue'],
  MESSAGES: (matchId: string) => ['messages', matchId],
  PROFILE: ['profile'],
  DASHBOARD: ['dashboard'],
  INTERESTED: ['discovery', 'interested'],
} as const;

export const USER_ROLES = {
  EXPERT: 'expert',
  RETAIL: 'retail',
} as const;

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];
