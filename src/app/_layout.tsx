import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';

import { createQueryClient } from '@/shared/services/query';

export default function RootLayout() {
  // useState initializer keeps one client per app instance without a module singleton.
  const [queryClient] = useState(createQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShadowVisible: false,
        }}
      >
        <Stack.Screen name="index" options={{ title: 'The Book Nook' }} />
        <Stack.Screen name="book/[id]" options={{ title: '' }} />
      </Stack>
    </QueryClientProvider>
  );
}
