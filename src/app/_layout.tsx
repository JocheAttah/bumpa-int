import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';

import { CartButton } from '@/features/cart';
import { FlyToCartProvider } from '@/features/cart/animations/FlyToCartProvider';
import { ErrorBoundary } from '@/shared/components';
import { createQueryClient } from '@/shared/services/query';

export default function RootLayout() {
  // useState initializer keeps one client per app instance without a module singleton.
  const [queryClient] = useState(createQueryClient);

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <FlyToCartProvider>
          <StatusBar style="dark" />
          <Stack
            screenOptions={{
              headerShadowVisible: false,
              headerRight: () => <CartButton />,
            }}
          >
            <Stack.Screen name="index" options={{ title: 'The Book Nook' }} />
            <Stack.Screen name="book/[id]" options={{ title: '' }} />
            <Stack.Screen name="cart" options={{ title: 'Your Cart', headerRight: () => null }} />
            <Stack.Screen
              name="checkout"
              options={{ title: 'Checkout', headerRight: () => null }}
            />
          </Stack>
        </FlyToCartProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
