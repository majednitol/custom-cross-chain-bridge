const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Custom Cross-Chain Bridge - Bi-Directional", function () {
  let owner, user, relayer;
  let Token, token;
  let WrappedToken, wrappedToken;
  let Bridge, bridgeSource, bridgeDest;

  const initialSupply = ethers.parseUnits("1000", 18);
  const lockAmount = ethers.parseUnits("100", 18);

  beforeEach(async function () {
    [owner, user, relayer] = await ethers.getSigners();

    // Deploy ERC20 token (source chain token)
    Token = await ethers.getContractFactory("WrappedToken");
    token = await Token.deploy("SourceToken", "SRC");
    await token.waitForDeployment();
    await token.mint(user.address, initialSupply);

    // Deploy wrapped token (destination chain)
    WrappedToken = await ethers.getContractFactory("WrappedToken");
    wrappedToken = await WrappedToken.deploy("WrappedToken", "wTKN");
    await wrappedToken.waitForDeployment();

    // Deploy bridge contracts
    Bridge = await ethers.getContractFactory("Bridge");
    bridgeSource = await Bridge.deploy(token.target);
    await bridgeSource.waitForDeployment();

    bridgeDest = await Bridge.deploy(wrappedToken.target);
    await bridgeDest.waitForDeployment();

    // Give ownership of wrapped token to destination bridge
    await wrappedToken.transferOwnership(bridgeDest.target);
  });

  it("should lock tokens on source bridge", async function () {
    await token.connect(user).approve(bridgeSource.target, lockAmount);
    await expect(bridgeSource.connect(user).lock(token.target, lockAmount))
      .to.emit(bridgeSource, "Locked")
      .withArgs(user.address, lockAmount);

    const lockedBalance = await bridgeSource.locked(user.address);
    expect(lockedBalance).to.equal(lockAmount);
  });

  it("should release tokens on destination bridge", async function () {
    await wrappedToken.connect(owner).mint(bridgeDest.target, lockAmount);
    await expect(bridgeDest.connect(owner).release(user.address, lockAmount))
      .to.emit(bridgeDest, "Released")
      .withArgs(user.address, lockAmount);
  });

  it("should work end-to-end forward (source → destination)", async function () {
    // User locks tokens
    await token.connect(user).approve(bridgeSource.target, lockAmount);
    await bridgeSource.connect(user).lock(token.target, lockAmount);

    // Simulate relayer release on destination
    await wrappedToken.connect(owner).mint(bridgeDest.target, lockAmount);
    await bridgeDest.connect(owner).release(user.address, lockAmount);

    const userWrappedBalance = await wrappedToken.balanceOf(user.address);
    expect(userWrappedBalance).to.equal(lockAmount);
  });

  it("should work end-to-end backward (destination → source)", async function () {
    // Forward: Lock → Release
    await token.connect(user).approve(bridgeSource.target, lockAmount);
    await bridgeSource.connect(user).lock(token.target, lockAmount);
    await wrappedToken.connect(owner).mint(bridgeDest.target, lockAmount);
    await bridgeDest.connect(owner).release(user.address, lockAmount);

    // User burns wrapped tokens on destination
    await wrappedToken.connect(user).approve(bridgeDest.target, lockAmount);
    await wrappedToken.connect(bridgeDest.target).burn(user.address, lockAmount);

    // Relayer unlocks original tokens on source
    await bridgeSource.connect(owner).release(user.address, lockAmount);

    const userSourceBalance = await token.balanceOf(user.address);
    expect(userSourceBalance).to.equal(initialSupply); // Back to full balance
  });
});
