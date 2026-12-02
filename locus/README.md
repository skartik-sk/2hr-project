# LOCUS ⚡ - Geospatial GameFi on Monad

A location-based treasure hunting game built with Expo, React Native, and smart contracts on **Monad Testnet**.

## 🎮 Features

- **Treasure Hunt**: Find and mint location-based treasures when you're within 50m of the target
- **Fastest Finger First (FFF)**: Reaction-based game where fastest hunters win the prize pool
- **Chain Reaction**: Pass-the-relay game with 30s timeout and 10% burn penalty
- **Web3 Wallet**: Connect via Reown AppKit (WalletConnect)
- **$LOCUS Token**: In-game ERC20 token for rewards and staking

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` and add your Reown Project ID from [cloud.reown.com](https://cloud.reown.com/)

### 3. Start the App

```bash
npx expo start
```

Scan the QR code with Expo Go on your phone.

---

## 📜 Smart Contracts (Monad Testnet)

### Contract Architecture

| Contract | Description |
|----------|-------------|
| `LocusToken` | ERC20 token with mint/burn, minter roles |
| `TreasureHuntGame` | Location-based treasure creation & claiming |
| `FastestFingerFirst` | Reaction game with prize pools |
| `ChainReaction` | Relay game with timeout penalties |

### Deploy Contracts

1. **Install Foundry**
   ```bash
   curl -L https://foundry.paradigm.xyz | bash
   foundryup
   ```

2. **Set up environment**
   ```bash
   cd contracts
   cp ../.env.example .env
   # Add your PRIVATE_KEY to .env
   ```

3. **Deploy to Monad Testnet**
   ```bash
   forge script script/Deploy.s.sol:DeployLocus \
     --rpc-url https://testnet-rpc.monad.xyz \
     --broadcast \
     --verify
   ```

4. **Update contract addresses**
   
   After deployment, copy the addresses to `config/contracts.ts`

### Monad Testnet Details

- **Chain ID**: 10143
- **RPC URL**: `https://testnet-rpc.monad.xyz`
- **Explorer**: `https://testnet.monadvision.com`
- **Faucet**: Get testnet MON from Discord

---

## 🏗️ Project Structure

```
locus/
├── app/                    # Expo Router screens
│   ├── (tabs)/
│   │   ├── index.tsx       # Hunt screen
│   │   ├── arcade.tsx      # Games screen  
│   │   └── profile.tsx     # Profile & vault
│   └── _layout.tsx         # Root layout with AppKit
├── config/
│   ├── appkit.ts           # Reown AppKit config
│   ├── chains.ts           # Monad chain definition
│   ├── contracts.ts        # Contract addresses
│   └── abis.ts             # Contract ABIs
├── contracts/
│   ├── src/
│   │   └── Locus.sol       # All smart contracts
│   └── script/
│       └── Deploy.s.sol    # Deployment script
├── services/
│   ├── blockchain.ts       # Contract interaction functions
│   └── location.ts         # GPS & geofencing utilities
└── tailwind.config.js      # NativeWind theme colors
```

---

## 🎨 Design System

### Colors

| Name | Hex | Usage |
|------|-----|-------|
| Clean Slate | `#F0F4F8` | Background |
| Energy Orange | `#FF6B35` | Chain Reaction, CTAs |
| Royal Indigo | `#4361EE` | FFF, Primary brand |
| Neon Mint | `#00F5D4` | Success states |

### Rarity Tiers

- 🟣 **RARE** - Common treasures
- 🔵 **EPIC** - Valuable finds
- 🟢 **MYTHIC** - Legendary loot

---

## 🔐 How It Works

### Treasure Claiming Flow

1. Admin creates treasure with GPS coordinates via contract
2. User scans for nearby treasures (GPS)
3. When within 50m radius, MINT button activates
4. Backend/Oracle validates location off-chain
5. If valid, contract mints $LOCUS + awards XP

### Fastest Finger First

1. Users join round with entry fee (100 $LOCUS)
2. At random time, "TAP!" appears
3. First 5 hunters to tap win prize pool share

### Chain Reaction

1. User starts relay with stake (100 $LOCUS)
2. Must pass to next hunter within 30 seconds
3. Chain continues until someone times out
4. Timeout = 10% stake burned, remainder to last holder

---

## 📱 Running on Device

### iOS Simulator
```bash
npx expo run:ios
```

### Android Emulator
```bash
npx expo run:android
```

### Physical Device (Expo Go)
```bash
npx expo start
# Scan QR code with Expo Go app
```

---

## 🛠️ Development

### Type Checking
```bash
npx tsc --noEmit
```

### Lint
```bash
npm run lint
```

### Reset Project
```bash
npm run reset-project
```

---

## 📄 License

MIT

---

Built with ⚡ for Monad
