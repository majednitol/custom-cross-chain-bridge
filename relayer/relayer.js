const { ethers } = require("ethers");

// RPC URLs for source & destination chains
const SOURCE_RPC = "https://your-l2-source-rpc";
const DEST_RPC = "https://your-l2-dest-rpc";

// Private key of relayer (or use multisig for production)
const PRIVATE_KEY = "YOUR_PRIVATE_KEY";

const sourceProvider = new ethers.JsonRpcProvider(SOURCE_RPC);
const destProvider = new ethers.JsonRpcProvider(DEST_RPC);

const sourceBridgeAddress = "SOURCE_BRIDGE_CONTRACT_ADDRESS";
const destBridgeAddress = "DEST_BRIDGE_CONTRACT_ADDRESS";

const sourceBridgeAbi = [
  "event Locked(address indexed sender, uint256 amount)",
];
const destBridgeAbi = [
  "function release(address recipient, uint256 amount) external",
];

const wallet = new ethers.Wallet(PRIVATE_KEY, destProvider);
const destBridge = new ethers.Contract(destBridgeAddress, destBridgeAbi, wallet);
const sourceBridge = new ethers.Contract(sourceBridgeAddress, sourceBridgeAbi, sourceProvider);

console.log("Relayer started...");

sourceBridge.on("Locked", async (sender, amount, event) => {
  console.log(`Detected lock: ${sender} locked ${amount}`);
  // Relay to destination chain
  const tx = await destBridge.release(sender, amount);
  await tx.wait();
  console.log(`Released ${amount} tokens to ${sender} on destination chain`);
});
