require("dotenv").config();
const HDWalletProvider = require("@truffle/hdwallet-provider");

const alchemyApiKey = process.env.ALCHEMY_API_KEY;
const accountAddr = process.env.ACCOUNT_ADDRESS;

module.exports = {
  contracts_build_directory: "./abis",
  networks: {
    development: {
      host: "127.0.0.1",
      port: 7545,
      network_id: "*", // Match any network id
    },

    sepolia: {
      provider: () => {
        const privateKey = process.env.PRIVATE_KEY;
        return new HDWalletProvider(
          [privateKey],
          `https://eth-sepolia.g.alchemy.com/v2/${alchemyApiKey}`  // 🔥 Alchemy endpoint
        );
      },
      from: accountAddr,
      network_id: 11155111, // Sepolia's id
      timeoutBlocks: 200,
      networkCheckTimeout: 1000000, 
      confirmations: 2,
      skipDryRun: true,
    },
  },

  mocha: {
    // reporter options...
  },

  test_directory: "./src/test",

  compilers: {
    solc: {
      version: "0.8.19",
    },
  },

  plugins: ["solidity-coverage"],
};
