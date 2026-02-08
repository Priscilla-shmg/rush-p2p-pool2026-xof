// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.3;

import {Test, console} from "forge-std/Test.sol";
import {XOF} from "../src/ERC20.sol";
import {Oracle} from "../src/Oracle.sol";


contract ERC20test is Test {
    XOF public xof;
    address public alice;

    function setUp() public {
      vm.createSelectFork("https://eth-sepolia.g.alchemy.com/v2/MXJtV6fwX-j8vIk0onX6l");
      Oracle oracle = new Oracle(0x1a81afB8146aeFfCFc5E50e8479e826E7D55b910);
      xof = new XOF(address(oracle));
      alice = makeAddr("alice");
    }

    function test_mint() public {
        vm.startPrank(alice);

        xof.mint(alice, 2567);

        uint256 bal = xof.balanceOf(alice);

        console.log("Balance Alice:", bal);

        uint256 totalSupply = xof.totalSupply();

        console.log("Balance TotalSupply:", totalSupply);

        assertEq(bal, 1989761);
        assertEq(totalSupply, 1989761);

        vm.stopPrank();
    }
}

