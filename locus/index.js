// CRITICAL: Load ALL polyfills FIRST before ANY other imports
import '@walletconnect/react-native-compat';
import 'react-native-get-random-values';
import 'react-native-url-polyfill/auto';

// Now load the expo-router entry point
import 'expo-router/entry';
