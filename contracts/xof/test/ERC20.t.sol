// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.3;

import {Test, console} from "forge-std/Test.sol";
import {XOF} from "../src/ERC20.sol";

contract ERC20test is Test {
    XOF public xof;
    address public alice;

    function setUp() public {
        xof = new XOF();
        alice = makeAddr("alice");
    }

    function test_mint() public {
        vm.startPrank(msg.sender);

        xof.mint(alice, 2567);

        uint256 bal = xof.balanceOf(alice);

        console.log("Balance Alice:", bal);

        uint256 totalSupply = xof.totalSupply();

        console.log("Balance TotalSupply:", totalSupply);

        assertEq(bal, 2567);
        assertEq(totalSupply, 2567);

        vm.stopPrank();
    }
}

