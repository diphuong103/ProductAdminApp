import { Stack, router, useSegments } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { NoticeProvider } from '@/components/notice-provider';
import { useAuth } from '@/features/auth/use-auth';

export default function RootLayout() {
  const { user, loading, configured } = useAuth();
  const segments = useSegments();
  const isLoginRoute = segments[0] === 'login';

  useEffect(() => {
    if (!configured || loading) return;
    if (!user && !isLoginRoute) router.replace('/login');
    if (user && isLoginRoute) router.replace('/');
  }, [configured, isLoginRoute, loading, user]);

  if (!configured) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
          gap: 10,
          backgroundColor: '#f8fafc',
        }}>
        <Text style={{ fontSize: 18, fontWeight: '700', color: '#0f172a' }}>Chưa kết nối Firebase</Text>
        <Text style={{ maxWidth: 420, color: '#64748b', textAlign: 'center', lineHeight: 21 }}>
          Hãy điền các biến EXPO_PUBLIC_FIREBASE_* trong file .env ở thư mục gốc, sau đó khởi động lại ứng dụng.
        </Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <NoticeProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </NoticeProvider>
  );
}
