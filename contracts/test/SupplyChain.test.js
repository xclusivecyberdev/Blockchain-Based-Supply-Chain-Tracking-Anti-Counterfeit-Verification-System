const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

describe("SupplyChain System", function () {
  let productNFT;
  let supplyChain;
  let owner;
  let manufacturer;
  let distributor;
  let retailer;
  let consumer;

  beforeEach(async function () {
    [owner, manufacturer, distributor, retailer, consumer] = await ethers.getSigners();

    // Deploy ProductNFT
    const ProductNFT = await ethers.getContractFactory("ProductNFT");
    productNFT = await ProductNFT.deploy();
    await productNFT.waitForDeployment();

    // Deploy SupplyChain
    const SupplyChain = await ethers.getContractFactory("SupplyChain");
    supplyChain = await SupplyChain.deploy(await productNFT.getAddress());
    await supplyChain.waitForDeployment();

    // Transfer ProductNFT ownership to SupplyChain
    await productNFT.transferOwnership(await supplyChain.getAddress());

    // Setup roles
    const MANUFACTURER_ROLE = await supplyChain.MANUFACTURER_ROLE();
    const DISTRIBUTOR_ROLE = await supplyChain.DISTRIBUTOR_ROLE();
    const RETAILER_ROLE = await supplyChain.RETAILER_ROLE();

    await supplyChain.grantRoleWithMetadata(
      manufacturer.address,
      MANUFACTURER_ROLE,
      "Test Manufacturer Inc."
    );

    await supplyChain.grantRoleWithMetadata(
      distributor.address,
      DISTRIBUTOR_ROLE,
      "Test Distributor LLC"
    );

    await supplyChain.grantRoleWithMetadata(
      retailer.address,
      RETAILER_ROLE,
      "Test Retail Store"
    );
  });

  describe("Access Control", function () {
    it("Should grant roles correctly", async function () {
      const MANUFACTURER_ROLE = await supplyChain.MANUFACTURER_ROLE();
      expect(await supplyChain.hasRole(MANUFACTURER_ROLE, manufacturer.address)).to.be.true;
    });

    it("Should prevent unauthorized role grants", async function () {
      const MANUFACTURER_ROLE = await supplyChain.MANUFACTURER_ROLE();
      await expect(
        supplyChain.connect(consumer).grantRoleWithMetadata(
          consumer.address,
          MANUFACTURER_ROLE,
          "Unauthorized"
        )
      ).to.be.reverted;
    });

    it("Should suspend and reinstate users", async function () {
      await supplyChain.suspendUser(manufacturer.address);
      expect(await supplyChain.isUserSuspended(manufacturer.address)).to.be.true;

      await supplyChain.reinstateUser(manufacturer.address);
      expect(await supplyChain.isUserSuspended(manufacturer.address)).to.be.false;
    });
  });

  describe("Product Registration", function () {
    it("Should register a product successfully", async function () {
      const productCode = "PROD-001-2024";

      await expect(
        supplyChain.connect(manufacturer).registerProduct(
          productCode,
          "Test Product",
          "BATCH-001",
          "USA",
          "Electronics",
          "ipfs://QmTest..."
        )
      ).to.emit(supplyChain, "ProductRegistered");

      const product = await supplyChain.getProduct(productCode);
      expect(product.exists).to.be.true;
      expect(product.manufacturer).to.equal(manufacturer.address);
      expect(product.currentStage).to.equal(0); // Stage.Manufactured
    });

    it("Should prevent duplicate product registration", async function () {
      const productCode = "PROD-002-2024";

      await supplyChain.connect(manufacturer).registerProduct(
        productCode,
        "Test Product",
        "BATCH-001",
        "USA",
        "Electronics",
        "ipfs://QmTest..."
      );

      await expect(
        supplyChain.connect(manufacturer).registerProduct(
          productCode,
          "Duplicate Product",
          "BATCH-002",
          "USA",
          "Electronics",
          "ipfs://QmTest2..."
        )
      ).to.be.revertedWith("Product already registered");
    });

    it("Should prevent non-manufacturers from registering products", async function () {
      await expect(
        supplyChain.connect(consumer).registerProduct(
          "PROD-003-2024",
          "Unauthorized Product",
          "BATCH-001",
          "USA",
          "Electronics",
          "ipfs://QmTest..."
        )
      ).to.be.revertedWith("Caller is not an active manufacturer");
    });
  });

  describe("Product Transfer", function () {
    let productCode;

    beforeEach(async function () {
      productCode = "PROD-TRANSFER-001";
      await supplyChain.connect(manufacturer).registerProduct(
        productCode,
        "Transfer Test Product",
        "BATCH-001",
        "USA",
        "Electronics",
        "ipfs://QmTest..."
      );
    });

    it("Should transfer product to distributor", async function () {
      await expect(
        supplyChain.connect(manufacturer).transferProduct(
          productCode,
          distributor.address,
          1, // Stage.InTransitToDistributor
          "New York, USA",
          "Shipped via FedEx"
        )
      ).to.emit(supplyChain, "ProductTransferred");

      const product = await supplyChain.getProduct(productCode);
      expect(product.currentHolder).to.equal(distributor.address);
      expect(product.currentStage).to.equal(1);
    });

    it("Should record transfer history", async function () {
      await supplyChain.connect(manufacturer).transferProduct(
        productCode,
        distributor.address,
        1,
        "New York, USA",
        "Initial shipment"
      );

      const [transfers] = await supplyChain.getProductHistory(productCode);
      expect(transfers.length).to.equal(2); // Manufacturing + Transfer
      expect(transfers[1].to).to.equal(distributor.address);
    });

    it("Should prevent unauthorized transfers", async function () {
      await expect(
        supplyChain.connect(consumer).transferProduct(
          productCode,
          distributor.address,
          1,
          "Unauthorized Location",
          "Unauthorized transfer"
        )
      ).to.be.revertedWith("Not current holder");
    });

    it("Should validate stage progression", async function () {
      await expect(
        supplyChain.connect(manufacturer).transferProduct(
          productCode,
          retailer.address,
          3, // Stage.InTransitToRetailer (skipping distributor)
          "Direct to Retail",
          "Direct shipment"
        )
      ).to.be.revertedWith("Recipient must be a distributor");
    });
  });

  describe("Environmental Data", function () {
    let productCode;

    beforeEach(async function () {
      productCode = "PROD-ENV-001";
      await supplyChain.connect(manufacturer).registerProduct(
        productCode,
        "Environment Test Product",
        "BATCH-001",
        "USA",
        "Food",
        "ipfs://QmTest..."
      );
    });

    it("Should record environmental data", async function () {
      await expect(
        supplyChain.connect(manufacturer).recordEnvironmentalData(
          productCode,
          2550, // 25.50°C
          6500, // 65% humidity
          "Warehouse A"
        )
      ).to.emit(supplyChain, "EnvironmentalDataRecorded");

      const [, envData] = await supplyChain.getProductHistory(productCode);
      expect(envData.length).to.equal(1);
      expect(envData[0].temperature).to.equal(2550);
      expect(envData[0].humidity).to.equal(6500);
    });

    it("Should detect temperature violations", async function () {
      await supplyChain.connect(manufacturer).recordEnvironmentalData(
        productCode,
        6000, // 60°C - too high
        6500,
        "Warehouse B"
      );

      const anomalies = await supplyChain.getProductAnomalies(productCode);
      expect(anomalies.length).to.be.greaterThan(0);
      expect(anomalies[0].anomalyType).to.equal("TEMPERATURE_VIOLATION");
    });
  });

  describe("Quality Checks", function () {
    let productCode;

    beforeEach(async function () {
      productCode = "PROD-QC-001";
      await supplyChain.connect(manufacturer).registerProduct(
        productCode,
        "Quality Check Product",
        "BATCH-001",
        "USA",
        "Pharmaceutical",
        "ipfs://QmTest..."
      );
    });

    it("Should perform quality check", async function () {
      await expect(
        supplyChain.connect(manufacturer).performQualityCheck(
          productCode,
          true,
          "ipfs://QmCertification...",
          "Passed all tests"
        )
      ).to.emit(supplyChain, "QualityCheckPerformed");

      const [, , checks] = await supplyChain.getProductHistory(productCode);
      expect(checks.length).to.equal(1);
      expect(checks[0].passed).to.be.true;
    });

    it("Should flag failed quality checks as anomalies", async function () {
      await supplyChain.connect(manufacturer).performQualityCheck(
        productCode,
        false,
        "ipfs://QmFailure...",
        "Failed contamination test"
      );

      const anomalies = await supplyChain.getProductAnomalies(productCode);
      expect(anomalies.length).to.be.greaterThan(0);
      expect(anomalies[0].anomalyType).to.equal("QUALITY_CHECK_FAILED");
    });
  });

  describe("Product Verification", function () {
    it("Should verify product authenticity", async function () {
      const productCode = "PROD-VERIFY-001";

      await supplyChain.connect(manufacturer).registerProduct(
        productCode,
        "Verification Test",
        "BATCH-001",
        "USA",
        "Luxury Goods",
        "ipfs://QmTest..."
      );

      const [exists, isActive, mfr, stage, transferCount] =
        await supplyChain.verifyProduct(productCode);

      expect(exists).to.be.true;
      expect(isActive).to.be.true;
      expect(mfr).to.equal(manufacturer.address);
      expect(stage).to.equal(0);
      expect(transferCount).to.equal(1);
    });

    it("Should detect non-existent products", async function () {
      const [exists] = await supplyChain.verifyProduct("FAKE-PRODUCT");
      expect(exists).to.be.false;
    });
  });

  describe("Anomaly Reporting", function () {
    it("Should allow manual anomaly reporting", async function () {
      const productCode = "PROD-ANOMALY-001";

      await supplyChain.connect(manufacturer).registerProduct(
        productCode,
        "Anomaly Test",
        "BATCH-001",
        "USA",
        "Electronics",
        "ipfs://QmTest..."
      );

      await expect(
        supplyChain.connect(manufacturer).reportAnomaly(
          productCode,
          "SUSPICIOUS_ACTIVITY",
          "Duplicate scanning detected"
        )
      ).to.emit(supplyChain, "AnomalyDetected");

      const totalAnomalies = await supplyChain.getTotalAnomalies();
      expect(totalAnomalies).to.be.greaterThan(0);
    });

    it("Should allow admin to resolve anomalies", async function () {
      const productCode = "PROD-RESOLVE-001";

      await supplyChain.connect(manufacturer).registerProduct(
        productCode,
        "Resolve Test",
        "BATCH-001",
        "USA",
        "Electronics",
        "ipfs://QmTest..."
      );

      await supplyChain.connect(manufacturer).reportAnomaly(
        productCode,
        "TEST_ANOMALY",
        "Test description"
      );

      const totalAnomalies = await supplyChain.getTotalAnomalies();
      await supplyChain.resolveAnomaly(totalAnomalies - 1n);

      const report = await supplyChain.getAnomalyReport(totalAnomalies - 1n);
      expect(report.resolved).to.be.true;
    });
  });

  describe("Complete Supply Chain Flow", function () {
    it("Should complete full product lifecycle", async function () {
      const productCode = "PROD-FULL-001";

      // 1. Manufacturing
      await supplyChain.connect(manufacturer).registerProduct(
        productCode,
        "Full Lifecycle Product",
        "BATCH-001",
        "China",
        "Electronics",
        "ipfs://QmTest..."
      );

      // 2. Quality check
      await supplyChain.connect(manufacturer).performQualityCheck(
        productCode,
        true,
        "ipfs://QmQC...",
        "All checks passed"
      );

      // 3. Transfer to distributor
      await supplyChain.connect(manufacturer).transferProduct(
        productCode,
        distributor.address,
        1, // InTransitToDistributor
        "Port of Shanghai",
        "Shipped via cargo"
      );

      // 4. Record environmental data during transit
      await supplyChain.connect(distributor).recordEnvironmentalData(
        productCode,
        2000, // 20°C
        5500, // 55%
        "In Transit"
      );

      // 5. Arrive at distributor
      await supplyChain.connect(distributor).transferProduct(
        productCode,
        distributor.address,
        2, // AtDistributor
        "Distribution Center NY",
        "Received and inspected"
      );

      // 6. Transfer to retailer
      await supplyChain.connect(distributor).transferProduct(
        productCode,
        retailer.address,
        3, // InTransitToRetailer
        "En route to retail",
        "Last mile delivery"
      );

      // 7. Arrive at retailer
      await supplyChain.connect(retailer).transferProduct(
        productCode,
        retailer.address,
        4, // AtRetailer
        "Retail Store NYC",
        "Ready for sale"
      );

      // Verify final state
      const product = await supplyChain.getProduct(productCode);
      expect(product.currentStage).to.equal(4);
      expect(product.currentHolder).to.equal(retailer.address);

      // Check complete history
      const [transfers, envData, checks] = await supplyChain.getProductHistory(productCode);
      expect(transfers.length).to.be.greaterThan(1);
      expect(envData.length).to.be.greaterThan(0);
      expect(checks.length).to.be.greaterThan(0);
    });
  });
});
