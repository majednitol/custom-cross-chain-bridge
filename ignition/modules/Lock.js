const { ethers } = require("hardhat");

async function main() {
  const [signer] = await ethers.getSigners();
  const tokenAddress = "TOKEN_ADDRESS_TO_LOCK";
  const bridgeAddress = "BRIDGE_CONTRACT_ADDRESS";

  const token = await ethers.getContractAt("IERC20", tokenAddress);
  await token.approve(bridgeAddress, ethers.parseUnits("10", 18));

  const bridge = await ethers.getContractAt("Bridge", bridgeAddress);
  await bridge.lock(tokenAddress, ethers.parseUnits("10", 18));
  console.log("Locked 10 tokens");
}

main();
