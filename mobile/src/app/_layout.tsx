import { DarkTheme, DefaultTheme, ThemeProvider, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';
import { Provider } from 'react-redux'
import { store } from '@/store'
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/lib/query-client';
import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { registerGlobals } from '@livekit/react-native'

// Make native WebRTC capailities avaliable to LiveKit's javascript code
registerGlobals();

SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
  const colorScheme = useColorScheme();
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
          <AnimatedSplashOverlay />
          <Stack>
            <Stack.Screen
              name="(tabs)"
              options={{ headerShown: false}}
            />
            <Stack.Screen
              name="signup"
              options={{ title: 'Create account' }}
            />
            <Stack.Screen
              name="password-reset"
              options={{ title: 'Reset password' }}
            />
          </Stack>
        </ThemeProvider>
      </QueryClientProvider>
    </Provider>
  );
}
