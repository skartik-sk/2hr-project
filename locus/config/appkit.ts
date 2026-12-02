import "@walletconnect/react-native-compat";

import AsyncStorage from '@react-native-async-storage/async-storage';
import { EthersAdapter } from '@reown/appkit-ethers-react-native';
import { createAppKit } from '@reown/appkit-react-native';

// Get your project ID from https://cloud.reown.com
const projectId = process.env.EXPO_PUBLIC_REOWN_PROJECT_ID || '';

if (!projectId) {
  console.warn('AppKit: Missing EXPO_PUBLIC_REOWN_PROJECT_ID');
}

const ethersAdapter = new EthersAdapter();

// Define Monad Testnet
const monadTestnet = {
  id: 10143,
  name: 'Monad Testnet',
  nativeCurrency: { 
    name: 'MON', 
    symbol: 'MON', 
    decimals: 18 
  },
  rpcUrls: { 
    default: { 
      http: ['https://testnet-rpc.monad.xyz'],
    } 
  },
  blockExplorers: { 
    default: { 
      name: 'MonadVision', 
      url: 'https://testnet.monadvision.com' 
    } 
  },
  testnet: true,
} as const;

// Simple storage wrapper for AsyncStorage
const storage = {
  async getItem<T = any>(key: string): Promise<T | undefined> {
    const value = await AsyncStorage.getItem(key);
    return value ? JSON.parse(value) : undefined;
  },
  async setItem<T = any>(key: string, value: T): Promise<void> {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  },
  async removeItem(key: string): Promise<void> {
    await AsyncStorage.removeItem(key);
  },
  async getKeys(): Promise<string[]> {
    return await AsyncStorage.getAllKeys();
  },
  async getEntries<T = any>(): Promise<[string, T][]> {
    const keys = await AsyncStorage.getAllKeys();
    const entries = await AsyncStorage.multiGet(keys);
    return entries.map(([key, value]) => [key, value ? JSON.parse(value) : undefined]);
  },
};

export const appKit = createAppKit({
  projectId,
  networks: [monadTestnet] as any,
  defaultNetwork: monadTestnet as any,
  adapters: [ethersAdapter],
  storage,
  metadata: {
    name: 'LOCUS',
    description: 'Geospatial GameFi Hub - Where the map is your playground',
    url: 'https://locus.app',
    icons: ['https://locus.app/icon.png'],
    redirect: { 
      native: "locus://",
      universal: "https://locus.app"
    },
  },
});
