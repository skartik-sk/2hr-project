// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/Locus.sol";

contract DeployLocus is Script {
    function run() external {
        // Use the private key passed via --private-key flag
        vm.startBroadcast();
        
        // 1. Deploy LocusToken
        LocusToken token = new LocusToken();
        console.log("LocusToken deployed at:", address(token));
        
        // 2. Deploy TreasureHuntGame
        TreasureHuntGame treasureHunt = new TreasureHuntGame(address(token));
        console.log("TreasureHuntGame deployed at:", address(treasureHunt));
        
        // 3. Deploy FastestFingerFirst
        FastestFingerFirst fff = new FastestFingerFirst();
        console.log("FastestFingerFirst deployed at:", address(fff));
        
        // 4. Deploy ChainReaction
        ChainReaction chainReaction = new ChainReaction(address(token));
        console.log("ChainReaction deployed at:", address(chainReaction));
        
        // 5. Set TreasureHuntGame and ChainReaction as minters
        token.setMinter(address(treasureHunt), true);
        token.setMinter(address(chainReaction), true);
        console.log("Minters configured");
        
        // 6. Create sample treasures in Bhopal for testing
        // Coordinates are multiplied by 1e6
        
        // DB Mall, Bhopal - MYTHIC treasure
        treasureHunt.createTreasure(
            23259933,   // 23.259933 lat
            77412613,   // 77.412613 lon
            50,         // 50m radius
            1000 * 10**18,  // 1000 LOCUS reward
            TreasureHuntGame.Rarity.MYTHIC,
            true,       // Public
            "CYBER BLADE",
            "ipfs://QmMythicTreasure1"
        );
        console.log("Created: CYBER BLADE (MYTHIC) at DB Mall");
        
        // VIT Bhopal - EPIC treasure  
        treasureHunt.createTreasure(
            23077352,   // 23.077352 lat
            76851013,   // 76.851013 lon
            100,        // 100m radius
            500 * 10**18,   // 500 LOCUS reward
            TreasureHuntGame.Rarity.EPIC,
            true,       // Public
            "NEON FUEL",
            "ipfs://QmEpicTreasure1"
        );
        console.log("Created: NEON FUEL (EPIC) at VIT");
        
        // Upper Lake - RARE treasure (Private - only shows when in range)
        treasureHunt.createTreasure(
            23248194,   // 23.248194 lat
            77398077,   // 77.398077 lon
            75,         // 75m radius
            100 * 10**18,   // 100 LOCUS reward
            TreasureHuntGame.Rarity.RARE,
            false,      // Private - hidden until in range
            "VOID CORE",
            "ipfs://QmRareTreasure1"
        );
        console.log("Created: VOID CORE (RARE/Private) at Upper Lake");
        
        // MP Nagar - EPIC treasure
        treasureHunt.createTreasure(
            23233108,   // 23.233108 lat
            77434204,   // 77.434204 lon
            50,         // 50m radius
            750 * 10**18,   // 750 LOCUS reward
            TreasureHuntGame.Rarity.EPIC,
            true,       // Public
            "PLASMA CORE",
            "ipfs://QmEpicTreasure2"
        );
        console.log("Created: PLASMA CORE (EPIC) at MP Nagar");
        
        // Create initial FFF round
        fff.createRound(3);  // Min 3 participants
        console.log("Created initial FFF round");
        
        vm.stopBroadcast();
        
        console.log("\n========== DEPLOYMENT SUMMARY ==========");
        console.log("Network: Monad Testnet (Chain ID: 10143)");
        console.log("LocusToken:", address(token));
        console.log("TreasureHuntGame:", address(treasureHunt));
        console.log("FastestFingerFirst:", address(fff));
        console.log("ChainReaction:", address(chainReaction));
        console.log("==========================================\n");
    }
}
