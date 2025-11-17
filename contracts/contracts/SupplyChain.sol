// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./AccessControl.sol";
import "./ProductNFT.sol";

/**
 * @title SupplyChain
 * @dev Main contract for supply chain tracking with complete product lifecycle management
 */
contract SupplyChain is SupplyChainAccessControl {
    ProductNFT public productNFT;

    // Supply chain stages
    enum Stage {
        Manufactured,
        InTransitToDistributor,
        AtDistributor,
        InTransitToRetailer,
        AtRetailer,
        Sold,
        Delivered
    }

    // Product status
    struct Product {
        uint256 tokenId;
        string productCode;
        Stage currentStage;
        address currentHolder;
        address manufacturer;
        uint256 createdAt;
        bool exists;
        string ipfsDocumentHash; // Store documents on IPFS
    }

    // Transfer event structure
    struct Transfer {
        address from;
        address to;
        uint256 timestamp;
        Stage newStage;
        string location;
        string notes;
    }

    // Environmental conditions
    struct EnvironmentalData {
        int256 temperature; // in Celsius * 100 (e.g., 2550 = 25.50°C)
        uint256 humidity; // in percentage * 100
        uint256 timestamp;
        string location;
        address recordedBy;
    }

    // Quality check
    struct QualityCheck {
        uint256 timestamp;
        address inspector;
        bool passed;
        string certificationHash; // IPFS hash
        string notes;
    }

    // Mappings
    mapping(string => Product) public products;
    mapping(string => Transfer[]) public productTransferHistory;
    mapping(string => EnvironmentalData[]) public environmentalHistory;
    mapping(string => QualityCheck[]) public qualityChecks;
    mapping(address => string[]) public userProducts; // Track products by current holder

    // Track suspicious activities
    struct AnomalyReport {
        string productCode;
        string anomalyType;
        string description;
        uint256 timestamp;
        address reportedBy;
        bool resolved;
    }

    AnomalyReport[] public anomalyReports;
    mapping(string => uint256[]) public productAnomalies;

    // Events
    event ProductRegistered(
        string indexed productCode,
        uint256 indexed tokenId,
        address indexed manufacturer,
        uint256 timestamp
    );

    event ProductTransferred(
        string indexed productCode,
        address indexed from,
        address indexed to,
        Stage newStage,
        uint256 timestamp
    );

    event EnvironmentalDataRecorded(
        string indexed productCode,
        int256 temperature,
        uint256 humidity,
        string location,
        uint256 timestamp
    );

    event QualityCheckPerformed(
        string indexed productCode,
        address indexed inspector,
        bool passed,
        uint256 timestamp
    );

    event AnomalyDetected(
        string indexed productCode,
        string anomalyType,
        uint256 timestamp
    );

    event DocumentAdded(
        string indexed productCode,
        string ipfsHash,
        uint256 timestamp
    );

    constructor(address _productNFTAddress) {
        productNFT = ProductNFT(_productNFTAddress);
    }

    /**
     * @dev Register a new product (Manufacturer only)
     */
    function registerProduct(
        string memory productCode,
        string memory productName,
        string memory batchNumber,
        string memory originCountry,
        string memory category,
        string memory tokenURI
    ) public onlyManufacturer returns (uint256) {
        require(!products[productCode].exists, "Product already registered");

        // Mint NFT for the product
        uint256 tokenId = productNFT.mintProduct(
            msg.sender,
            productName,
            batchNumber,
            originCountry,
            category,
            tokenURI,
            productCode
        );

        // Create product record
        products[productCode] = Product({
            tokenId: tokenId,
            productCode: productCode,
            currentStage: Stage.Manufactured,
            currentHolder: msg.sender,
            manufacturer: msg.sender,
            createdAt: block.timestamp,
            exists: true,
            ipfsDocumentHash: ""
        });

        // Track product for manufacturer
        userProducts[msg.sender].push(productCode);

        // Record initial transfer
        productTransferHistory[productCode].push(
            Transfer({
                from: address(0),
                to: msg.sender,
                timestamp: block.timestamp,
                newStage: Stage.Manufactured,
                location: originCountry,
                notes: "Product manufactured"
            })
        );

        emit ProductRegistered(productCode, tokenId, msg.sender, block.timestamp);

        return tokenId;
    }

    /**
     * @dev Transfer product custody
     */
    function transferProduct(
        string memory productCode,
        address to,
        Stage newStage,
        string memory location,
        string memory notes
    ) public {
        Product storage product = products[productCode];
        require(product.exists, "Product does not exist");
        require(product.currentHolder == msg.sender, "Not current holder");
        require(to != address(0), "Invalid recipient");

        // Validate stage progression
        require(
            uint8(newStage) > uint8(product.currentStage),
            "Invalid stage progression"
        );

        // Validate role-based transfer
        if (newStage == Stage.InTransitToDistributor || newStage == Stage.AtDistributor) {
            require(
                hasRole(DISTRIBUTOR_ROLE, to),
                "Recipient must be a distributor"
            );
        } else if (newStage == Stage.InTransitToRetailer || newStage == Stage.AtRetailer) {
            require(
                hasRole(RETAILER_ROLE, to),
                "Recipient must be a retailer"
            );
        }

        // Remove from current holder's products
        _removeProductFromUser(msg.sender, productCode);

        // Update product
        product.currentHolder = to;
        product.currentStage = newStage;

        // Add to new holder's products
        userProducts[to].push(productCode);

        // Record transfer
        productTransferHistory[productCode].push(
            Transfer({
                from: msg.sender,
                to: to,
                timestamp: block.timestamp,
                newStage: newStage,
                location: location,
                notes: notes
            })
        );

        emit ProductTransferred(productCode, msg.sender, to, newStage, block.timestamp);
    }

    /**
     * @dev Record environmental conditions
     */
    function recordEnvironmentalData(
        string memory productCode,
        int256 temperature,
        uint256 humidity,
        string memory location
    ) public {
        Product storage product = products[productCode];
        require(product.exists, "Product does not exist");
        require(
            product.currentHolder == msg.sender ||
            hasRole(AUDITOR_ROLE, msg.sender),
            "Not authorized"
        );

        environmentalHistory[productCode].push(
            EnvironmentalData({
                temperature: temperature,
                humidity: humidity,
                timestamp: block.timestamp,
                location: location,
                recordedBy: msg.sender
            })
        );

        emit EnvironmentalDataRecorded(
            productCode,
            temperature,
            humidity,
            location,
            block.timestamp
        );

        // Check for anomalies (temperature too high/low)
        if (temperature > 5000 || temperature < -2000) { // > 50°C or < -20°C
            _reportAnomaly(
                productCode,
                "TEMPERATURE_VIOLATION",
                "Temperature outside acceptable range"
            );
        }
    }

    /**
     * @dev Perform quality check
     */
    function performQualityCheck(
        string memory productCode,
        bool passed,
        string memory certificationHash,
        string memory notes
    ) public {
        Product storage product = products[productCode];
        require(product.exists, "Product does not exist");
        require(
            product.currentHolder == msg.sender ||
            hasRole(AUDITOR_ROLE, msg.sender),
            "Not authorized"
        );

        qualityChecks[productCode].push(
            QualityCheck({
                timestamp: block.timestamp,
                inspector: msg.sender,
                passed: passed,
                certificationHash: certificationHash,
                notes: notes
            })
        );

        emit QualityCheckPerformed(productCode, msg.sender, passed, block.timestamp);

        if (!passed) {
            _reportAnomaly(
                productCode,
                "QUALITY_CHECK_FAILED",
                notes
            );
        }
    }

    /**
     * @dev Add IPFS document hash to product
     */
    function addDocument(string memory productCode, string memory ipfsHash)
        public
    {
        Product storage product = products[productCode];
        require(product.exists, "Product does not exist");
        require(
            product.manufacturer == msg.sender ||
            hasRole(ADMIN_ROLE, msg.sender),
            "Not authorized"
        );

        product.ipfsDocumentHash = ipfsHash;
        emit DocumentAdded(productCode, ipfsHash, block.timestamp);
    }

    /**
     * @dev Report anomaly
     */
    function reportAnomaly(
        string memory productCode,
        string memory anomalyType,
        string memory description
    ) public {
        require(products[productCode].exists, "Product does not exist");
        _reportAnomaly(productCode, anomalyType, description);
    }

    /**
     * @dev Internal function to report anomaly
     */
    function _reportAnomaly(
        string memory productCode,
        string memory anomalyType,
        string memory description
    ) private {
        uint256 reportId = anomalyReports.length;

        anomalyReports.push(
            AnomalyReport({
                productCode: productCode,
                anomalyType: anomalyType,
                description: description,
                timestamp: block.timestamp,
                reportedBy: msg.sender,
                resolved: false
            })
        );

        productAnomalies[productCode].push(reportId);

        emit AnomalyDetected(productCode, anomalyType, block.timestamp);
    }

    /**
     * @dev Resolve anomaly (Admin only)
     */
    function resolveAnomaly(uint256 reportId) public onlyRole(ADMIN_ROLE) {
        require(reportId < anomalyReports.length, "Invalid report ID");
        anomalyReports[reportId].resolved = true;
    }

    /**
     * @dev Get product details
     */
    function getProduct(string memory productCode)
        public
        view
        returns (Product memory)
    {
        require(products[productCode].exists, "Product does not exist");
        return products[productCode];
    }

    /**
     * @dev Get complete product history
     */
    function getProductHistory(string memory productCode)
        public
        view
        returns (
            Transfer[] memory transfers,
            EnvironmentalData[] memory envData,
            QualityCheck[] memory checks
        )
    {
        require(products[productCode].exists, "Product does not exist");
        return (
            productTransferHistory[productCode],
            environmentalHistory[productCode],
            qualityChecks[productCode]
        );
    }

    /**
     * @dev Get user's products
     */
    function getUserProducts(address user)
        public
        view
        returns (string[] memory)
    {
        return userProducts[user];
    }

    /**
     * @dev Get product anomalies
     */
    function getProductAnomalies(string memory productCode)
        public
        view
        returns (AnomalyReport[] memory)
    {
        uint256[] memory reportIds = productAnomalies[productCode];
        AnomalyReport[] memory reports = new AnomalyReport[](reportIds.length);

        for (uint256 i = 0; i < reportIds.length; i++) {
            reports[i] = anomalyReports[reportIds[i]];
        }

        return reports;
    }

    /**
     * @dev Verify product authenticity
     */
    function verifyProduct(string memory productCode)
        public
        view
        returns (
            bool exists,
            bool isActive,
            address manufacturer,
            Stage currentStage,
            uint256 transferCount
        )
    {
        Product memory product = products[productCode];

        if (!product.exists) {
            return (false, false, address(0), Stage.Manufactured, 0);
        }

        bool active = productNFT.isProductActive(product.tokenId);

        return (
            true,
            active,
            product.manufacturer,
            product.currentStage,
            productTransferHistory[productCode].length
        );
    }

    /**
     * @dev Remove product from user's list (internal)
     */
    function _removeProductFromUser(address user, string memory productCode)
        private
    {
        string[] storage userProductList = userProducts[user];
        for (uint256 i = 0; i < userProductList.length; i++) {
            if (
                keccak256(abi.encodePacked(userProductList[i])) ==
                keccak256(abi.encodePacked(productCode))
            ) {
                userProductList[i] = userProductList[userProductList.length - 1];
                userProductList.pop();
                break;
            }
        }
    }

    /**
     * @dev Get total number of anomaly reports
     */
    function getTotalAnomalies() public view returns (uint256) {
        return anomalyReports.length;
    }

    /**
     * @dev Get anomaly report by ID
     */
    function getAnomalyReport(uint256 reportId)
        public
        view
        returns (AnomalyReport memory)
    {
        require(reportId < anomalyReports.length, "Invalid report ID");
        return anomalyReports[reportId];
    }
}
