// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title LocusToken
 * @dev $LOCUS - Deflationary utility token for LOCUS GameFi ecosystem
 */
contract LocusToken {
    string public constant name = "Locus";
    string public constant symbol = "LOCUS";
    uint8 public constant decimals = 18;
    uint256 public totalSupply;
    
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;
    
    address public owner;
    mapping(address => bool) public minters;
    
    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);
    event Burn(address indexed from, uint256 value);
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }
    
    modifier onlyMinter() {
        require(minters[msg.sender] || msg.sender == owner, "Not minter");
        _;
    }
    
    constructor() {
        owner = msg.sender;
        minters[msg.sender] = true;
        _mint(msg.sender, 1_000_000 * 10**18);
    }
    
    function _mint(address to, uint256 amount) internal {
        totalSupply += amount;
        balanceOf[to] += amount;
        emit Transfer(address(0), to, amount);
    }
    
    function mint(address to, uint256 amount) external onlyMinter {
        _mint(to, amount);
    }
    
    function setMinter(address _minter, bool _status) external onlyOwner {
        minters[_minter] = _status;
    }
    
    function burn(uint256 amount) external {
        require(balanceOf[msg.sender] >= amount, "Insufficient balance");
        balanceOf[msg.sender] -= amount;
        totalSupply -= amount;
        emit Burn(msg.sender, amount);
        emit Transfer(msg.sender, address(0), amount);
    }
    
    function transfer(address to, uint256 amount) external returns (bool) {
        require(balanceOf[msg.sender] >= amount, "Insufficient balance");
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
        emit Transfer(msg.sender, to, amount);
        return true;
    }
    
    function approve(address spender, uint256 amount) external returns (bool) {
        allowance[msg.sender][spender] = amount;
        emit Approval(msg.sender, spender, amount);
        return true;
    }
    
    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        require(balanceOf[from] >= amount, "Insufficient balance");
        require(allowance[from][msg.sender] >= amount, "Insufficient allowance");
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        allowance[from][msg.sender] -= amount;
        emit Transfer(from, to, amount);
        return true;
    }
}

/**
 * @title TreasureHuntGame
 * @dev Geofenced treasure hunting - Public/Private nodes with location-based minting
 * Admin can configure treasure locations, users mint when within radius
 */
contract TreasureHuntGame {
    LocusToken public locusToken;
    address public owner;
    address public locationOracle;
    
    enum Rarity { RARE, EPIC, MYTHIC }
    
    struct Treasure {
        int256 latitude;      // Latitude * 1e6 (e.g., 23.259933 -> 23259933)
        int256 longitude;     // Longitude * 1e6
        uint256 radiusMeters; // Geofence radius in meters
        uint256 rewardAmount; // $LOCUS reward
        Rarity rarity;
        bool isPublic;        // Public = visible to all, Private = only shown when in range
        bool isClaimed;
        address claimer;
        string name;
        string metadataURI;
        uint256 createdAt;
    }
    
    Treasure[] public treasures;
    mapping(address => uint256[]) public hunterClaims;
    mapping(address => uint256) public hunterXP;
    mapping(address => uint256) public hunterLevel;
    
    // XP thresholds for levels
    uint256[] public levelThresholds = [0, 100, 500, 1500, 5000, 15000];
    
    event TreasureCreated(uint256 indexed id, string name, bool isPublic, Rarity rarity, int256 lat, int256 lon);
    event TreasureClaimed(uint256 indexed id, address indexed hunter, uint256 reward, uint256 xpEarned);
    event LevelUp(address indexed hunter, uint256 newLevel);
    event OracleUpdated(address indexed newOracle);
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }
    
    modifier onlyOracle() {
        require(msg.sender == locationOracle || msg.sender == owner, "Not authorized");
        _;
    }
    
    constructor(address _tokenAddress) {
        locusToken = LocusToken(_tokenAddress);
        owner = msg.sender;
        locationOracle = msg.sender;
    }
    
    function setLocationOracle(address _oracle) external onlyOwner {
        locationOracle = _oracle;
        emit OracleUpdated(_oracle);
    }
    
    /**
     * @dev Admin creates a new treasure at a specific location
     * @param _lat Latitude multiplied by 1e6
     * @param _lon Longitude multiplied by 1e6
     * @param _radius Geofence radius in meters (e.g., 50 for 50m)
     * @param _reward Reward amount in $LOCUS (with 18 decimals)
     * @param _rarity 0=RARE, 1=EPIC, 2=MYTHIC
     * @param _isPublic Whether treasure is visible on map to everyone
     * @param _name Display name of the treasure
     * @param _uri Metadata URI for NFT/details
     */
    function createTreasure(
        int256 _lat,
        int256 _lon,
        uint256 _radius,
        uint256 _reward,
        Rarity _rarity,
        bool _isPublic,
        string memory _name,
        string memory _uri
    ) external onlyOwner returns (uint256) {
        treasures.push(Treasure({
            latitude: _lat,
            longitude: _lon,
            radiusMeters: _radius,
            rewardAmount: _reward,
            rarity: _rarity,
            isPublic: _isPublic,
            isClaimed: false,
            claimer: address(0),
            name: _name,
            metadataURI: _uri,
            createdAt: block.timestamp
        }));
        
        uint256 id = treasures.length - 1;
        emit TreasureCreated(id, _name, _isPublic, _rarity, _lat, _lon);
        return id;
    }
    
    /**
     * @dev Oracle validates user is at location and triggers claim
     * Location proof is verified off-chain by oracle before calling this
     */
    function claimTreasure(uint256 _treasureId, address _hunter) external onlyOracle {
        require(_treasureId < treasures.length, "Invalid treasure");
        Treasure storage t = treasures[_treasureId];
        require(!t.isClaimed, "Already claimed");
        
        t.isClaimed = true;
        t.claimer = _hunter;
        hunterClaims[_hunter].push(_treasureId);
        
        // Calculate XP based on rarity
        uint256 xp = _getXPForRarity(t.rarity);
        hunterXP[_hunter] += xp;
        
        // Check for level up
        _checkLevelUp(_hunter);
        
        // Mint reward tokens
        locusToken.mint(_hunter, t.rewardAmount);
        
        emit TreasureClaimed(_treasureId, _hunter, t.rewardAmount, xp);
    }
    
    function _getXPForRarity(Rarity _rarity) internal pure returns (uint256) {
        if (_rarity == Rarity.MYTHIC) return 1000;
        if (_rarity == Rarity.EPIC) return 500;
        return 100; // RARE
    }
    
    function _checkLevelUp(address _hunter) internal {
        uint256 currentXP = hunterXP[_hunter];
        uint256 currentLevel = hunterLevel[_hunter];
        
        for (uint256 i = currentLevel + 1; i < levelThresholds.length; i++) {
            if (currentXP >= levelThresholds[i]) {
                hunterLevel[_hunter] = i;
                emit LevelUp(_hunter, i);
            } else {
                break;
            }
        }
    }
    
    // View functions
    function getTreasure(uint256 _id) external view returns (Treasure memory) {
        return treasures[_id];
    }
    
    function getTreasuresCount() external view returns (uint256) {
        return treasures.length;
    }
    
    function getHunterClaims(address _hunter) external view returns (uint256[] memory) {
        return hunterClaims[_hunter];
    }
    
    function getHunterStats(address _hunter) external view returns (uint256 xp, uint256 level, uint256 claimCount) {
        return (hunterXP[_hunter], hunterLevel[_hunter], hunterClaims[_hunter].length);
    }
    
    function getPublicTreasures() external view returns (uint256[] memory) {
        uint256 count = 0;
        for (uint256 i = 0; i < treasures.length; i++) {
            if (treasures[i].isPublic && !treasures[i].isClaimed) count++;
        }
        
        uint256[] memory result = new uint256[](count);
        uint256 idx = 0;
        for (uint256 i = 0; i < treasures.length; i++) {
            if (treasures[i].isPublic && !treasures[i].isClaimed) {
                result[idx++] = i;
            }
        }
        return result;
    }
    
    function getUnclaimedTreasures() external view returns (uint256[] memory) {
        uint256 count = 0;
        for (uint256 i = 0; i < treasures.length; i++) {
            if (!treasures[i].isClaimed) count++;
        }
        
        uint256[] memory result = new uint256[](count);
        uint256 idx = 0;
        for (uint256 i = 0; i < treasures.length; i++) {
            if (!treasures[i].isClaimed) {
                result[idx++] = i;
            }
        }
        return result;
    }
}

/**
 * @title FastestFingerFirst
 * @dev Reaction-time tournament - First 5 to tap win the prize pool
 */
contract FastestFingerFirst {
    address public owner;
    
    struct GameRound {
        uint256 prizePool;
        uint256 startTime;
        uint256 minParticipants;
        address[] participants;
        address[] winners;
        bool isActive;
        bool isCompleted;
    }
    
    GameRound[] public rounds;
    uint256 public entryFee = 0.01 ether;
    uint256 public constant MAX_WINNERS = 5;
    
    mapping(address => uint256) public playerWins;
    mapping(address => uint256) public playerGames;
    
    event RoundCreated(uint256 indexed roundId);
    event PlayerJoined(uint256 indexed roundId, address indexed player, uint256 poolSize);
    event RoundStarted(uint256 indexed roundId, uint256 participantCount);
    event RoundCompleted(uint256 indexed roundId, address[] winners, uint256 rewardEach);
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }
    
    constructor() {
        owner = msg.sender;
    }
    
    function createRound(uint256 _minParticipants) external onlyOwner returns (uint256) {
        rounds.push(GameRound({
            prizePool: 0,
            startTime: block.timestamp,
            minParticipants: _minParticipants,
            participants: new address[](0),
            winners: new address[](0),
            isActive: true,
            isCompleted: false
        }));
        
        uint256 id = rounds.length - 1;
        emit RoundCreated(id);
        return id;
    }
    
    function joinRound(uint256 _roundId) external payable {
        require(_roundId < rounds.length, "Invalid round");
        GameRound storage r = rounds[_roundId];
        require(r.isActive, "Round not active");
        require(!r.isCompleted, "Round completed");
        require(msg.value >= entryFee, "Insufficient fee");
        
        // Check not already joined
        for (uint256 i = 0; i < r.participants.length; i++) {
            require(r.participants[i] != msg.sender, "Already joined");
        }
        
        r.participants.push(msg.sender);
        r.prizePool += msg.value;
        playerGames[msg.sender]++;
        
        emit PlayerJoined(_roundId, msg.sender, r.prizePool);
    }
    
    /**
     * @dev Server records winners based on reaction times (validated off-chain)
     * Winners array should be ordered by fastest reaction time
     */
    function recordWinners(uint256 _roundId, address[] memory _winners) external onlyOwner {
        require(_roundId < rounds.length, "Invalid round");
        GameRound storage r = rounds[_roundId];
        require(r.isActive, "Round not active");
        require(!r.isCompleted, "Already completed");
        require(_winners.length > 0 && _winners.length <= MAX_WINNERS, "Invalid winners count");
        
        r.isActive = false;
        r.isCompleted = true;
        r.winners = _winners;
        
        uint256 rewardEach = r.prizePool / _winners.length;
        
        for (uint256 i = 0; i < _winners.length; i++) {
            playerWins[_winners[i]]++;
            payable(_winners[i]).transfer(rewardEach);
        }
        
        emit RoundCompleted(_roundId, _winners, rewardEach);
    }
    
    function setEntryFee(uint256 _fee) external onlyOwner {
        entryFee = _fee;
    }
    
    function getRound(uint256 _roundId) external view returns (
        uint256 prizePool,
        uint256 startTime,
        uint256 participantCount,
        bool isActive,
        bool isCompleted
    ) {
        GameRound storage r = rounds[_roundId];
        return (r.prizePool, r.startTime, r.participants.length, r.isActive, r.isCompleted);
    }
    
    function getRoundsCount() external view returns (uint256) {
        return rounds.length;
    }
    
    function getActiveRound() external view returns (uint256) {
        for (uint256 i = rounds.length; i > 0; i--) {
            if (rounds[i-1].isActive) return i-1;
        }
        revert("No active round");
    }
}

/**
 * @title ChainReaction  
 * @dev Location-based relay game - Pass the torch or lose 10%
 */
contract ChainReaction {
    LocusToken public locusToken;
    address public owner;
    
    struct Relay {
        uint256 potAmount;
        address currentHolder;
        address initiator;
        uint256 deadline;      // Unix timestamp
        int256 holderLat;      // Current holder's latitude * 1e6
        int256 holderLon;      // Current holder's longitude * 1e6
        bool isActive;
        bool isCompleted;
        uint256 passCount;
    }
    
    Relay[] public relays;
    mapping(uint256 => address[]) public relayChain;
    
    uint256 public constant PASS_TIMEOUT = 30; // 30 seconds to pass
    uint256 public constant BURN_PERCENT = 10; // 10% burn on timeout
    
    mapping(address => uint256) public totalPassed;
    mapping(address => uint256) public totalWon;
    
    event RelayStarted(uint256 indexed relayId, address indexed initiator, uint256 potAmount);
    event RelayPassed(uint256 indexed relayId, address indexed from, address indexed to, uint256 passNumber);
    event RelayWon(uint256 indexed relayId, address indexed winner, uint256 reward);
    event RelayBurned(uint256 indexed relayId, uint256 burnedAmount);
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }
    
    constructor(address _tokenAddress) {
        locusToken = LocusToken(_tokenAddress);
        owner = msg.sender;
    }
    
    /**
     * @dev Start a new relay by locking $LOCUS tokens in the pot
     */
    function startRelay(uint256 _amount, int256 _lat, int256 _lon) external {
        require(_amount > 0, "Amount must be > 0");
        require(locusToken.transferFrom(msg.sender, address(this), _amount), "Transfer failed");
        
        relays.push(Relay({
            potAmount: _amount,
            currentHolder: msg.sender,
            initiator: msg.sender,
            deadline: block.timestamp + PASS_TIMEOUT,
            holderLat: _lat,
            holderLon: _lon,
            isActive: true,
            isCompleted: false,
            passCount: 0
        }));
        
        uint256 id = relays.length - 1;
        relayChain[id].push(msg.sender);
        
        emit RelayStarted(id, msg.sender, _amount);
    }
    
    /**
     * @dev Pass the relay to the next person (must be called by current holder)
     * Location validation happens off-chain before this call
     */
    function passRelay(uint256 _relayId, address _nextHolder, int256 _nextLat, int256 _nextLon) external {
        require(_relayId < relays.length, "Invalid relay");
        Relay storage r = relays[_relayId];
        require(r.isActive, "Relay not active");
        require(!r.isCompleted, "Relay completed");
        require(msg.sender == r.currentHolder, "Not current holder");
        require(block.timestamp <= r.deadline, "Timeout - claim instead");
        require(_nextHolder != address(0), "Invalid next holder");
        
        r.currentHolder = _nextHolder;
        r.deadline = block.timestamp + PASS_TIMEOUT;
        r.holderLat = _nextLat;
        r.holderLon = _nextLon;
        r.passCount++;
        
        relayChain[_relayId].push(_nextHolder);
        totalPassed[msg.sender]++;
        
        emit RelayPassed(_relayId, msg.sender, _nextHolder, r.passCount);
    }
    
    /**
     * @dev Claim the pot when timeout occurs - burns 10%, winner gets 90%
     */
    function claimTimeout(uint256 _relayId) external {
        require(_relayId < relays.length, "Invalid relay");
        Relay storage r = relays[_relayId];
        require(r.isActive, "Relay not active");
        require(!r.isCompleted, "Already completed");
        require(block.timestamp > r.deadline, "Not timed out yet");
        
        r.isActive = false;
        r.isCompleted = true;
        
        uint256 burnAmount = (r.potAmount * BURN_PERCENT) / 100;
        uint256 winAmount = r.potAmount - burnAmount;
        
        address winner = r.currentHolder;
        totalWon[winner]++;
        
        // Burn 10%
        locusToken.burn(burnAmount);
        
        // Send 90% to winner
        require(locusToken.transfer(winner, winAmount), "Transfer failed");
        
        emit RelayBurned(_relayId, burnAmount);
        emit RelayWon(_relayId, winner, winAmount);
    }
    
    // View functions
    function getRelay(uint256 _relayId) external view returns (Relay memory) {
        return relays[_relayId];
    }
    
    function getRelayChain(uint256 _relayId) external view returns (address[] memory) {
        return relayChain[_relayId];
    }
    
    function getRelaysCount() external view returns (uint256) {
        return relays.length;
    }
    
    function getActiveRelays() external view returns (uint256[] memory) {
        uint256 count = 0;
        for (uint256 i = 0; i < relays.length; i++) {
            if (relays[i].isActive) count++;
        }
        
        uint256[] memory result = new uint256[](count);
        uint256 idx = 0;
        for (uint256 i = 0; i < relays.length; i++) {
            if (relays[i].isActive) {
                result[idx++] = i;
            }
        }
        return result;
    }
}
