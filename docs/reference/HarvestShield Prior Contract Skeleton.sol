// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @notice Test/demo recorder for one cumulative weather + price settlement per season.
/// @dev No premiums, escrow, token transfers, or real-world payout. Oracle inputs are trusted demo inputs.
contract HarvestShieldSeasonalSettlementMVP {
    address public admin;
    address public oracle;
    uint256 public nextPolicyId = 1;

    struct Policy {
        bytes32 seasonRef;
        uint64 seasonStart;
        uint64 seasonEnd;
        uint256 priceFloor; // Currency units per covered quantity unit.
        uint256 coveredQuantity;
        uint256 weatherStressTrigger;
        uint256 weatherBenefit;
        uint256 maxPayout;
        bool settled;
        uint256 weatherPayout;
        uint256 pricePayout;
        uint256 amountDue;
    }

    mapping(uint256 => Policy) public policies;

    event OracleChanged(address indexed oldOracle, address indexed newOracle);
    event PolicyCreated(uint256 indexed policyId, bytes32 indexed seasonRef, uint64 seasonStart, uint64 seasonEnd);
    event SeasonSettled(
        uint256 indexed policyId,
        uint256 cumulativeWeatherStress,
        uint256 cumulativePriceShortfallPerUnit,
        uint256 weatherPayout,
        uint256 pricePayout,
        uint256 amountDue
    );

    modifier onlyAdmin() { require(msg.sender == admin, "not admin"); _; }
    modifier onlyOracle() { require(msg.sender == oracle, "not oracle"); _; }

    constructor(address initialOracle) {
        require(initialOracle != address(0), "zero oracle");
        admin = msg.sender;
        oracle = initialOracle;
    }

    function setOracle(address newOracle) external onlyAdmin {
        require(newOracle != address(0), "zero oracle");
        emit OracleChanged(oracle, newOracle);
        oracle = newOracle;
    }

    /// @notice Create fixed demo terms before the season starts. No personal data on-chain.
    function createPolicy(
        bytes32 seasonRef,
        uint64 seasonStart,
        uint64 seasonEnd,
        uint256 priceFloor,
        uint256 coveredQuantity,
        uint256 weatherStressTrigger,
        uint256 weatherBenefit,
        uint256 maxPayout
    ) external onlyAdmin returns (uint256 policyId) {
        require(seasonRef != bytes32(0), "empty season ref");
        require(seasonStart > block.timestamp && seasonEnd > seasonStart, "invalid dates");
        require(coveredQuantity > 0 && maxPayout > 0, "invalid quantity or cap");
        policyId = nextPolicyId++;
        policies[policyId] = Policy({
            seasonRef: seasonRef,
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
            amountDue: 0
        });
        emit PolicyCreated(policyId, seasonRef, seasonStart, seasonEnd);
    }

    /// @notice Settle once after season end using cumulative season metrics.
    /// @param cumulativeWeatherStress Pre-aggregated season score; larger means worse stress.
    /// @param cumulativePriceShortfallPerUnit Sum of weighted interval shortfalls below priceFloor,
    ///        in the same currency/unit scale as priceFloor. This is an oracle-provided demo metric.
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
        uint256 amountDue = gross > p.maxPayout ? p.maxPayout : gross;

        p.settled = true;
        p.weatherPayout = weatherPayout;
        p.pricePayout = pricePayout;
        p.amountDue = amountDue;
        emit SeasonSettled(policyId, cumulativeWeatherStress, cumulativePriceShortfallPerUnit,
            weatherPayout, pricePayout, amountDue);
    }

    function getSettlement(uint256 policyId)
        external view returns (bool settled, uint256 weatherPayout, uint256 pricePayout, uint256 amountDue)
    {
        Policy storage p = policies[policyId];
        require(p.seasonEnd != 0, "unknown policy");
        return (p.settled, p.weatherPayout, p.pricePayout, p.amountDue);
    }
}
