// SPDX-License-Identifier: MIT
pragma solidity ^0.8.33;

/**
 * @title HelperConfig
 * @dev Helper script untuk setup konfigurasi per network
 */
contract HelperConfig {
    
    // Network configuration
    struct NetworkConfig {
        string name;
        uint256 chainId;
        string rpcUrl;
    }
    
    mapping(uint256 => NetworkConfig) public networkConfigs;
    
    constructor() {
        networkConfigs[11155111] = NetworkConfig({
            name: "Sepolia",
            chainId: 11155111,
            rpcUrl: "https://sepolia.infura.io/v3"
        });

        networkConfigs[1] = NetworkConfig({
            name: "Ethereum Mainnet",
            chainId: 1,
            rpcUrl: "https://eth-mainnet.g.alchemy.com/v2"
        });

        networkConfigs[31337] = NetworkConfig({
            name: "Hardhat Local",
            chainId: 31337,
            rpcUrl: "http://127.0.0.1:8545"
        });
    }
    
    function getNetworkConfig(uint256 _chainId) 
        public 
        view 
        returns (NetworkConfig memory) 
    {
        return networkConfigs[_chainId];
    }
}

