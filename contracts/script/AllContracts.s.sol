// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.13;

import {Script, console} from "forge-std/Script.sol";
import {XOF} from "../src/ERC20.sol";
import {Oracle} from "../src/Oracle.sol";

contract AllContract is Script {

  function run() public {
    vm.startBroadcast();

    Oracle oracle = new Oracle(0x1a81afB8146aeFfCFc5E50e8479e826E7D55b910);
    console.log("Deployed at:", address(oracle));

    XOF xof = new XOF(address(oracle));
    console.log("Xof deployed at:", address(xof)

    vm.stopBroadcast();
  }
}
