import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
  TextStyle,
  StyleProp,
} from 'react-native';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  fullWidth?: boolean;
}

const variantStyles: Record<
  ButtonVariant,
  { container: ViewStyle; text: TextStyle; loadingColor: string }
> = {
  primary: {
    container: {
      backgroundColor: '#e94560',
      borderWidth: 0,
    },
    text: {
      color: '#ffffff',
    },
    loadingColor: '#ffffff',
  },
  secondary: {
    container: {
      backgroundColor: '#16213e',
      borderWidth: 0,
    },
    text: {
      color: '#ffffff',
    },
    loadingColor: '#ffffff',
  },
  outline: {
    container: {
      backgroundColor: 'transparent',
      borderWidth: 1.5,
      borderColor: '#e94560',
    },
    text: {
      color: '#e94560',
    },
    loadingColor: '#e94560',
  },
  danger: {
    container: {
      backgroundColor: '#dc2626',
      borderWidth: 0,
    },
    text: {
      color: '#ffffff',
    },
    loadingColor: '#ffffff',
  },
};

export default function Button({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
  textStyle,
  fullWidth = true,
}: ButtonProps) {
  const isDisabled = disabled || loading;
  const variantStyle = variantStyles[variant];

  return (
    <TouchableOpacity
      style={[
        styles.base,
        variantStyle.container,
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variantStyle.loadingColor}
        />
      ) : (
        <Text style={[styles.text, variantStyle.text, textStyle]}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
  },
  fullWidth: {
    width: '100%',
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
