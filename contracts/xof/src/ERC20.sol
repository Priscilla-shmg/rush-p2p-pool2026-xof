// SPDX-License-Identifier: UNLICENSED

pragma solidity ^0.8.3;

import {ERC20} from "!solady/src/tokens/ERC20.sol";

contract XOF is ERC20 {
    function name() public view override returns (string memory) {
        return "FRANC CFA";
    }

    function symbol() public view override returns (string memory) {
        return "sXOF";
    }

    function decimals() public view override returns (uint8) {
        return 18;
    }

    function mint(address to, uint256 amount) public {
        _mint(to, amount);
    }

    function burn(address from, uint256 amount) public {
        _burn(from, amount);
    }
}
