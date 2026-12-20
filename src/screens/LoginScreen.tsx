
import React, { useState } from 'react';

import {
  View,
  Text,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';

import { MaterialCommunityIcons } from '@expo/vector-icons';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import FormField from '@/components/FormField';
import { signIn } from '@/services/authApi';
import type { AuthStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    setEmailError('');
    setPasswordError('');

    let hasError = false;

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setEmailError('Email is required.');
      hasError = true;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setEmailError('Please enter a valid email address.');
      hasError = true;
    }

    if (!password) {
      setPasswordError('Password is required.');
      hasError = true;
    }

    if (hasError) {
      return;
    }

    try {
      setLoading(true);
      await signIn(trimmedEmail, password);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to sign in. Please try again.';

      Alert.alert('Login Failed', message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Brand */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <MaterialCommunityIcons
              name="school-outline"
              size={55}
              color="#29216F"
            />
            <MaterialCommunityIcons
              name="book-open-variant"
              size={43}
              color="#7867E8"
              style={styles.bookIcon}
            />
          </View>

          <Text style={styles.logo}>
            Tutor<Text style={styles.logoAccent}>Hub</Text>
          </Text>

          <Text style={styles.tagline}>
            PEER TUTORING ON CAMPUS
          </Text>

          <View style={styles.illustration}>
            <MaterialCommunityIcons
              name="laptop"
              size={85}
              color="#7867E8"
            />
            <MaterialCommunityIcons
              name="bookshelf"
              size={48}
              color="#29216F"
            />
          </View>

          <Text style={styles.title}>Welcome Back!</Text>

          <Text style={styles.subtitle}>
            Log in to your TutorHub account
          </Text>
        </View>

        {/* Login Form */}
        <View style={styles.form}>
          <FormField
            label="Email Address"
            value={email}
            onChangeText={setEmail}
            placeholder="Enter your email"
            keyboardType="email-address"
            error={emailError}
          />

          <FormField
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Enter your password"
            secureTextEntry
            error={passwordError}
          />

          <Pressable
            style={({ pressed }) => [
              styles.loginButton,
              pressed && !loading && styles.buttonPressed,
              loading && styles.disabledButton,
            ]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.loginButtonText}>
                Log In
              </Text>
            )}
          </Pressable>

          <View style={styles.registerContainer}>
            <Text style={styles.registerText}>
              Don't have an account?
            </Text>

            <Pressable
              onPress={() => navigation.navigate('Register')}
              disabled={loading}
              hitSlop={8}
            >
              <Text style={styles.registerLink}>
                Sign Up
              </Text>
            </Pressable>
          </View>
        </View>

        <Text style={styles.footer}>
          Learn together. Grow together.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F8FF',
  },

  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 25,
    paddingVertical: 35,
  },

  header: {
    alignItems: 'center',
    marginBottom: 30,
  },

  logoContainer: {
    width: 95,
    height: 85,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 5,
  },

  bookIcon: {
    position: 'absolute',
    bottom: -5,
  },

  logo: {
    color: '#191653',
    fontSize: 35,
    fontWeight: '800',
    letterSpacing: -1.2,
  },

  logoAccent: {
    color: '#7867E8',
  },

  tagline: {
    color: '#77739A',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
    marginTop: 5,
  },

  illustration: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    height: 105,
    width: '100%',
    marginTop: 12,
    marginBottom: 12,
    backgroundColor: '#EFEDFF',
    borderRadius: 22,
  },

  title: {
    color: '#191653',
    fontSize: 27,
    fontWeight: '800',
    letterSpacing: -0.5,
    marginTop: 5,
  },

  subtitle: {
    color: '#77758F',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
  },

  form: {
    width: '100%',
  },

  loginButton: {
    backgroundColor: '#30268D',
    paddingVertical: 16,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    shadowColor: '#30268D',
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 4,
  },

  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  disabledButton: {
    opacity: 0.6,
  },

  buttonPressed: {
    opacity: 0.8,
  },

  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 25,
    gap: 6,
  },

  registerText: {
    color: '#77758F',
    fontSize: 13,
  },

  registerLink: {
    color: '#6554D9',
    fontSize: 13,
    fontWeight: '800',
  },

  footer: {
    color: '#A09DB9',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 35,
    letterSpacing: 0.5,
  },
});
