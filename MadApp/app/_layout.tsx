import { useEffect } from 'react';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Stack, useSegments, useRouter } from 'expo-router';
import { useAuth } from '../lib/hooks/useAuth';

function buildRedirectPath(segments: string[]) {
  if (segments.length === 0) {
    return '/';
  }

  const path = `/${segments.join('/')}`;
  return path === '/login' || path.startsWith('/(auth)') ? '/' : path;
}

export default function RootLayout() {
  const { user, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  const isAuthGroup = segments.includes('(auth)');
  const isProtectedRoute = !isAuthGroup;
  const redirectPath = buildRedirectPath(segments);

  useEffect(() => {
    if (loading) return;

    if (user && isAuthGroup) {
      router.replace('/');
      return;
    }

    if (!user && isProtectedRoute) {
      router.replace({
        pathname: '/login',
        params: redirectPath !== '/' ? { redirect: redirectPath } : undefined,
      });
    }
  }, [loading, user, isAuthGroup, isProtectedRoute, redirectPath, router]);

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
