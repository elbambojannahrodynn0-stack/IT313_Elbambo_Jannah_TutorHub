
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
import { signUp } from '@/services/authApi';
import type { AuthStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export default function RegisterScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmPasswordError, setConfirmPasswordError] = useState('');

  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    setEmailError('');
    setPasswordError('');
    setConfirmPasswordError('');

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
    } else if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters.');
      hasError = true;
    }

    if (!confirmPassword) {
      setConfirmPasswordError('Please confirm your password.');
      hasError = true;
    } else if (password !== confirmPassword) {
      setConfirmPasswordError('Passwords do not match.');
      hasError = true;
    }

    if (hasError) {
      return;
    }

    try {
      setLoading(true);

      const data = await signUp(trimmedEmail, password);

      if (data.session) {
        Alert.alert(
          'Registration Successful',
          'Your TutorHub account has been created.',
        );
      } else {
        Alert.alert(
          'Check Your Email',
          'Your account has been created. Please check your email to confirm your registration before logging in.',
          [
            {
              text: 'OK',
              onPress: () => navigation.navigate('Login'),
            },
          ],
        );
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to create your account. Please try again.';

      Alert.alert('Registration Failed', message);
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
              size={52}
              color="#29216F"
            />

            <MaterialCommunityIcons
              name="book-open-variant"
              size={40}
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

          <Text style={styles.title}>
            Create an Account
          </Text>

          <Text style={styles.subtitle}>
            Join TutorHub and start learning together on campus.
          </Text>
        </View>

        {/* Registration Form */}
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
            placeholder="Create a password"
            secureTextEntry
            error={passwordError}
          />

          <FormField
            label="Confirm Password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Re-enter your password"
            secureTextEntry
            error={confirmPasswordError}
          />

          <Pressable
            style={({ pressed }) => [
              styles.registerButton,
              pressed && !loading && styles.buttonPressed,
              loading && styles.disabledButton,
            ]}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.registerButtonText}>
                Create Account
              </Text>
            )}
          </Pressable>

          <View style={styles.loginContainer}>
            <Text style={styles.loginText}>
              Already have an account?
            </Text>

            <Pressable
              onPress={() => navigation.navigate('Login')}
              disabled={loading}
              hitSlop={8}
            >
              <Text style={styles.loginLink}>
                Log In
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
    marginBottom: 28,
  },

  logoContainer: {
    width: 85,
    height: 75,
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
    fontSize: 34,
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

  title: {
    color: '#191653',
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.5,
    marginTop: 25,
  },

  subtitle: {
    color: '#77758F',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 9,
    lineHeight: 21,
    paddingHorizontal: 5,
  },

  form: {
    width: '100%',
  },

  registerButton: {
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

  registerButtonText: {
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

  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 25,
    gap: 6,
  },

  loginText: {
    color: '#77758F',
    fontSize: 13,
  },

  loginLink: {
    color: '#6554D9',
    fontSize: 13,
    fontWeight: '800',
  },

  footer: {
    color: '#A09DB9',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 32,
    letterSpacing: 0.5,
  },
});
