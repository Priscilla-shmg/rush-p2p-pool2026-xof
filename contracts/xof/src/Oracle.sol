// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@chainlink/local/src/data-feeds/interfaces/AggregatorV3Interface.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract SimplePriceOracle is ReentrancyGuard, Ownable {

    AggregatorV3Interface public immutable priceFeed;
    uint256 public constant MAX_STALENESS = 86400; // 1 heure

    // Taux fixe EUR -> XOF (pegged par traité)
    // 655957 = 655.957 XOF pour 1 EUR (3 décimales de précision)
    uint256 public constant EUR_TO_XOF = 655957;
    uint256 public constant EUR_TO_XOF_DECIMALS = 3;

    constructor(address _priceFeed) Ownable(msg.sender) {
        require(_priceFeed != address(0), "Invalid price feed address");
        priceFeed = AggregatorV3Interface(_priceFeed);
    }

    /// @notice Récupère le prix brut depuis l'oracle Chainlink (ex: ETH/EUR)
    function getRawPrice() public view returns (int256) {
        (
            uint80 roundId,
            int256 answer,
            ,
            uint256 updatedAt,
            uint80 answeredInRound
        ) = priceFeed.latestRoundData();

        require(answer > 0, "Invalid price");
        require(updatedAt > 0, "Round not complete");
        require(answeredInRound >= roundId, "Stale answer");
        require(block.timestamp - updatedAt <= MAX_STALENESS, "Price too old");

        return answer;
    }

    /// @notice Récupère les décimales du price feed Chainlink
    function getFeedDecimals() public view returns (uint8) {
        return priceFeed.decimals();
    }

    /// @notice Convertit 1 EUR en XOF (taux fixe)
    /// @return xofAmount en XOF avec 3 décimales (ex: 655957 = 655.957 XOF)
    function eurToXof(uint256 eurAmount) public pure returns (uint256) {
        return eurAmount * EUR_TO_XOF;
    }

    /// @notice Convertit le prix de l'asset (ex: ETH/EUR) en XOF
    /// @return Prix en XOF avec (feedDecimals + EUR_TO_XOF_DECIMALS) décimales
    function getAssetPriceInXof() public view returns (uint256) {
        int256 priceInEur = getRawPrice();
        uint256 priceInXof = uint256(priceInEur) * EUR_TO_XOF;
        return priceInXof;
    }

    /// @notice Convertit le prix de l'asset en XOF normalisé sur 18 décimales
    /// @return Prix en XOF avec 18 décimales
    function getAssetPriceInXofNormalized() public view returns (uint256) {
        int256 priceInEur = getRawPrice();
        uint8 feedDecimals = getFeedDecimals();

        // priceInEur a `feedDecimals` décimales
        // EUR_TO_XOF a `EUR_TO_XOF_DECIMALS` décimales
        // Total: feedDecimals + EUR_TO_XOF_DECIMALS décimales
        uint256 rawXof = uint256(priceInEur) * EUR_TO_XOF;
        uint256 totalDecimals = uint256(feedDecimals) + EUR_TO_XOF_DECIMALS;

        if (totalDecimals < 18) {
            return rawXof * (10 ** (18 - totalDecimals));
        } else if (totalDecimals > 18) {
            return rawXof / (10 ** (totalDecimals - 18));
        }
        return rawXof;
    }
}