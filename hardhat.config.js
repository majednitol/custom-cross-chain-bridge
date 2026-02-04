require("@nomicfoundation/hardhat-toolbox");

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: "0.8.28",
    networks: {
      hardhat: {
      chainId: 1337
    },
    customL2: {
      url: "https://mainnet-rpc.scai.network",
      accounts: ["d56a8b6b3b47b74df2b4ae8a80faeafc4c56efd16ab106096be835ca86e30f6d"]
    }
  }
};
