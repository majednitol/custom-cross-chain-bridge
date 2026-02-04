const { ethers } = require("hardhat");

async function main() {
  const destBridgeAddress = "DEST_BRIDGE_CONTRACT_ADDRESS";
  const releaseTo = "USER_ADDRESS";
  const amount = ethers.parseUnits("10", 18);

  const bridge = await ethers.getContractAt("Bridge", destBridgeAddress);
  await bridge.release(releaseTo, amount);
  console.log("Released 10 tokens to", releaseTo);
}

main();
