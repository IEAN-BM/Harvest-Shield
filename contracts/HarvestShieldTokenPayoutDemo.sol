// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @notice TESTNET DEMO TOKEN ONLY. Has no real value; do not use for production.
contract HarvestShieldDemoToken {
    string public constant name = "HarvestShield Demo Token";
    string public constant symbol = "HSD";
    uint8 public constant decimals = 18;
    uint256 public totalSupply;
    address public immutable owner;

    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);

    modifier onlyOwner() {
        require(msg.sender == owner, "not token owner");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function mint(address to, uint256 amount) external onlyOwner {
        require(to != address(0), "zero recipient");
        totalSupply += amount;
        balanceOf[to] += amount;
        emit Transfer(address(0), to, amount);
    }

    function approve(address spender, uint256 amount) external returns (bool) {
        allowance[msg.sender][spender] = amount;
        emit Approval(msg.sender, spender, amount);
        return true;
    }

    function transfer(address to, uint256 amount) external returns (bool) {
        _transfer(msg.sender, to, amount);
        return true;
    }

    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        uint256 permitted = allowance[from][msg.sender];
        require(permitted >= amount, "allowance too low");
        if (permitted != type(uint256).max) {
            allowance[from][msg.sender] = permitted - amount;
        }
        _transfer(from, to, amount);
        return true;
    }

    function _transfer(address from, address to, uint256 amount) internal {
        require(to != address(0), "zero recipient");
        require(balanceOf[from] >= amount, "balance too low");
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        emit Transfer(from, to, amount);
    }
}

interface IHarvestShieldDemoToken {
    function balanceOf(address account) external view returns (uint256);
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
}

/// @notice Demo: cumulative weather + price settlement, then one test-token transfer at season end.
/// @dev Not production insurance code. Oracle inputs and policy terms are trusted demo inputs.
contract HarvestShieldTokenPayoutDemo {
    address public admin;
    address public oracle;
    IHarvestShieldDemoToken public immutable payoutToken;
    uint256 public nextPolicyId = 1;
    mapping(bytes32 => bool) public usedSeasonRefs;
    mapping(bytes32 => uint256) public policyIdForSeasonRef;

    struct Policy {
        bytes32 seasonRef;
        address farmerWallet;
        uint64 seasonStart;
        uint64 seasonEnd;
        uint256 priceFloor;
        uint256 coveredQuantity;
        uint256 weatherStressTrigger;
        uint256 weatherBenefit;
        uint256 maxPayout;
        bool settled;
        uint256 weatherPayout;
        uint256 pricePayout;
        uint256 amountPaid;
    }

    mapping(uint256 => Policy) public policies;

    event OracleChanged(address indexed oldOracle, address indexed newOracle);
    event PolicyCreated(uint256 indexed policyId, bytes32 indexed seasonRef, address indexed farmerWallet);
    event ReserveFunded(address indexed funder, uint256 amount);
    event SeasonPaid(
        uint256 indexed policyId,
        uint256 cumulativeWeatherStress,
        uint256 cumulativePriceShortfallPerUnit,
        uint256 weatherPayout,
        uint256 pricePayout,
        uint256 amountPaid
    );

    modifier onlyAdmin() {
        require(msg.sender == admin, "not admin");
        _;
    }

    modifier onlyOracle() {
        require(msg.sender == oracle, "not oracle");
        _;
    }

    constructor(address initialOracle, address demoToken) {
        require(initialOracle != address(0) && demoToken != address(0), "zero address");
        admin = msg.sender;
        oracle = initialOracle;
        payoutToken = IHarvestShieldDemoToken(demoToken);
    }

    function setOracle(address newOracle) external onlyAdmin {
        require(newOracle != address(0), "zero oracle");
        emit OracleChanged(oracle, newOracle);
        oracle = newOracle;
    }

    function createPolicy(
        bytes32 seasonRef,
        address farmerWallet,
        uint64 seasonStart,
        uint64 seasonEnd,
        uint256 priceFloor,
        uint256 coveredQuantity,
        uint256 weatherStressTrigger,
        uint256 weatherBenefit,
        uint256 maxPayout
    ) external onlyAdmin returns (uint256 policyId) {
        require(seasonRef != bytes32(0), "empty season ref");
        require(farmerWallet != address(0), "zero farmer wallet");
        require(seasonEnd > seasonStart, "invalid dates");
        require(coveredQuantity > 0 && maxPayout > 0, "invalid quantity or cap");
        require(!usedSeasonRefs[seasonRef], "season already insured");

        usedSeasonRefs[seasonRef] = true;
        policyId = nextPolicyId++;
        policyIdForSeasonRef[seasonRef] = policyId;
        policies[policyId] = Policy({
            seasonRef: seasonRef,
            farmerWallet: farmerWallet,
            seasonStart: seasonStart,
            seasonEnd: seasonEnd,
            priceFloor: priceFloor,
            coveredQuantity: coveredQuantity,
            weatherStressTrigger: weatherStressTrigger,
            weatherBenefit: weatherBenefit,
            maxPayout: maxPayout,
            settled: false,
            weatherPayout: 0,
            pricePayout: 0,
            amountPaid: 0
        });
        emit PolicyCreated(policyId, seasonRef, farmerWallet);
    }

    /// @notice Pull demo tokens into the payout reserve. Caller must approve this contract first.
    function fundReserve(uint256 amount) external onlyAdmin {
        require(amount > 0, "zero amount");
        require(payoutToken.transferFrom(msg.sender, address(this), amount), "funding failed");
        emit ReserveFunded(msg.sender, amount);
    }

    /// @notice One settlement and one token payout, after the full season ends.
    /// @dev Payout values are in the token's smallest units. Demo inputs must use consistent units.
    function settleSeason(
        uint256 policyId,
        uint256 cumulativeWeatherStress,
        uint256 cumulativePriceShortfallPerUnit
    ) external onlyOracle {
        Policy storage p = policies[policyId];
        require(p.seasonEnd != 0, "unknown policy");
        require(block.timestamp >= p.seasonEnd, "season not ended");
        require(!p.settled, "already settled");

        uint256 weatherPayout = cumulativeWeatherStress >= p.weatherStressTrigger ? p.weatherBenefit : 0;
        uint256 pricePayout = cumulativePriceShortfallPerUnit * p.coveredQuantity;
        uint256 gross = weatherPayout + pricePayout;
        uint256 amountPaid = gross > p.maxPayout ? p.maxPayout : gross;
        require(payoutToken.balanceOf(address(this)) >= amountPaid, "reserve too low");

        // Mark settled before external token call; a failed transfer reverts the whole transaction.
        p.settled = true;
        p.weatherPayout = weatherPayout;
        p.pricePayout = pricePayout;
        p.amountPaid = amountPaid;

        if (amountPaid > 0) {
            require(payoutToken.transfer(p.farmerWallet, amountPaid), "payout transfer failed");
        }

        emit SeasonPaid(
            policyId,
            cumulativeWeatherStress,
            cumulativePriceShortfallPerUnit,
            weatherPayout,
            pricePayout,
            amountPaid
        );
    }

    function getSettlement(uint256 policyId)
        external
        view
        returns (bool settled, uint256 weatherPayout, uint256 pricePayout, uint256 amountPaid)
    {
        Policy storage p = policies[policyId];
        require(p.seasonEnd != 0, "unknown policy");
        return (p.settled, p.weatherPayout, p.pricePayout, p.amountPaid);
    }
}
