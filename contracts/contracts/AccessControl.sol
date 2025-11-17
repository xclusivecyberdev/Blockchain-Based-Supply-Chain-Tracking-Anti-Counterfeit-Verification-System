// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";

/**
 * @title SupplyChainAccessControl
 * @dev Manages role-based access control for supply chain participants
 */
contract SupplyChainAccessControl is AccessControl {
    // Define roles
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant MANUFACTURER_ROLE = keccak256("MANUFACTURER_ROLE");
    bytes32 public constant DISTRIBUTOR_ROLE = keccak256("DISTRIBUTOR_ROLE");
    bytes32 public constant RETAILER_ROLE = keccak256("RETAILER_ROLE");
    bytes32 public constant AUDITOR_ROLE = keccak256("AUDITOR_ROLE");

    // Events
    event RoleGrantedToUser(address indexed account, bytes32 indexed role, address indexed granter);
    event RoleRevokedFromUser(address indexed account, bytes32 indexed role, address indexed revoker);
    event UserSuspended(address indexed account, address indexed admin);
    event UserReinstated(address indexed account, address indexed admin);

    // User status tracking
    mapping(address => bool) private suspendedUsers;
    mapping(address => string) public userMetadata; // Store company name, location, etc.

    struct UserInfo {
        address userAddress;
        bytes32[] roles;
        bool isSuspended;
        string metadata;
        uint256 registeredAt;
    }

    mapping(address => uint256) public userRegistrationTime;

    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE, msg.sender);
    }

    /**
     * @dev Grant a role to a user with metadata
     */
    function grantRoleWithMetadata(
        address account,
        bytes32 role,
        string memory metadata
    ) public onlyRole(ADMIN_ROLE) {
        require(!suspendedUsers[account], "User is suspended");
        _grantRole(role, account);

        if (userRegistrationTime[account] == 0) {
            userRegistrationTime[account] = block.timestamp;
        }

        if (bytes(metadata).length > 0) {
            userMetadata[account] = metadata;
        }

        emit RoleGrantedToUser(account, role, msg.sender);
    }

    /**
     * @dev Revoke a role from a user
     */
    function revokeRoleFromUser(address account, bytes32 role)
        public
        onlyRole(ADMIN_ROLE)
    {
        _revokeRole(role, account);
        emit RoleRevokedFromUser(account, role, msg.sender);
    }

    /**
     * @dev Suspend a user from all activities
     */
    function suspendUser(address account) public onlyRole(ADMIN_ROLE) {
        suspendedUsers[account] = true;
        emit UserSuspended(account, msg.sender);
    }

    /**
     * @dev Reinstate a suspended user
     */
    function reinstateUser(address account) public onlyRole(ADMIN_ROLE) {
        suspendedUsers[account] = false;
        emit UserReinstated(account, msg.sender);
    }

    /**
     * @dev Check if a user is suspended
     */
    function isUserSuspended(address account) public view returns (bool) {
        return suspendedUsers[account];
    }

    /**
     * @dev Check if user is active and has required role
     */
    function isActiveParticipant(address account, bytes32 role)
        public
        view
        returns (bool)
    {
        return hasRole(role, account) && !suspendedUsers[account];
    }

    /**
     * @dev Get all roles for a user
     */
    function getUserRoles(address account) public view returns (bytes32[] memory) {
        bytes32[] memory allRoles = new bytes32[](5);
        allRoles[0] = ADMIN_ROLE;
        allRoles[1] = MANUFACTURER_ROLE;
        allRoles[2] = DISTRIBUTOR_ROLE;
        allRoles[3] = RETAILER_ROLE;
        allRoles[4] = AUDITOR_ROLE;

        uint256 count = 0;
        for (uint256 i = 0; i < allRoles.length; i++) {
            if (hasRole(allRoles[i], account)) {
                count++;
            }
        }

        bytes32[] memory userRoles = new bytes32[](count);
        uint256 index = 0;
        for (uint256 i = 0; i < allRoles.length; i++) {
            if (hasRole(allRoles[i], account)) {
                userRoles[index] = allRoles[i];
                index++;
            }
        }

        return userRoles;
    }

    /**
     * @dev Get complete user information
     */
    function getUserInfo(address account) public view returns (UserInfo memory) {
        return UserInfo({
            userAddress: account,
            roles: getUserRoles(account),
            isSuspended: suspendedUsers[account],
            metadata: userMetadata[account],
            registeredAt: userRegistrationTime[account]
        });
    }

    /**
     * @dev Check if caller is authorized manufacturer
     */
    modifier onlyManufacturer() {
        require(
            isActiveParticipant(msg.sender, MANUFACTURER_ROLE),
            "Caller is not an active manufacturer"
        );
        _;
    }

    /**
     * @dev Check if caller is authorized distributor
     */
    modifier onlyDistributor() {
        require(
            isActiveParticipant(msg.sender, DISTRIBUTOR_ROLE),
            "Caller is not an active distributor"
        );
        _;
    }

    /**
     * @dev Check if caller is authorized retailer
     */
    modifier onlyRetailer() {
        require(
            isActiveParticipant(msg.sender, RETAILER_ROLE),
            "Caller is not an active retailer"
        );
        _;
    }

    /**
     * @dev Check if caller is authorized auditor
     */
    modifier onlyAuditor() {
        require(
            isActiveParticipant(msg.sender, AUDITOR_ROLE),
            "Caller is not an active auditor"
        );
        _;
    }
}
