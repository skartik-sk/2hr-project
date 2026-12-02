import { useAccount, useAppKit } from '@reown/appkit-react-native';
import {
    ArrowRightLeft,
    Flame,
    TrendingUp,
    Trophy,
    Wallet,
    Zap
} from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// --- Types ---
type FFFStatus = 'idle' | 'queued' | 'active' | 'win';

export default function ArcadeScreen() {
  const { open } = useAppKit();
  const { address, isConnected } = useAccount();
  const insets = useSafeAreaInsets();
  
  // --- Game State: FFF ---
  const [fffStatus, setFFFStatus] = useState<FFFStatus>('idle');
  const [reactionTime, setReactionTime] = useState(0);
  const [fffPool] = useState('500');
  const fffStartTime = useRef<number>(0);

  // --- Game State: Chain Reaction ---
  const [isChainActive, setIsChainActive] = useState(false);
  const [chainTimer, setChainTimer] = useState(30);
  const [chainStake] = useState('100');

  // --- Logic: Fastest Finger First ---
  const startFFF = () => {
    if (!isConnected) {
      Alert.alert('Wallet Required', 'Please connect your wallet to join the game', [
        { text: 'Connect', onPress: () => open() },
        { text: 'Cancel', style: 'cancel' },
      ]);
      return;
    }
    
    Alert.alert(
      'Join Fastest Finger?',
      `Entry fee: 100 $LOCUS\nPrize Pool: ${fffPool} $LOCUS`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Join', 
          onPress: () => {
            setFFFStatus('queued');
            const delay = Math.floor(Math.random() * 4000) + 2000;
            setTimeout(() => {
              setFFFStatus('active');
              fffStartTime.current = Date.now();
            }, delay);
          }
        },
      ]
    );
  };

  const handleFFFPress = () => {
    if (fffStatus === 'active') {
      const time = Date.now() - fffStartTime.current;
      setReactionTime(time);
      setFFFStatus('win');
      setTimeout(() => setFFFStatus('idle'), 3000);
    }
  };

  // --- Logic: Chain Reaction ---
  const startChainReaction = () => {
    if (!isConnected) {
      Alert.alert('Wallet Required', 'Please connect your wallet to start a relay', [
        { text: 'Connect', onPress: () => open() },
        { text: 'Cancel', style: 'cancel' },
      ]);
      return;
    }
    
    Alert.alert(
      'Start Chain Reaction?',
      `Stake: ${chainStake} $LOCUS\nYou have 30 seconds to pass it to the next hunter!`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Start', 
          onPress: () => {
            setIsChainActive(true); 
            setChainTimer(30);
          }
        },
      ]
    );
  };

  // --- Logic: Chain Reaction Timer ---
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isChainActive && chainTimer > 0) {
      interval = setInterval(() => setChainTimer(t => t - 1), 1000);
    } else if (chainTimer === 0) {
      setIsChainActive(false);
      Alert.alert('Time Up!', 'You broke the chain! 10% of stake burned.');
    }
    return () => clearInterval(interval);
  }, [isChainActive, chainTimer]);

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
          <Text style={styles.headerTitle}>ARCADE</Text>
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
        
        {/* Fastest Finger Card */}
        <View style={{ position: 'relative' }}>
          <View style={styles.cardShadow} />
          <View style={[styles.cardBox, styles.fffCard]}>
            <View style={styles.cardTopRow}>
              <TrendingUp color="#fff" size={32} />
              <View style={styles.poolBadge}>
                <Text style={styles.poolText}>POOL: {fffPool} $LOCUS</Text>
              </View>
            </View>
            <Text style={styles.gameTitle}>FASTEST FINGER</Text>
            <Text style={styles.gameDesc}>
              Reaction-based global drop. First 5 hunters to react win the pot.
            </Text>
            <Pressable 
              onPress={startFFF}
              style={({ pressed }) => [{ opacity: pressed ? 0.9 : 1 }]}
            >
              <View style={{ position: 'relative' }}>
                <View style={styles.btnShadow} />
                <View style={styles.btnWhite}>
                  <Text style={styles.btnText}>JOIN QUEUE</Text>
                </View>
              </View>
            </Pressable>
          </View>
        </View>

        {/* Chain Reaction Card */}
        <View style={{ position: 'relative' }}>
          <View style={styles.cardShadow} />
          <View style={[styles.cardBox, styles.chainCard]}>
            <View style={styles.cardTopRow}>
              <ArrowRightLeft color="#000" size={32} />
              <View style={styles.timerBadge}>
                <Text style={styles.timerText}>
                  {isChainActive ? `${chainTimer}s REMAINING` : 'READY'}
                </Text>
              </View>
            </View>
            <Text style={styles.gameTitleDark}>CHAIN REACTION</Text>
            <Text style={styles.gameDescDark}>
              Pass the transaction to the next hunter at a location. Do not be the one who breaks the chain!
            </Text>
            <Pressable 
              onPress={startChainReaction}
              disabled={isChainActive}
              style={({ pressed }) => [{ opacity: pressed ? 0.9 : 1 }]}
            >
              <View style={{ position: 'relative' }}>
                <View style={[styles.btnShadow, { backgroundColor: 'rgba(255,255,255,0.3)' }]} />
                <View style={[styles.btnBlack, isChainActive && styles.btnDisabled]}>
                  <Text style={styles.btnTextWhite}>
                    {isChainActive ? 'RELAY ACTIVE' : 'INITIATE RELAY'}
                  </Text>
                </View>
              </View>
            </Pressable>
          </View>
        </View>

        {/* Coming Soon Card */}
        <View style={{ position: 'relative', opacity: 0.6 }}>
          <View style={styles.cardShadow} />
          <View style={[styles.cardBox, styles.comingSoonCard]}>
            <Text style={styles.comingSoonTitle}>SQUAD TAKEOVER</Text>
            <Text style={styles.comingSoonDesc}>Team-based location battles</Text>
            <View style={styles.comingSoonBadge}>
              <Text style={styles.comingSoonBadgeText}>COMING SOON</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* GAME OVERLAY: FFF */}
      <Modal
        visible={fffStatus !== 'idle'}
        transparent={true}
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <Text style={styles.modalTitle}>
            {fffStatus === 'queued' ? 'GET READY...' : fffStatus === 'active' ? 'TAP!!' : 'BINGO!'}
          </Text>
          <Text style={styles.modalSubtitle}>
            {fffStatus === 'win' ? `REACTION: ${reactionTime}MS` : 'Wait for the color change'}
          </Text>

          <Pressable 
            onPressIn={handleFFFPress}
            style={[
              styles.tapCircle,
              fffStatus === 'queued' && styles.tapCircleQueued,
              fffStatus === 'active' && styles.tapCircleActive,
              fffStatus === 'win' && styles.tapCircleWin,
            ]}
          >
            {fffStatus === 'win' ? (
              <Trophy color="#fff" size={64} />
            ) : (
              <Flame color={fffStatus === 'active' ? '#fff' : '#4b5563'} size={64} />
            )}
          </Pressable>

          {fffStatus === 'queued' && (
            <Pressable 
              onPress={() => setFFFStatus('idle')} 
              style={({ pressed }) => [styles.cancelBtn, { opacity: pressed ? 0.6 : 1 }]}
            >
              <Text style={styles.cancelText}>Cancel Hunt</Text>
            </Pressable>
          )}
        </View>
      </Modal>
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
    borderWidth: 4,
    borderColor: '#000',
    borderRadius: 40,
  },
  fffCard: {
    backgroundColor: '#4361EE',
  },
  chainCard: {
    backgroundColor: '#FF6B35',
  },
  comingSoonCard: {
    backgroundColor: '#e5e7eb',
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  poolBadge: {
    backgroundColor: 'rgba(0,0,0,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  poolText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '900',
  },
  timerBadge: {
    backgroundColor: '#000',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  timerText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '900',
  },
  gameTitle: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '900',
    marginBottom: 8,
  },
  gameTitleDark: {
    color: '#000',
    fontSize: 24,
    fontWeight: '900',
    marginBottom: 8,
  },
  gameDesc: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 24,
    lineHeight: 18,
  },
  gameDescDark: {
    color: 'rgba(0,0,0,0.7)',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 24,
    lineHeight: 18,
  },
  btnShadow: {
    position: 'absolute',
    top: 4,
    left: 4,
    right: -4,
    bottom: -4,
    backgroundColor: '#000',
    borderRadius: 16,
  },
  btnWhite: {
    height: 56,
    backgroundColor: '#fff',
    borderWidth: 3,
    borderColor: '#000',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnBlack: {
    height: 56,
    backgroundColor: '#000',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnDisabled: {
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  btnText: {
    color: '#000',
    fontWeight: '900',
    fontSize: 14,
  },
  btnTextWhite: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 14,
  },
  comingSoonTitle: {
    color: '#000',
    fontSize: 20,
    fontWeight: '900',
    marginBottom: 8,
  },
  comingSoonDesc: {
    color: 'rgba(0,0,0,0.6)',
    fontSize: 12,
    fontWeight: '600',
  },
  comingSoonBadge: {
    marginTop: 16,
    backgroundColor: 'rgba(0,0,0,0.1)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  comingSoonBadgeText: {
    color: 'rgba(0,0,0,0.4)',
    fontSize: 10,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 48,
  },
  modalTitle: {
    color: '#fff',
    fontSize: 36,
    fontWeight: '900',
    fontStyle: 'italic',
    textAlign: 'center',
    marginBottom: 8,
  },
  modalSubtitle: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    textAlign: 'center',
    marginBottom: 48,
  },
  tapCircle: {
    width: 208,
    height: 208,
    borderRadius: 104,
    borderWidth: 10,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tapCircleQueued: {
    backgroundColor: '#374151',
  },
  tapCircleActive: {
    backgroundColor: '#FF6B35',
  },
  tapCircleWin: {
    backgroundColor: '#10b981',
  },
  cancelBtn: {
    marginTop: 80,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.2)',
  },
  cancelText: {
    color: 'rgba(255,255,255,0.3)',
    fontSize: 10,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
});
