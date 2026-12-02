import { useAccount, useAppKit } from '@reown/appkit-react-native';
import { Image } from 'expo-image';
import { Award, LogOut, MapPin, Package, Trophy, Wallet, Zap } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function ProfileScreen() {
  const { open } = useAppKit();
  const { address, isConnected } = useAccount();
  const insets = useSafeAreaInsets();
  const [score] = useState(2540);
  const [rank] = useState(4);

  const nftItems = [
    { Icon: Award, name: 'Aarambh Genesis', rarity: 'LEGENDARY', bg: '#d1fae5', iconColor: '#059669', badgeBg: '#059669' },
    { Icon: Trophy, name: 'ETHIndia Winner', rarity: 'EPIC', bg: '#dbeafe', iconColor: '#2563eb', badgeBg: '#2563eb' },
    { Icon: MapPin, name: 'Bhopal Hub Leader', rarity: 'RARE', bg: '#f3e8ff', iconColor: '#9333ea', badgeBg: '#9333ea' },
  ];

  const stats = [
    { label: 'Distance Traveled', value: '24.7 km' },
    { label: 'Treasures Claimed', value: '18' },
    { label: 'Arcade Wins', value: '7' },
    { label: 'Chain Reactions', value: '3' },
  ];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={{ position: 'relative' }}>
            <View style={styles.logoShadow} />
            <View style={styles.logoBox}>
              <Zap color="#000" fill="#000" size={24} />
            </View>
          </View>
          <Text style={styles.headerTitle}>PROFILE</Text>
        </View>
        <Pressable 
          onPress={() => open()}
          style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
        >
          <View style={{ position: 'relative' }}>
            <View style={[styles.connectShadow, isConnected && styles.connectShadowConnected]} />
            <View style={[styles.connectButton, isConnected && styles.connectButtonConnected]}>
              {isConnected ? (
                <Text style={styles.connectText}>{address?.slice(0, 6)}...{address?.slice(-4)}</Text>
              ) : (
                <View style={styles.connectInner}>
                  <Wallet color="#000" size={14} />
                  <Text style={styles.connectText}>CONNECT</Text>
                </View>
              )}
            </View>
          </View>
        </Pressable>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Avatar Section */}
        <View style={styles.avatarSection}>
          <View style={{ position: 'relative' }}>
            <View style={styles.avatarShadow} />
            <View style={styles.avatarBox}>
              <Image 
                source={{ uri: `https://api.dicebear.com/7.x/pixel-art/svg?seed=${address || 'Hunter'}` }}
                style={{ width: '100%', height: '100%' }}
                contentFit="cover"
              />
            </View>
          </View>
          <Text style={styles.userName}>
            {isConnected ? `${address?.slice(0, 6)}...${address?.slice(-4)}` : 'Hunter'}
          </Text>
          <View style={styles.rankBadge}>
            <Text style={styles.rankText}>Legendary Hunter #{rank}</Text>
          </View>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsRow}>
          <View style={styles.statCardWrapper}>
            <View style={styles.statCardShadow} />
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>REWARDS</Text>
              <Text style={styles.statValue}>{score} $LOCUS</Text>
            </View>
          </View>
          <View style={styles.statCardWrapper}>
            <View style={styles.statCardShadow} />
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>RANK</Text>
              <Text style={styles.statValue}>GOAT</Text>
            </View>
          </View>
        </View>

        {/* Vault Section */}
        <View style={{ position: 'relative' }}>
          <View style={styles.cardShadow} />
          <View style={styles.cardBox}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>YOUR VAULT</Text>
              <Package color="#000" size={16} />
            </View>
            
            <View style={styles.nftList}>
              {nftItems.map((item, idx) => (
                <View key={idx} style={[styles.nftItem, { backgroundColor: item.bg }]}>
                  <View style={styles.nftItemLeft}>
                    <item.Icon color={item.iconColor} size={20} />
                    <Text style={styles.nftName}>{item.name}</Text>
                  </View>
                  <View style={[styles.nftBadge, { backgroundColor: item.badgeBg }]}>
                    <Text style={styles.nftRarity}>{item.rarity}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Activity Section */}
        <View style={{ position: 'relative' }}>
          <View style={styles.cardShadow} />
          <View style={styles.cardBox}>
            <Text style={styles.cardTitleSimple}>ACTIVITY</Text>
            
            <View style={styles.activityList}>
              {stats.map((stat, idx) => (
                <View key={idx} style={styles.activityItem}>
                  <Text style={styles.activityLabel}>{stat.label}</Text>
                  <Text style={styles.activityValue}>{stat.value}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Wallet Section (when connected) */}
        {isConnected && (
          <View style={{ position: 'relative' }}>
            <View style={styles.cardShadow} />
            <View style={[styles.cardBox, styles.walletCard]}>
              <Text style={styles.walletTitle}>WALLET</Text>
              <View style={styles.walletInfo}>
                <View style={styles.walletRow}>
                  <Text style={styles.walletLabel}>Address</Text>
                  <Text style={styles.walletValue}>{address?.slice(0, 10)}...{address?.slice(-8)}</Text>
                </View>
                <View style={styles.walletRow}>
                  <Text style={styles.walletLabel}>Network</Text>
                  <Text style={styles.walletValue}>Monad Testnet</Text>
                </View>
                <View style={styles.walletRow}>
                  <Text style={styles.walletLabel}>MON Balance</Text>
                  <Text style={styles.walletValue}>1.2 MON</Text>
                </View>
              </View>
              
              <Pressable 
                onPress={() => open()}
                style={({ pressed }) => [styles.disconnectBtn, { opacity: pressed ? 0.8 : 1 }]}
              >
                <LogOut color="#fff" size={16} />
                <Text style={styles.disconnectText}>DISCONNECT</Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* Connect Prompt (when not connected) */}
        {!isConnected && (
          <View style={{ position: 'relative' }}>
            <View style={[styles.cardShadow, { backgroundColor: '#059669' }]} />
            <Pressable 
              onPress={() => open()}
              style={({ pressed }) => [styles.connectPrompt, { opacity: pressed ? 0.9 : 1 }]}
            >
              <Wallet color="#fff" size={32} />
              <Text style={styles.connectPromptTitle}>CONNECT WALLET</Text>
              <Text style={styles.connectPromptText}>Link your wallet to track rewards and claim treasures</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0F4F8',
  },
  header: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 4,
    borderBottomColor: '#000',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoShadow: {
    position: 'absolute',
    top: 4,
    left: 4,
    width: 48,
    height: 48,
    backgroundColor: '#000',
    borderRadius: 16,
  },
  logoBox: {
    width: 48,
    height: 48,
    backgroundColor: '#facc15',
    borderWidth: 3,
    borderColor: '#000',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '900',
    fontStyle: 'italic',
  },
  connectShadow: {
    position: 'absolute',
    top: 4,
    left: 4,
    right: -4,
    bottom: -4,
    backgroundColor: '#000',
    borderRadius: 12,
  },
  connectShadowConnected: {
    backgroundColor: '#000',
  },
  connectButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderWidth: 3,
    borderColor: '#000',
    borderRadius: 12,
  },
  connectButtonConnected: {
    backgroundColor: '#34d399',
  },
  connectInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  connectText: {
    fontWeight: '900',
    fontSize: 12,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    gap: 24,
  },
  avatarSection: {
    alignItems: 'center',
  },
  avatarShadow: {
    position: 'absolute',
    top: 8,
    left: 8,
    width: 128,
    height: 128,
    backgroundColor: '#000',
    borderRadius: 40,
  },
  avatarBox: {
    width: 128,
    height: 128,
    backgroundColor: '#fff',
    borderWidth: 4,
    borderColor: '#000',
    borderRadius: 40,
    overflow: 'hidden',
  },
  userName: {
    fontSize: 28,
    fontWeight: '900',
    marginTop: 16,
  },
  rankBadge: {
    backgroundColor: '#000',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 8,
  },
  rankText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 16,
  },
  statCardWrapper: {
    flex: 1,
    position: 'relative',
  },
  statCardShadow: {
    position: 'absolute',
    top: 4,
    left: 4,
    right: -4,
    bottom: -4,
    backgroundColor: '#000',
    borderRadius: 24,
  },
  statCard: {
    padding: 20,
    backgroundColor: '#fff',
    borderWidth: 4,
    borderColor: '#000',
    borderRadius: 24,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: '#9ca3af',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '900',
  },
  cardShadow: {
    position: 'absolute',
    top: 8,
    left: 8,
    right: -8,
    bottom: -8,
    backgroundColor: '#000',
    borderRadius: 40,
  },
  cardBox: {
    padding: 24,
    backgroundColor: '#fff',
    borderWidth: 4,
    borderColor: '#000',
    borderRadius: 40,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  cardTitleSimple: {
    fontSize: 14,
    fontWeight: '900',
    textTransform: 'uppercase',
    marginBottom: 20,
  },
  nftList: {
    gap: 12,
  },
  nftItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderWidth: 2,
    borderColor: '#000',
    borderRadius: 16,
  },
  nftItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  nftName: {
    fontSize: 12,
    fontWeight: '900',
  },
  nftBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  nftRarity: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '900',
  },
  activityList: {
    gap: 12,
  },
  activityItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  activityLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6b7280',
  },
  activityValue: {
    fontSize: 12,
    fontWeight: '900',
  },
  walletCard: {
    backgroundColor: '#4361EE',
  },
  walletTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '900',
    textTransform: 'uppercase',
    marginBottom: 16,
  },
  walletInfo: {
    gap: 12,
    marginBottom: 20,
  },
  walletRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  walletLabel: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
    fontWeight: '700',
  },
  walletValue: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '900',
  },
  disconnectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: 'rgba(0,0,0,0.2)',
    paddingVertical: 12,
    borderRadius: 16,
  },
  disconnectText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '900',
  },
  connectPrompt: {
    padding: 32,
    backgroundColor: '#10b981',
    borderWidth: 4,
    borderColor: '#000',
    borderRadius: 40,
    alignItems: 'center',
  },
  connectPromptTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '900',
    marginTop: 12,
  },
  connectPromptText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 8,
  },
});
