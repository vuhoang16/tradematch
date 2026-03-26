import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { useAuthStore } from '../store/authStore';
import { useMatchStore } from '../store/matchStore';
import { USER_ROLES } from '../constants';

// Screens
import DiscoverScreen from '../screens/discover/DiscoverScreen';
import MatchListScreen from '../screens/matches/MatchListScreen';
import ChatScreen from '../screens/matches/ChatScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import DashboardScreen from '../screens/dashboard/DashboardScreen';

// Param lists
export type DiscoverStackParamList = {
  Discover: undefined;
};

export type MatchesStackParamList = {
  MatchList: undefined;
  Chat: { matchId: string; matchName: string; hasActiveSubscription?: boolean };
};

export type ProfileStackParamList = {
  Profile: undefined;
};

export type DashboardStackParamList = {
  Dashboard: undefined;
};

export type MainTabParamList = {
  DiscoverTab: undefined;
  MatchesTab: undefined;
  ProfileTab: undefined;
  DashboardTab: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

// Stack navigators
const DiscoverStack = createStackNavigator<DiscoverStackParamList>();
const MatchesStack = createStackNavigator<MatchesStackParamList>();
const ProfileStack = createStackNavigator<ProfileStackParamList>();
const DashboardStack = createStackNavigator<DashboardStackParamList>();

const defaultStackOptions = {
  headerStyle: {
    backgroundColor: '#1a1a2e',
    shadowColor: 'transparent',
    elevation: 0,
  },
  headerTintColor: '#ffffff',
  headerTitleStyle: {
    fontWeight: '600' as const,
  },
  cardStyle: {
    backgroundColor: '#f5f5f5',
  },
};

function DiscoverStackNavigator() {
  return (
    <DiscoverStack.Navigator screenOptions={defaultStackOptions}>
      <DiscoverStack.Screen
        name="Discover"
        component={DiscoverScreen}
        options={{ title: 'Find Experts' }}
      />
    </DiscoverStack.Navigator>
  );
}

function MatchesStackNavigator() {
  return (
    <MatchesStack.Navigator screenOptions={defaultStackOptions}>
      <MatchesStack.Screen
        name="MatchList"
        component={MatchListScreen}
        options={{ title: 'Matches' }}
      />
      <MatchesStack.Screen
        name="Chat"
        component={ChatScreen}
        options={({ route }) => ({
          title: route.params.matchName,
        })}
      />
    </MatchesStack.Navigator>
  );
}

function ProfileStackNavigator() {
  return (
    <ProfileStack.Navigator screenOptions={defaultStackOptions}>
      <ProfileStack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: 'My Profile' }}
      />
    </ProfileStack.Navigator>
  );
}

function DashboardStackNavigator() {
  return (
    <DashboardStack.Navigator screenOptions={defaultStackOptions}>
      <DashboardStack.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{ title: 'Expert Dashboard' }}
      />
    </DashboardStack.Navigator>
  );
}

// Tab bar icon component
function TabIcon({ name, focused }: { name: string; focused: boolean }) {
  const icons: Record<string, string> = {
    Discover: '🔍',
    Matches: '💬',
    Profile: '👤',
    Dashboard: '📊',
  };
  return (
    <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.5 }}>
      {icons[name] ?? '•'}
    </Text>
  );
}

// Badge overlay for unread counts
function UnreadBadge({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <View style={styles.badge}>
      <Text style={styles.badgeText}>{count > 99 ? '99+' : count}</Text>
    </View>
  );
}

export default function MainNavigator() {
  const user = useAuthStore((s) => s.user);
  const getTotalUnread = useMatchStore((s) => s.getTotalUnread);
  const isExpert = user?.role === USER_ROLES.EXPERT;
  const totalUnread = getTotalUnread();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: '#e94560',
        tabBarInactiveTintColor: '#888888',
        tabBarLabelStyle: styles.tabBarLabel,
      }}
    >
      {isExpert ? (
        <Tab.Screen
          name="DashboardTab"
          component={DashboardStackNavigator}
          options={{
            tabBarLabel: 'Dashboard',
            tabBarIcon: ({ focused }) => (
              <TabIcon name="Dashboard" focused={focused} />
            ),
          }}
        />
      ) : (
        <Tab.Screen
          name="DiscoverTab"
          component={DiscoverStackNavigator}
          options={{
            tabBarLabel: 'Discover',
            tabBarIcon: ({ focused }) => (
              <TabIcon name="Discover" focused={focused} />
            ),
          }}
        />
      )}

      <Tab.Screen
        name="MatchesTab"
        component={MatchesStackNavigator}
        options={{
          tabBarLabel: 'Matches',
          tabBarIcon: ({ focused }) => (
            <View>
              <TabIcon name="Matches" focused={focused} />
              <UnreadBadge count={totalUnread} />
            </View>
          ),
        }}
      />

      <Tab.Screen
        name="ProfileTab"
        component={ProfileStackNavigator}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ focused }) => (
            <TabIcon name="Profile" focused={focused} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#ffffff',
    borderTopColor: '#e0e0e0',
    borderTopWidth: 1,
    paddingTop: 4,
    paddingBottom: 6,
    height: 60,
  },
  tabBarLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -8,
    backgroundColor: '#e94560',
    borderRadius: 9,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '700',
  },
});
