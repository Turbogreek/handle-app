import { useEffect } from 'react';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Stack, useSegments, useRouter } from 'expo-router';
import { useAuth } from '../lib/hooks/useAuth';

export default function RootLayout() {
  const { user, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  const isAuthGroup = segments.includes('(auth)');
  const isTabsGroup = segments.includes('(tabs)');

  useEffect(() => {
    if (loading) return;

    if (user && !isTabsGroup) {
      router.replace('/');
      return;
    }

    if (!user && !isAuthGroup) {
      router.replace('/login');
    }
  }, [loading, user, isAuthGroup, isTabsGroup, router]);

  if (loading) {
    return (
      <SafeAreaProvider>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" />
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
