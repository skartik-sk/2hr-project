import "@walletconnect/react-native-compat";

import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import 'react-native-reanimated';
import '../global.css';

import { appKit } from '@/config/appkit';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { AppKit, AppKitProvider } from '@reown/appkit-react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <SafeAreaProvider>
      <AppKitProvider instance={appKit}>
        <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
          <Stack>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
          </Stack>
          <StatusBar style="auto" />
        </ThemeProvider>
        {/* Expo Android modal fix */}
        <View style={{ position: "absolute", height: "100%", width: "100%" }}>
          <AppKit />
        </View>
      </AppKitProvider>
    </SafeAreaProvider>
  );
}
