// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract Bridge is Ownable {
    // Mapping to track locked balances per token
    mapping(address => mapping(address => uint256)) public locked; // token => user => amount

    // Wrapped token on destination chain (for backward flow)
    IERC20 public wrappedToken;

    // Events
    event Locked(address indexed token, address indexed sender, uint256 amount, uint256 timestamp);
    event Released(address indexed token, address indexed recipient, uint256 amount, uint256 timestamp);
    event Burned(address indexed token, address indexed sender, uint256 amount, uint256 timestamp);

    constructor(address _wrappedToken) {
        require(_wrappedToken != address(0), "Wrapped token cannot be zero address");
        wrappedToken = IERC20(_wrappedToken);
    }

    /**
     * @notice Lock tokens on the source chain
     * @param token The ERC20 token address to lock
     * @param amount Amount of tokens to lock
     */
    function lock(address token, uint256 amount) external {
        require(token != address(0), "Token address cannot be zero");
        require(amount > 0, "Amount must be greater than zero");

        // Transfer tokens to the bridge contract
        bool success = IERC20(token).transferFrom(msg.sender, address(this), amount);
        require(success, "Token transfer failed");

        // Update locked balance
        locked[token][msg.sender] += amount;

        emit Locked(token, msg.sender, amount, block.timestamp);
    }

    /**
     * @notice Release tokens to a recipient (relayer only)
     * @param recipient Address to release tokens to
     * @param amount Amount to release
     */
    function release(address recipient, uint256 amount) external onlyOwner {
        require(recipient != address(0), "Recipient cannot be zero address");
        require(amount > 0, "Amount must be greater than zero");

        bool success = wrappedToken.transfer(recipient, amount);
        require(success, "Wrapped token transfer failed");

        emit Released(address(wrappedToken), recipient, amount, block.timestamp);
    }

    /**
     * @notice Burn wrapped tokens to unlock on the source chain
     * @param sender Address of the user burning wrapped tokens
     * @param amount Amount to burn
     */
    function burn(address sender, uint256 amount) external onlyOwner {
        require(sender != address(0), "Sender cannot be zero address");
        require(amount > 0, "Amount must be greater than zero");

        // Burn wrapped tokens
        IERC20(wrappedToken).transferFrom(sender, address(this), amount);
        // Normally, you'd call wrappedToken.burn() if it's burnable
        emit Burned(address(wrappedToken), sender, amount, block.timestamp);
    }

    /**
     * @notice Get locked balance for a user for a specific token
     */
    function getLocked(address token, address user) external view returns (uint256) {
        return locked[token][user];
    }
}
