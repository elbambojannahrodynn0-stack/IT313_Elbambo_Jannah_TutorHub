
import React from 'react';

import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

type StatusViewProps = {
  type: 'loading' | 'error';
  message?: string;
  onRetry?: () => void;
};

export default function StatusView({
  type,
  message,
  onRetry,
}: StatusViewProps) {
  const isLoading = type === 'loading';

  return (
    <View style={styles.container}>
      {isLoading ? (
        <>
          <ActivityIndicator
            size="large"
            color="#191653"
            accessibilityLabel="Loading"
          />

          <Text style={styles.message}>
            {message ?? 'Loading tutoring sessions...'}
          </Text>
        </>
      ) : (
        <>
          <Text style={styles.errorTitle}>
            Unable to Load Sessions
          </Text>

          <Text style={styles.message}>
            {message ?? 'Something went wrong. Please try again.'}
          </Text>

          {onRetry && (
            <Pressable
              onPress={onRetry}
              style={({ pressed }) => [
                styles.retryButton,
                pressed && styles.buttonPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Retry loading sessions"
            >
              <Text style={styles.retryButtonText}>
                Try Again
              </Text>
            </Pressable>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },
  message: {
    color: '#64748B',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 12,
  },
  errorTitle: {
    color: '#DC2626',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#191653',
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 20,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  buttonPressed: {
    opacity: 0.7,
  },
});
