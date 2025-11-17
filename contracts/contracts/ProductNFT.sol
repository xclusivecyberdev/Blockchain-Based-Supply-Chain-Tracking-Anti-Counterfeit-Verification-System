// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title ProductNFT
 * @dev NFT representation of unique product identities
 * Each product gets a unique token ID representing its digital identity
 */
contract ProductNFT is ERC721, ERC721URIStorage, Ownable {
    uint256 private _tokenIdCounter;

    // Product metadata
    struct ProductMetadata {
        string productName;
        string manufacturer;
        string batchNumber;
        uint256 manufacturedDate;
        string originCountry;
        string category;
        bool isActive;
    }

    // Mapping from token ID to product metadata
    mapping(uint256 => ProductMetadata) public productMetadata;

    // Mapping from product code (hash) to token ID for verification
    mapping(bytes32 => uint256) public productCodeToTokenId;

    // Track all products by manufacturer
    mapping(address => uint256[]) public manufacturerProducts;

    // Events
    event ProductMinted(
        uint256 indexed tokenId,
        address indexed manufacturer,
        string productName,
        string batchNumber
    );
    event ProductDeactivated(uint256 indexed tokenId, address indexed caller);
    event ProductReactivated(uint256 indexed tokenId, address indexed caller);

    constructor() ERC721("SupplyChainProduct", "SCP") Ownable(msg.sender) {
        _tokenIdCounter = 1; // Start from 1
    }

    /**
     * @dev Mint a new product NFT
     */
    function mintProduct(
        address manufacturer,
        string memory productName,
        string memory batchNumber,
        string memory originCountry,
        string memory category,
        string memory tokenURI,
        string memory productCode
    ) public onlyOwner returns (uint256) {
        uint256 tokenId = _tokenIdCounter;
        _tokenIdCounter++;

        _safeMint(manufacturer, tokenId);
        _setTokenURI(tokenId, tokenURI);

        productMetadata[tokenId] = ProductMetadata({
            productName: productName,
            manufacturer: Strings.toHexString(uint160(manufacturer), 20),
            batchNumber: batchNumber,
            manufacturedDate: block.timestamp,
            originCountry: originCountry,
            category: category,
            isActive: true
        });

        // Create mapping from product code to token ID
        bytes32 codeHash = keccak256(abi.encodePacked(productCode));
        productCodeToTokenId[codeHash] = tokenId;

        // Track manufacturer's products
        manufacturerProducts[manufacturer].push(tokenId);

        emit ProductMinted(tokenId, manufacturer, productName, batchNumber);

        return tokenId;
    }

    /**
     * @dev Verify product by code
     */
    function verifyProductByCode(string memory productCode)
        public
        view
        returns (
            bool exists,
            uint256 tokenId,
            ProductMetadata memory metadata
        )
    {
        bytes32 codeHash = keccak256(abi.encodePacked(productCode));
        tokenId = productCodeToTokenId[codeHash];

        if (tokenId == 0) {
            return (false, 0, ProductMetadata("", "", "", 0, "", "", false));
        }

        return (true, tokenId, productMetadata[tokenId]);
    }

    /**
     * @dev Deactivate a product (e.g., recalled, expired)
     */
    function deactivateProduct(uint256 tokenId) public onlyOwner {
        require(_ownerOf(tokenId) != address(0), "Product does not exist");
        productMetadata[tokenId].isActive = false;
        emit ProductDeactivated(tokenId, msg.sender);
    }

    /**
     * @dev Reactivate a product
     */
    function reactivateProduct(uint256 tokenId) public onlyOwner {
        require(_ownerOf(tokenId) != address(0), "Product does not exist");
        productMetadata[tokenId].isActive = true;
        emit ProductReactivated(tokenId, msg.sender);
    }

    /**
     * @dev Get all products manufactured by an address
     */
    function getManufacturerProducts(address manufacturer)
        public
        view
        returns (uint256[] memory)
    {
        return manufacturerProducts[manufacturer];
    }

    /**
     * @dev Check if product is active
     */
    function isProductActive(uint256 tokenId) public view returns (bool) {
        require(_ownerOf(tokenId) != address(0), "Product does not exist");
        return productMetadata[tokenId].isActive;
    }

    /**
     * @dev Get current token ID counter
     */
    function getCurrentTokenId() public view returns (uint256) {
        return _tokenIdCounter;
    }

    // Override required functions
    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
