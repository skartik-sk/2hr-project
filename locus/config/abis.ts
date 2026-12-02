export const LOCUS_TOKEN_ABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address) view returns (uint256)",
  "function allowance(address,address) view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function transferFrom(address from, address to, uint256 amount) returns (bool)",
  "function mint(address to, uint256 amount)",
  "function burn(uint256 amount)",
  "event Transfer(address indexed from, address indexed to, uint256 value)",
  "event Approval(address indexed owner, address indexed spender, uint256 value)",
  "event Burn(address indexed from, uint256 value)"
] as const;

export const TREASURE_HUNT_ABI = [
  "function locusToken() view returns (address)",
  "function owner() view returns (address)",
  "function locationOracle() view returns (address)",
  "function treasures(uint256) view returns (int256 latitude, int256 longitude, uint256 radiusMeters, uint256 rewardAmount, uint8 rarity, bool isPublic, bool isClaimed, address claimer, string name, string metadataURI, uint256 createdAt)",
  "function hunterXP(address) view returns (uint256)",
  "function hunterLevel(address) view returns (uint256)",
  "function setLocationOracle(address _oracle)",
  "function createTreasure(int256 _lat, int256 _lon, uint256 _radius, uint256 _reward, uint8 _rarity, bool _isPublic, string _name, string _uri) returns (uint256)",
  "function claimTreasure(uint256 _treasureId, address _hunter)",
  "function getTreasure(uint256 _id) view returns (tuple(int256 latitude, int256 longitude, uint256 radiusMeters, uint256 rewardAmount, uint8 rarity, bool isPublic, bool isClaimed, address claimer, string name, string metadataURI, uint256 createdAt))",
  "function getTreasuresCount() view returns (uint256)",
  "function getHunterClaims(address _hunter) view returns (uint256[])",
  "function getHunterStats(address _hunter) view returns (uint256 xp, uint256 level, uint256 claimCount)",
  "function getPublicTreasures() view returns (uint256[])",
  "function getUnclaimedTreasures() view returns (uint256[])",
  "event TreasureCreated(uint256 indexed id, string name, bool isPublic, uint8 rarity, int256 lat, int256 lon)",
  "event TreasureClaimed(uint256 indexed id, address indexed hunter, uint256 reward, uint256 xpEarned)",
  "event LevelUp(address indexed hunter, uint256 newLevel)"
] as const;

export const FASTEST_FINGER_FIRST_ABI = [
  "function owner() view returns (address)",
  "function entryFee() view returns (uint256)",
  "function MAX_WINNERS() view returns (uint256)",
  "function playerWins(address) view returns (uint256)",
  "function playerGames(address) view returns (uint256)",
  "function createRound(uint256 _minParticipants) returns (uint256)",
  "function joinRound(uint256 _roundId) payable",
  "function recordWinners(uint256 _roundId, address[] _winners)",
  "function setEntryFee(uint256 _fee)",
  "function getRound(uint256 _roundId) view returns (uint256 prizePool, uint256 startTime, uint256 participantCount, bool isActive, bool isCompleted)",
  "function getRoundsCount() view returns (uint256)",
  "function getActiveRound() view returns (uint256)",
  "event RoundCreated(uint256 indexed roundId)",
  "event PlayerJoined(uint256 indexed roundId, address indexed player, uint256 poolSize)",
  "event RoundStarted(uint256 indexed roundId, uint256 participantCount)",
  "event RoundCompleted(uint256 indexed roundId, address[] winners, uint256 rewardEach)"
] as const;

export const CHAIN_REACTION_ABI = [
  "function locusToken() view returns (address)",
  "function owner() view returns (address)",
  "function PASS_TIMEOUT() view returns (uint256)",
  "function BURN_PERCENT() view returns (uint256)",
  "function totalPassed(address) view returns (uint256)",
  "function totalWon(address) view returns (uint256)",
  "function startRelay(uint256 _amount, int256 _lat, int256 _lon)",
  "function passRelay(uint256 _relayId, address _nextHolder, int256 _nextLat, int256 _nextLon)",
  "function claimTimeout(uint256 _relayId)",
  "function getRelay(uint256 _relayId) view returns (tuple(uint256 potAmount, address currentHolder, address initiator, uint256 deadline, int256 holderLat, int256 holderLon, bool isActive, bool isCompleted, uint256 passCount))",
  "function getRelayChain(uint256 _relayId) view returns (address[])",
  "function getRelaysCount() view returns (uint256)",
  "function getActiveRelays() view returns (uint256[])",
  "event RelayStarted(uint256 indexed relayId, address indexed initiator, uint256 potAmount)",
  "event RelayPassed(uint256 indexed relayId, address indexed from, address indexed to, uint256 passNumber)",
  "event RelayWon(uint256 indexed relayId, address indexed winner, uint256 reward)",
  "event RelayBurned(uint256 indexed relayId, uint256 burnedAmount)"
] as const;
