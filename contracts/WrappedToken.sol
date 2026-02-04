// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title WrappedToken
 * @notice ERC20 token used as a wrapped token for cross-chain bridging
 */
contract WrappedToken is ERC20, Ownable {

    // Optional: track total tokens minted via bridge
    mapping(address => uint256) public mintedBy;

    constructor(string memory name, string memory symbol) ERC20(name, symbol) {}

    /**
     * @notice Mint wrapped tokens to a user
     * @param to Recipient address
     * @param amount Amount to mint
     */
    function mint(address to, uint256 amount) external onlyOwner {
        require(to != address(0), "Cannot mint to zero address");
        require(amount > 0, "Amount must be greater than zero");

        _mint(to, amount);
        mintedBy[to] += amount;
    }

    /**
     * @notice Burn wrapped tokens from a user
     * @param from Address to burn from
     * @param amount Amount to burn
     */
    function burn(address from, uint256 amount) external onlyOwner {
        require(from != address(0), "Cannot burn from zero address");
        require(amount > 0, "Amount must be greater than zero");
        require(balanceOf(from) >= amount, "Insufficient balance to burn");

        _burn(from, amount);
        mintedBy[from] -= amount;
    }

    /**
     * @notice Convenience function for relayer to burn tokens during cross-chain unlock
     * @param sender The user who burned tokens
     * @param amount Amount burned
     */
    function burnForBridge(address sender, uint256 amount) external onlyOwner {
        burn(sender, amount);
    }
}
