import {
    CHAIN_REACTION_ABI,
    FASTEST_FINGER_FIRST_ABI,
    LOCUS_TOKEN_ABI,
    TREASURE_HUNT_ABI,
} from '@/config/abis';
import { MONAD_TESTNET } from '@/config/chains';
import { getContracts } from '@/config/contracts';
import { ethers } from 'ethers';

// Types
export interface Treasure {
  id: number;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  rewardAmount: bigint;
  rarity: number; // 0=RARE, 1=EPIC, 2=MYTHIC
  isPublic: boolean;
  isClaimed: boolean;
  claimer: string;
  name: string;
  metadataURI: string;
  createdAt: number;
}

export interface HunterStats {
  xp: bigint;
  level: bigint;
  claimCount: bigint;
}

export interface FFFRound {
  prizePool: bigint;
  startTime: bigint;
  participantCount: bigint;
  isActive: boolean;
  isCompleted: boolean;
}

export interface Relay {
  potAmount: bigint;
  currentHolder: string;
  initiator: string;
  deadline: bigint;
  holderLat: bigint;
  holderLon: bigint;
  isActive: boolean;
  isCompleted: boolean;
  passCount: bigint;
}

// Get provider
export function getProvider() {
  return new ethers.JsonRpcProvider(MONAD_TESTNET.rpcUrl);
}

// Get contracts
export function getLocusTokenContract(signerOrProvider?: ethers.Signer | ethers.Provider) {
  const contracts = getContracts();
  return new ethers.Contract(
    contracts.LOCUS_TOKEN,
    LOCUS_TOKEN_ABI,
    signerOrProvider || getProvider()
  );
}

export function getTreasureHuntContract(signerOrProvider?: ethers.Signer | ethers.Provider) {
  const contracts = getContracts();
  return new ethers.Contract(
    contracts.TREASURE_HUNT,
    TREASURE_HUNT_ABI,
    signerOrProvider || getProvider()
  );
}

export function getFFFContract(signerOrProvider?: ethers.Signer | ethers.Provider) {
  const contracts = getContracts();
  return new ethers.Contract(
    contracts.FASTEST_FINGER_FIRST,
    FASTEST_FINGER_FIRST_ABI,
    signerOrProvider || getProvider()
  );
}

export function getChainReactionContract(signerOrProvider?: ethers.Signer | ethers.Provider) {
  const contracts = getContracts();
  return new ethers.Contract(
    contracts.CHAIN_REACTION,
    CHAIN_REACTION_ABI,
    signerOrProvider || getProvider()
  );
}

// ==================== TREASURE HUNT FUNCTIONS ====================

export async function fetchPublicTreasures(): Promise<Treasure[]> {
  const contract = getTreasureHuntContract();
  const ids = await contract.getPublicTreasures();
  
  const treasures: Treasure[] = [];
  for (const id of ids) {
    const t = await contract.getTreasure(id);
    treasures.push({
      id: Number(id),
      latitude: Number(t.latitude) / 1e6,
      longitude: Number(t.longitude) / 1e6,
      radiusMeters: Number(t.radiusMeters),
      rewardAmount: t.rewardAmount,
      rarity: t.rarity,
      isPublic: t.isPublic,
      isClaimed: t.isClaimed,
      claimer: t.claimer,
      name: t.name,
      metadataURI: t.metadataURI,
      createdAt: Number(t.createdAt),
    });
  }
  
  return treasures;
}

export async function fetchAllTreasures(): Promise<Treasure[]> {
  const contract = getTreasureHuntContract();
  const count = await contract.getTreasuresCount();
  
  const treasures: Treasure[] = [];
  for (let i = 0; i < Number(count); i++) {
    const t = await contract.getTreasure(i);
    treasures.push({
      id: i,
      latitude: Number(t.latitude) / 1e6,
      longitude: Number(t.longitude) / 1e6,
      radiusMeters: Number(t.radiusMeters),
      rewardAmount: t.rewardAmount,
      rarity: t.rarity,
      isPublic: t.isPublic,
      isClaimed: t.isClaimed,
      claimer: t.claimer,
      name: t.name,
      metadataURI: t.metadataURI,
      createdAt: Number(t.createdAt),
    });
  }
  
  return treasures;
}

export async function getHunterStats(address: string): Promise<HunterStats> {
  const contract = getTreasureHuntContract();
  const [xp, level, claimCount] = await contract.getHunterStats(address);
  return { xp, level, claimCount };
}

// ==================== FASTEST FINGER FIRST FUNCTIONS ====================

export async function fetchActiveFFRound(): Promise<{ id: number; round: FFFRound } | null> {
  const contract = getFFFContract();
  try {
    const activeId = await contract.getActiveRound();
    const round = await contract.getRound(activeId);
    return {
      id: Number(activeId),
      round: {
        prizePool: round[0],
        startTime: round[1],
        participantCount: round[2],
        isActive: round[3],
        isCompleted: round[4],
      },
    };
  } catch {
    return null;
  }
}

export async function joinFFFRound(signer: ethers.Signer, roundId: number, entryFee: bigint) {
  const contract = getFFFContract(signer);
  const tx = await contract.joinRound(roundId, { value: entryFee });
  await tx.wait();
  return tx;
}

export async function getEntryFee(): Promise<bigint> {
  const contract = getFFFContract();
  return await contract.entryFee();
}

// ==================== CHAIN REACTION FUNCTIONS ====================

export async function fetchActiveRelays(): Promise<{ id: number; relay: Relay }[]> {
  const contract = getChainReactionContract();
  const ids = await contract.getActiveRelays();
  
  const relays: { id: number; relay: Relay }[] = [];
  for (const id of ids) {
    const r = await contract.getRelay(id);
    relays.push({
      id: Number(id),
      relay: {
        potAmount: r.potAmount,
        currentHolder: r.currentHolder,
        initiator: r.initiator,
        deadline: r.deadline,
        holderLat: r.holderLat,
        holderLon: r.holderLon,
        isActive: r.isActive,
        isCompleted: r.isCompleted,
        passCount: r.passCount,
      },
    });
  }
  
  return relays;
}

export async function startChainRelay(
  signer: ethers.Signer,
  amount: bigint,
  lat: number,
  lon: number
) {
  // First approve the ChainReaction contract to spend tokens
  const tokenContract = getLocusTokenContract(signer);
  const contracts = getContracts();
  
  const approveTx = await tokenContract.approve(contracts.CHAIN_REACTION, amount);
  await approveTx.wait();
  
  // Then start the relay
  const chainContract = getChainReactionContract(signer);
  const latFixed = Math.round(lat * 1e6);
  const lonFixed = Math.round(lon * 1e6);
  
  const tx = await chainContract.startRelay(amount, latFixed, lonFixed);
  await tx.wait();
  return tx;
}

export async function passChainRelay(
  signer: ethers.Signer,
  relayId: number,
  nextHolder: string,
  lat: number,
  lon: number
) {
  const contract = getChainReactionContract(signer);
  const latFixed = Math.round(lat * 1e6);
  const lonFixed = Math.round(lon * 1e6);
  
  const tx = await contract.passRelay(relayId, nextHolder, latFixed, lonFixed);
  await tx.wait();
  return tx;
}

export async function claimRelayTimeout(signer: ethers.Signer, relayId: number) {
  const contract = getChainReactionContract(signer);
  const tx = await contract.claimTimeout(relayId);
  await tx.wait();
  return tx;
}

// ==================== TOKEN FUNCTIONS ====================

export async function getLocusBalance(address: string): Promise<bigint> {
  const contract = getLocusTokenContract();
  return await contract.balanceOf(address);
}

export function formatLocusAmount(amount: bigint): string {
  return ethers.formatUnits(amount, 18);
}

export function parseLocusAmount(amount: string): bigint {
  return ethers.parseUnits(amount, 18);
}

// ==================== UTILITY FUNCTIONS ====================

export function getRarityName(rarity: number): string {
  const names = ['RARE', 'EPIC', 'MYTHIC'];
  return names[rarity] || 'UNKNOWN';
}

export function getRarityColor(rarity: number): string {
  const colors = ['#9333ea', '#2563eb', '#059669']; // purple, blue, green
  return colors[rarity] || '#6b7280';
}
