// SPDX-License-Identifier: MIT
pragma solidity ^0.8.33;

import {Script} from "forge-std/Script.sol";
import {VitalikRideSharing} from "../src/VitalikRideSharing.sol";

/**
 * @title DeployVitalikRideSharing
 * @dev Script untuk deploy VitalikRideSharing contract ke Ethereum
 */
contract DeployVitalikRideSharing is Script {
    
    VitalikRideSharing public vitalikContract;
    
    // Constructor untuk mengatur deployment dengan msg.sender
    function setUp() public {}
    
    /**
     * @dev Fungsi main untuk deploy contract
     * Dijalankan dengan: forge script script/Deploy.s.sol:DeployVitalikRideSharing --rpc-url <RPC_URL> --private-key <PRIVATE_KEY> --broadcast
     */
    function run() public {
        // Ambil private key dari environment variable
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        
        // Start broadcast (untuk set msg.sender ke deployer)
        vm.startBroadcast(deployerPrivateKey);
        
        // Deploy contract
        vitalikContract = new VitalikRideSharing();
        
        // End broadcast
        vm.stopBroadcast();
        
        // Print contract address
        console.log("VitalikRideSharing Contract deployed at:", address(vitalikContract));
    }
}

// Untuk import console (opsional)
import {console} from "forge-std/console.sol";

