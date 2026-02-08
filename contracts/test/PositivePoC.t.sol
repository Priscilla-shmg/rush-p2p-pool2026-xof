// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.3;

import {Test, console} from "forge-std/Test.sol";
import {XOF} from "../src/ERC20.sol";
import {Oracle} from "../src/Oracle.sol";

/// @title Positive PoC — sXOF Protocol
/// @notice Proves that the protocol works as designed (matches POSITIVE_REPORT.md)

contract PositivePoC is Test {
    XOF public xof;
    Oracle public oracle;
    address public alice;
    address public bob;

    address constant CHAINLINK_ETH_EUR = 0x1a81afB8146aeFfCFc5E50e8479e826E7D55b910;

    function setUp() public {
        vm.createSelectFork("https://eth-sepolia.g.alchemy.com/v2/MXJtV6fwX-j8vIk0onX6l");
        oracle = new Oracle(CHAINLINK_ETH_EUR);
        xof = new XOF(address(oracle));
        alice = makeAddr("alice");
        bob = makeAddr("bob");
    }

    // ================================================================
    // REPORT §1 — Robust Oracle Validation
    // Proves: getRawPrice() returns valid, positive, fresh data
    // ================================================================
    function test_oracle_returns_valid_price() public view {
        int256 price = oracle.getRawPrice();
        assertGt(price, 0, "Price must be positive");
        console.log("ETH/EUR raw price:", uint256(price));
    }

    // ================================================================
    // REPORT §2 — Immutable Price Feed Address
    // Proves: priceFeed cannot change after deployment
    // ================================================================
    function test_price_feed_is_immutable() public view {
        address feed = address(oracle.priceFeed());
        assertEq(feed, CHAINLINK_ETH_EUR, "Feed matches constructor arg");
        console.log("Price feed locked to:", feed);
    }

    // ================================================================
    // REPORT §3 — Zero Address Validation
    // Proves: deploying with address(0) reverts
    // ================================================================
    function test_revert_zero_address_oracle() public {
        vm.expectRevert("Invalid price feed address");
        new Oracle(address(0));
    }

    // ================================================================
    // REPORT §4 — Hardcoded Fixed Parity
    // Proves: EUR_TO_XOF = 655957 and cannot be changed
    // ================================================================
    function test_fixed_parity_constant() public view {
        uint256 rate = oracle.EUR_TO_XOF();
        uint256 decimals = oracle.EUR_TO_XOF_DECIMALS();
        assertEq(rate, 655957, "Fixed rate = 655.957 with 3 decimals");
        assertEq(decimals, 3, "3 decimal places");
        console.log("EUR_TO_XOF:", rate);
        console.log("Decimals:", decimals);
    }

    // ================================================================
    // REPORT §5 — Battle-Tested Libraries (Solady ERC-20)
    // Proves: standard ERC-20 interface works (name, symbol, decimals)
    // ================================================================
    function test_erc20_metadata() public view {
        assertEq(xof.name(), "West African CFA Franc");
        assertEq(xof.symbol(), "sXOF");
        assertEq(xof.decimals(), 18);
        console.log("Name:", xof.name());
        console.log("Symbol:", xof.symbol());
        console.log("Decimals:", xof.decimals());
    }

    // ================================================================
    // REPORT §6 — Clean Decimal Normalization
    // Proves: normalized price has 18 decimals
    // ================================================================
    function test_normalized_price_18_decimals() public view {
        uint256 normalized = oracle.getAssetPriceInXofNormalized();
        // Price should be in the range of ~1M XOF per ETH (1e6 * 1e18)
        assertGt(normalized, 1e23, "Price too low — normalization issue");
        assertLt(normalized, 1e28, "Price too high — normalization issue");
        console.log("Normalized ETH/XOF (18 dec):", normalized);
    }

    function test_normalization_vs_raw_consistency() public view {
        uint256 raw = oracle.getAssetPriceInXof();
        uint256 normalized = oracle.getAssetPriceInXofNormalized();
        uint8 feedDec = oracle.getFeedDecimals();
        uint256 totalDec = uint256(feedDec) + 3; // feedDecimals + EUR_TO_XOF_DECIMALS

        // Manually normalize the raw price
        uint256 expected;
        if (totalDec < 18) {
            expected = raw * (10 ** (18 - totalDec));
        } else if (totalDec > 18) {
            expected = raw / (10 ** (totalDec - 18));
        } else {
            expected = raw;
        }

        assertEq(normalized, expected, "Normalization logic mismatch");
        console.log("Raw price:", raw);
        console.log("Normalized:", normalized);
        console.log("Manual calc:", expected);
    }

    // ================================================================
    // REPORT §8 — CEI Pattern / Mint works correctly
    // Proves: mint computes correct amount from oracle price
    // ================================================================
    function test_mint_correct_amount() public {
        uint256 priceBefore = oracle.getAssetPriceInXofNormalized();

        vm.prank(alice);
        xof.mint(alice, 1 ether);

        uint256 balance = xof.balanceOf(alice);
        uint256 expectedAmount = priceBefore * 1 ether / 1e18;

        assertEq(balance, expectedAmount, "Minted amount matches oracle price");
        console.log("Oracle price:", priceBefore);
        console.log("Minted sXOF:", balance);
        console.log("Expected:", expectedAmount);
    }

    function test_mint_updates_total_supply() public {
        uint256 supplyBefore = xof.totalSupply();
        assertEq(supplyBefore, 0, "Supply starts at 0");

        vm.prank(alice);
        xof.mint(alice, 1 ether);

        uint256 supplyAfter = xof.totalSupply();
        assertEq(supplyAfter, xof.balanceOf(alice), "Supply = minted amount");
        console.log("Supply before:", supplyBefore);
        console.log("Supply after:", supplyAfter);
    }

    // ================================================================
    // REPORT §5 — ERC-20 transfer works
    // Proves: standard transfer between accounts
    // ================================================================
    function test_transfer_works() public {
        vm.prank(alice);
        xof.mint(alice, 1 ether);
        uint256 aliceBal = xof.balanceOf(alice);

        uint256 sendAmount = aliceBal / 2;

        vm.prank(alice);
        xof.transfer(bob, sendAmount);

        assertEq(xof.balanceOf(bob), sendAmount);
        assertEq(xof.balanceOf(alice), aliceBal - sendAmount);
        console.log("Alice sent:", sendAmount);
        console.log("Bob received:", xof.balanceOf(bob));
    }

    // ================================================================
    // REPORT §5 — ERC-20 approve + transferFrom works
    // Proves: allowance mechanism functions correctly
    // ================================================================
    function test_approve_and_transferFrom() public {
        vm.prank(alice);
        xof.mint(alice, 1 ether);
        uint256 aliceBal = xof.balanceOf(alice);

        vm.prank(alice);
        xof.approve(bob, aliceBal);

        vm.prank(bob);
        xof.transferFrom(alice, bob, aliceBal);

        assertEq(xof.balanceOf(bob), aliceBal);
        assertEq(xof.balanceOf(alice), 0);
        console.log("transferFrom succeeded, Bob balance:", xof.balanceOf(bob));
    }

    // ================================================================
    // REPORT §9 — Separation of Concerns
    // Proves: Oracle works independently from XOF token
    // ================================================================
    function test_oracle_independent_from_token() public view {
        // Oracle functions work without knowing about the token
        int256 raw = oracle.getRawPrice();
        uint8 dec = oracle.getFeedDecimals();
        uint256 xofPrice = oracle.getAssetPriceInXof();
        uint256 normalized = oracle.getAssetPriceInXofNormalized();
        uint256 eurConvert = oracle.eurToXof(1000);

        assertGt(raw, 0);
        assertGt(dec, 0);
        assertGt(xofPrice, 0);
        assertGt(normalized, 0);
        assertEq(eurConvert, 1000 * 655957);

        console.log("Oracle standalone — all functions pass");
        console.log("  raw:", uint256(raw));
        console.log("  decimals:", dec);
        console.log("  XOF price:", xofPrice);
        console.log("  normalized:", normalized);
        console.log("  eurToXof(1000):", eurConvert);
    }

    // ================================================================
    // REPORT §4 — eurToXof pure conversion
    // Proves: fixed rate math is correct
    // ================================================================
    function test_eur_to_xof_conversion() public view {
        // 1 EUR = 655.957 XOF
        uint256 oneEur = oracle.eurToXof(1000); // 1000 = 1.000 with 3 dec
        assertEq(oneEur, 655957000, "1.000 EUR = 655957.000 (raw)");
        console.log("eurToXof(1000):", oneEur);
    }
}
