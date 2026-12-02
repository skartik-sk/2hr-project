import { getRarityName } from '@/services/blockchain';
import {
    formatDistanceDisplay,
    getDistanceBetweenPoints,
    isWithinRadius,
    type GeoCoordinate
} from '@/services/location';
import { useAccount, useAppKit } from '@reown/appkit-react-native';
import * as Location from 'expo-location';
import {
    Activity,
    Lock,
    MapPin,
    Navigation2,
    RefreshCw,
    Unlock,
    Wallet,
    Zap,
} from 'lucide-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// --- Types ---
interface Treasure {
  id: number;
  title: string;
  dist: string;
  distanceMeters: number;
  prize: string;
  ready: boolean;
  isPublic: boolean;
  latitude: number;
  longitude: number;
  rarity: number;
  rewardAmount: string;
}

export default function HomeScreen() {
  const { open } = useAppKit();
  const { address, isConnected } = useAccount();
  const insets = useSafeAreaInsets();
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [treasures, setTreasures] = useState<Treasure[]>([]);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState<number | null>(null);

  // Mock treasure data - will be replaced with smart contract data when deployed
  const mockTreasures: Treasure[] = [
    { 
      id: 0, 
      title: 'CYBER BLADE', 
      dist: '120m', 
      distanceMeters: 120,
      prize: '1000 $LOCUS', 
      ready: true,
      isPublic: true,
      latitude: 23.259933,
      longitude: 77.412613,
      rarity: 2,
      rewardAmount: '1000',
    },
    { 
      id: 1, 
      title: 'NEON FUEL', 
      dist: '1.4km', 
      distanceMeters: 1400,
      prize: '500 $LOCUS', 
      ready: false,
      isPublic: true,
      latitude: 23.077352,
      longitude: 76.851013,
      rarity: 1,
      rewardAmount: '500',
    },
    { 
      id: 2, 
      title: 'VOID CORE', 
      dist: '4.2km', 
      distanceMeters: 4200,
      prize: '100 $LOCUS', 
      ready: false,
      isPublic: false,
      latitude: 23.248194,
      longitude: 77.398077,
      rarity: 0,
      rewardAmount: '100',
    },
    { 
      id: 3, 
      title: 'PLASMA CORE', 
      dist: '2.1km', 
      distanceMeters: 2100,
      prize: '750 $LOCUS', 
      ready: false,
      isPublic: true,
      latitude: 23.233108,
      longitude: 77.434204,
      rarity: 1,
      rewardAmount: '750',
    },
  ];

  // Request location permissions on mount
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location access is required for treasure hunting');
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      setLocation(currentLocation);
    })();
  }, []);

  // Load treasures and calculate distances based on user location
  const loadTreasures = useCallback(async () => {
    setLoading(true);
    try {
      if (location) {
        const userCoords: GeoCoordinate = {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        };

        const updatedTreasures = mockTreasures.map(t => {
          const treasureCoords: GeoCoordinate = {
            latitude: t.latitude,
            longitude: t.longitude,
          };
          const distance = getDistanceBetweenPoints(userCoords, treasureCoords);
          const ready = isWithinRadius(userCoords, treasureCoords, 50); // 50m radius
          
          return {
            ...t,
            distanceMeters: distance,
            dist: formatDistanceDisplay(distance),
            ready,
          };
        });

        // Sort by distance
        updatedTreasures.sort((a, b) => a.distanceMeters - b.distanceMeters);
        setTreasures(updatedTreasures);
      } else {
        setTreasures(mockTreasures);
      }
    } catch (error) {
      console.error('Error loading treasures:', error);
    } finally {
      setLoading(false);
    }
  }, [location]);

  useEffect(() => {
    loadTreasures();
  }, [loadTreasures]);

  const handleMint = async (treasureId: number) => {
    if (!isConnected) {
      Alert.alert('Wallet Required', 'Please connect your wallet to mint treasures');
      open();
      return;
    }

    setClaiming(treasureId);
    try {
      // In production, this would call the oracle/backend to validate location
      // and then trigger the smart contract claimTreasure function
      Alert.alert(
        'Claiming Treasure',
        'Location verified! Your treasure is being minted on-chain...',
        [{ text: 'OK' }]
      );
      
      // Simulate claim delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Update local state
      setTreasures(prev => prev.map(t => 
        t.id === treasureId ? { ...t, ready: false } : t
      ));
      
      Alert.alert('Success!', 'Treasure claimed! Check your vault for rewards.');
    } catch (error) {
      Alert.alert('Error', 'Failed to claim treasure. Please try again.');
    } finally {
      setClaiming(null);
    }
  };

  const Header = () => (
    <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
      <View style={styles.headerLeft}>
        <View style={{ position: 'relative' }}>
          <View style={styles.logoShadow} />
          <View style={styles.logoBox}>
            <Zap color="#000" fill="#000" size={24} />
          </View>
        </View>
        <View>
          <Text style={styles.logoText}>LOCUS</Text>
          <View style={styles.statusRow}>
            <Activity color="#10b981" size={12} />
            <Text style={styles.statusText}>
              {location ? 'GPS ACTIVE' : 'LOCATING...'}
            </Text>
          </View>
        </View>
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
  );

  const ScanningIndicator = () => {
    const pulse = useRef(new Animated.Value(1)).current;

    useEffect(() => {
      const animation = Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, {
            toValue: 1.2,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulse, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      );
      animation.start();
      return () => animation.stop();
    }, []);

    return (
      <View style={{ position: 'relative', marginBottom: 8 }}>
        <View style={styles.scannerShadow} />
        <View style={styles.scannerBox}>
          <Animated.View style={[styles.compassCircle, { transform: [{ scale: pulse }] }]}>
            <View style={styles.compassShadow} />
            <View style={styles.compassInner}>
              <Navigation2 color="#000" size={40} style={{ transform: [{ rotate: '45deg' }] }} />
            </View>
          </Animated.View>
          <View style={styles.nodesBadge}>
            <Text style={styles.nodesText}>
              {loading ? 'SCANNING NODES...' : `${treasures.length} NODES FOUND`}
            </Text>
          </View>
          {location && (
            <Text style={styles.coordsText}>
              {location.coords.latitude.toFixed(4)}, {location.coords.longitude.toFixed(4)}
            </Text>
          )}
        </View>
      </View>
    );
  };

  const TreasureCard = ({ treasure }: { treasure: Treasure }) => {
    const rarityBgColors: Record<number, string> = {
      0: '#f3e8ff', // purple-100
      1: '#dbeafe', // blue-100
      2: '#d1fae5', // emerald-100
    };
    
    const rarityBadgeColors: Record<number, string> = {
      0: '#9333ea', // purple-600
      1: '#2563eb', // blue-600 
      2: '#059669', // emerald-600
    };

    return (
      <View style={{ position: 'relative', marginBottom: 8 }}>
        <View style={styles.cardShadow} />
        <View style={[styles.cardBox, { backgroundColor: rarityBgColors[treasure.rarity] || '#fff' }]}>
          <View style={[styles.lockIcon, treasure.ready && styles.lockIconReady]}>
            {treasure.ready ? (
              <Unlock color="#000" size={28} />
            ) : (
              <Lock color="#9ca3af" size={28} />
            )}
          </View>
          <View style={styles.cardContent}>
            <View style={styles.cardTopRow}>
              <Text style={styles.distText}>
                {treasure.dist} • {treasure.prize}
              </Text>
              <View style={[styles.rarityBadge, { backgroundColor: rarityBadgeColors[treasure.rarity] || '#666' }]}>
                <Text style={styles.rarityText}>{getRarityName(treasure.rarity)}</Text>
              </View>
            </View>
            <Text style={styles.titleText}>{treasure.title}</Text>
            {!treasure.isPublic && (
              <View style={styles.privateBadge}>
                <Text style={styles.privateText}>PRIVATE</Text>
              </View>
            )}
          </View>
          {treasure.ready && (
            <Pressable 
              onPress={() => handleMint(treasure.id)}
              disabled={claiming === treasure.id}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
            >
              <View style={{ position: 'relative' }}>
                <View style={styles.mintShadow} />
                <View style={styles.mintButton}>
                  <Text style={styles.mintText}>
                    {claiming === treasure.id ? '...' : 'MINT'}
                  </Text>
                </View>
              </View>
            </Pressable>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Header />
      
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <ScanningIndicator />

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>NEARBY</Text>
          <Pressable onPress={loadTreasures} style={styles.refreshButton}>
            <RefreshCw color="#000" size={20} />
          </Pressable>
        </View>
        
        <View>
          {treasures
            .filter(t => t.isPublic || t.ready)
            .map(t => (
              <TreasureCard key={t.id} treasure={t} />
            ))}
        </View>

        {treasures.filter(t => t.isPublic || t.ready).length === 0 && (
          <View style={styles.emptyState}>
            <MapPin color="#9ca3af" size={48} />
            <Text style={styles.emptyTitle}>No treasures nearby</Text>
            <Text style={styles.emptySubtitle}>Move around to discover loot</Text>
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
  // Header styles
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
  logoText: {
    fontSize: 20,
    fontWeight: '900',
    fontStyle: 'italic',
    letterSpacing: -1,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '900',
    textTransform: 'uppercase',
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
  // Scanner styles
  scannerShadow: {
    position: 'absolute',
    top: 8,
    left: 8,
    right: -8,
    bottom: -8,
    backgroundColor: '#000',
    borderRadius: 32,
  },
  scannerBox: {
    height: 240,
    backgroundColor: '#d1fae5',
    borderWidth: 4,
    borderColor: '#000',
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compassCircle: {
    position: 'relative',
    width: 80,
    height: 80,
  },
  compassShadow: {
    position: 'absolute',
    top: 4,
    left: 4,
    width: 80,
    height: 80,
    backgroundColor: '#000',
    borderRadius: 40,
  },
  compassInner: {
    width: 80,
    height: 80,
    backgroundColor: '#fff',
    borderWidth: 4,
    borderColor: '#000',
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodesBadge: {
    marginTop: 16,
    backgroundColor: '#000',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  nodesText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  coordsText: {
    marginTop: 8,
    color: '#059669',
    fontSize: 10,
    fontWeight: '700',
  },
  // Section header
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '900',
    fontStyle: 'italic',
  },
  refreshButton: {
    padding: 8,
  },
  // Card styles
  cardShadow: {
    position: 'absolute',
    top: 6,
    left: 6,
    right: -6,
    bottom: -6,
    backgroundColor: '#000',
    borderRadius: 24,
  },
  cardBox: {
    padding: 20,
    backgroundColor: '#fff',
    borderWidth: 4,
    borderColor: '#000',
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  lockIcon: {
    width: 56,
    height: 56,
    backgroundColor: '#f3f4f6',
    borderWidth: 3,
    borderColor: '#000',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockIconReady: {
    backgroundColor: '#34d399',
  },
  cardContent: {
    flex: 1,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  distText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#f97316',
    textTransform: 'uppercase',
  },
  rarityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  rarityText: {
    color: '#fff',
    fontSize: 8,
    fontWeight: '900',
  },
  titleText: {
    fontSize: 18,
    fontWeight: '900',
    lineHeight: 22,
  },
  privateBadge: {
    marginTop: 4,
    backgroundColor: '#4361EE',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  privateText: {
    color: '#fff',
    fontSize: 8,
    fontWeight: '900',
  },
  mintShadow: {
    position: 'absolute',
    top: 3,
    left: 3,
    right: -3,
    bottom: -3,
    backgroundColor: '#34d399',
    borderRadius: 12,
  },
  mintButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#000',
    borderRadius: 12,
  },
  mintText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '900',
  },
  // Scroll view
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 120,
    gap: 20,
  },
  // Empty state
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyTitle: {
    marginTop: 16,
    color: '#9ca3af',
    fontWeight: '900',
    fontSize: 16,
  },
  emptySubtitle: {
    marginTop: 4,
    color: '#9ca3af',
    fontSize: 12,
  },
});
