// SPDX-License-Identifier: UNLICENSED

pragma solidity ^0.8.3;

import {ERC20} from "!solady/src/tokens/ERC20.sol";
import {Oracle} from "./Oracle.sol";

contract XOF is ERC20 {
    Oracle public oracle;
    uint public constant PRICE_DECIMAL = 1e18;

    constructor(address _oracle) {
      oracle = Oracle(_oracle);
    }

    function name() public view override returns (string memory) {
        return "West African CFA Franc";
    }

    function symbol() public view override returns (string memory) {
        return "sXOF";
    }

    function decimals() public view override returns (uint8) {
        return 18;
    }

    function mint(address to, uint256 amount) public {
      uint256 xofPrice = oracle.getAssetPriceInXofNormalized();
      uint256 xofAmount = xofPrice * amount/ PRICE_DECIMAL;
      _mint(to, xofAmount);
    }

    function burn(address from, uint256 amount) public {
        _burn(from, amount);
    }
}
