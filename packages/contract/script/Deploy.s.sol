// SPDX-License-Identifier: MIT
pragma solidity ^0.8.33;

import {Script} from "forge-std/Script.sol";
import {BinusHailing} from "../src/BinusHailing.sol";

/**
 * @title DeployBinusHailing
 * @dev Script untuk deploy BinusHailing contract ke Ethereum
 */
contract DeployBinusHailing is Script {
    
    BinusHailing public binusContract;
    
    // Constructor untuk mengatur deployment dengan msg.sender
    function setUp() public {}
    
    /**
     * @dev Fungsi main untuk deploy contract
     * Dijalankan dengan: forge script script/Deploy.s.sol:DeployBinusHailing --rpc-url <RPC_URL> --private-key <PRIVATE_KEY> --broadcast
     */
    function run() public {
        // Ambil private key dari environment variable
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        
        // Start broadcast (untuk set msg.sender ke deployer)
        vm.startBroadcast(deployerPrivateKey);
        
        // Deploy contract
        binusContract = new BinusHailing();
        
        // End broadcast
        vm.stopBroadcast();
        
        // Print contract address
        console.log("BinusHailing Contract deployed at:", address(binusContract));
    }
}

// Untuk import console (opsional)
import {console} from "forge-std/console.sol";

