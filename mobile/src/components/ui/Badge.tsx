import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  StyleProp,
  ViewStyle,
  TextStyle,
} from 'react-native';

type BadgeVariant = 'verified' | 'active' | 'pending' | 'danger' | 'neutral' | 'premium';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  icon?: string;
}

const variantMap: Record<BadgeVariant, { bg: string; text: string; border: string }> = {
  verified: {
    bg: 'rgba(16, 185, 129, 0.15)',
    text: '#10b981',
    border: 'rgba(16, 185, 129, 0.3)',
  },
  active: {
    bg: 'rgba(59, 130, 246, 0.15)',
    text: '#3b82f6',
    border: 'rgba(59, 130, 246, 0.3)',
  },
  pending: {
    bg: 'rgba(245, 158, 11, 0.15)',
    text: '#f59e0b',
    border: 'rgba(245, 158, 11, 0.3)',
  },
  danger: {
    bg: 'rgba(239, 68, 68, 0.15)',
    text: '#ef4444',
    border: 'rgba(239, 68, 68, 0.3)',
  },
  neutral: {
    bg: 'rgba(156, 163, 175, 0.15)',
    text: '#9ca3af',
    border: 'rgba(156, 163, 175, 0.3)',
  },
  premium: {
    bg: 'rgba(233, 69, 96, 0.15)',
    text: '#e94560',
    border: 'rgba(233, 69, 96, 0.3)',
  },
};

const defaultIcons: Record<BadgeVariant, string> = {
  verified: '✓',
  active: '●',
  pending: '◐',
  danger: '!',
  neutral: '○',
  premium: '★',
};

export default function Badge({
  label,
  variant = 'neutral',
  style,
  textStyle,
  icon,
}: BadgeProps) {
  const colors = variantMap[variant];
  const displayIcon = icon ?? defaultIcons[variant];

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: colors.bg,
          borderColor: colors.border,
        },
        style,
      ]}
    >
      <Text style={[styles.icon, { color: colors.text }]}>{displayIcon}</Text>
      <Text style={[styles.text, { color: colors.text }, textStyle]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
    borderWidth: 1,
    gap: 3,
    alignSelf: 'flex-start',
  },
  icon: {
    fontSize: 10,
    fontWeight: '700',
  },
  text: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
});
