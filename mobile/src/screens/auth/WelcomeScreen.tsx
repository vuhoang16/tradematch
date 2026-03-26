import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ImageBackground,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { AuthStackParamList } from '../../navigation/AuthNavigator';
import { USER_ROLES } from '../../constants';

type WelcomeScreenNavigationProp = StackNavigationProp<AuthStackParamList, 'Welcome'>;

interface Props {
  navigation: WelcomeScreenNavigationProp;
}

export default function WelcomeScreen({ navigation }: Props) {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1a1a2e" />

      <View style={styles.content}>
        {/* Logo / Brand */}
        <View style={styles.logoContainer}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoIcon}>📈</Text>
          </View>
          <Text style={styles.appName}>TradeMatch</Text>
        </View>

        {/* Tagline */}
        <View style={styles.taglineContainer}>
          <Text style={styles.tagline}>Find your trading edge.</Text>
          <Text style={styles.tagline}>Find your match.</Text>
          <Text style={styles.taglineSubtitle}>
            Connect retail traders with verified expert mentors.
          </Text>
        </View>

        {/* Role selection buttons */}
        <View style={styles.buttonContainer}>
          <Text style={styles.chooseText}>I am a...</Text>

          <TouchableOpacity
            style={styles.expertButton}
            onPress={() =>
              navigation.navigate('Register', { role: USER_ROLES.EXPERT })
            }
            activeOpacity={0.85}
          >
            <Text style={styles.roleIcon}>🏆</Text>
            <View style={styles.roleTextContainer}>
              <Text style={styles.roleTitle}>Expert Trader</Text>
              <Text style={styles.roleSubtitle}>
                Share expertise, earn recurring income
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.retailButton}
            onPress={() =>
              navigation.navigate('Register', { role: USER_ROLES.RETAIL })
            }
            activeOpacity={0.85}
          >
            <Text style={styles.roleIcon}>📊</Text>
            <View style={styles.roleTextContainer}>
              <Text style={[styles.roleTitle, styles.retailRoleTitle]}>
                Retail Trader
              </Text>
              <Text style={[styles.roleSubtitle, styles.retailRoleSubtitle]}>
                Learn from verified trading experts
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Login link */}
        <TouchableOpacity
          style={styles.loginLink}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.loginLinkText}>
            Already have an account?{' '}
            <Text style={styles.loginLinkAccent}>Sign in</Text>
          </Text>
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          By continuing, you agree to our Terms of Service and Privacy Policy
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#e94560',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    shadowColor: '#e94560',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 8,
  },
  logoIcon: {
    fontSize: 36,
  },
  appName: {
    fontSize: 32,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: 1,
  },
  taglineContainer: {
    alignItems: 'center',
    marginBottom: 48,
  },
  tagline: {
    fontSize: 22,
    fontWeight: '700',
    color: '#ffffff',
    textAlign: 'center',
    lineHeight: 30,
  },
  taglineSubtitle: {
    fontSize: 14,
    color: '#aaaaaa',
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 20,
  },
  buttonContainer: {
    width: '100%',
    marginBottom: 24,
  },
  chooseText: {
    fontSize: 16,
    color: '#aaaaaa',
    textAlign: 'center',
    marginBottom: 16,
    fontWeight: '500',
  },
  expertButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e94560',
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 20,
    marginBottom: 12,
    shadowColor: '#e94560',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  retailButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 20,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  roleIcon: {
    fontSize: 28,
    marginRight: 14,
  },
  roleTextContainer: {
    flex: 1,
  },
  roleTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 2,
  },
  retailRoleTitle: {
    color: '#1a1a2e',
  },
  roleSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
  },
  retailRoleSubtitle: {
    color: '#666666',
  },
  loginLink: {
    paddingVertical: 8,
  },
  loginLinkText: {
    fontSize: 14,
    color: '#aaaaaa',
    textAlign: 'center',
  },
  loginLinkAccent: {
    color: '#e94560',
    fontWeight: '600',
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  footerText: {
    fontSize: 11,
    color: '#555555',
    textAlign: 'center',
    lineHeight: 16,
  },
});
