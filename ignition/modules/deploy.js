const hre = require("hardhat");

async function main() {
  const WrappedToken = await hre.ethers.deployContract("WrappedToken", ["Wrapped Token", "wTKN"]);
  await WrappedToken.waitForDeployment();
  console.log("WrappedToken deployed at:", WrappedToken.target);

  const Bridge = await hre.ethers.deployContract("Bridge", [WrappedToken.target]);
  await Bridge.waitForDeployment();
  console.log("Bridge deployed at:", Bridge.target);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
