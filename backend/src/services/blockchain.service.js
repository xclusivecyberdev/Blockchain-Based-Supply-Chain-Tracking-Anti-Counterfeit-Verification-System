const blockchainConfig = require('../config/blockchain.config');
const logger = require('../utils/logger');

class BlockchainService {
  constructor() {
    this.contract = null;
    this.nftContract = null;
  }

  async initialize() {
    await blockchainConfig.initialize();
    this.contract = blockchainConfig.getSupplyChainContract();
    this.nftContract = blockchainConfig.getProductNFTContract();
  }

  /**
   * Register a new product on blockchain
   */
  async registerProduct(productData) {
    try {
      const tx = await this.contract.registerProduct(
        productData.productCode,
        productData.name,
        productData.batchNumber,
        productData.originCountry,
        productData.category,
        productData.tokenURI || ''
      );

      const receipt = await tx.wait();
      logger.info(`Product registered: ${productData.productCode}, TX: ${receipt.hash}`);

      // Extract tokenId from event
      const event = receipt.logs.find(log => {
        try {
          const parsed = this.contract.interface.parseLog(log);
          return parsed && parsed.name === 'ProductRegistered';
        } catch {
          return false;
        }
      });

      let tokenId = null;
      if (event) {
        const parsed = this.contract.interface.parseLog(event);
        tokenId = parsed.args.tokenId;
      }

      return {
        success: true,
        transactionHash: receipt.hash,
        tokenId: tokenId ? tokenId.toString() : null,
        blockNumber: receipt.blockNumber
      };
    } catch (error) {
      logger.error(`Blockchain registration error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Transfer product custody
   */
  async transferProduct(productCode, toAddress, newStage, location, notes) {
    try {
      const tx = await this.contract.transferProduct(
        productCode,
        toAddress,
        newStage,
        location,
        notes
      );

      const receipt = await tx.wait();
      logger.info(`Product transferred: ${productCode}, TX: ${receipt.hash}`);

      return {
        success: true,
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber
      };
    } catch (error) {
      logger.error(`Blockchain transfer error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Record environmental data
   */
  async recordEnvironmentalData(productCode, temperature, humidity, location) {
    try {
      const tx = await this.contract.recordEnvironmentalData(
        productCode,
        Math.round(temperature * 100), // Convert to integer
        Math.round(humidity * 100),
        location
      );

      const receipt = await tx.wait();
      logger.info(`Environmental data recorded: ${productCode}, TX: ${receipt.hash}`);

      return {
        success: true,
        transactionHash: receipt.hash
      };
    } catch (error) {
      logger.error(`Environmental data recording error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Perform quality check
   */
  async performQualityCheck(productCode, passed, certificationHash, notes) {
    try {
      const tx = await this.contract.performQualityCheck(
        productCode,
        passed,
        certificationHash,
        notes
      );

      const receipt = await tx.wait();
      logger.info(`Quality check performed: ${productCode}, TX: ${receipt.hash}`);

      return {
        success: true,
        transactionHash: receipt.hash
      };
    } catch (error) {
      logger.error(`Quality check error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get product details from blockchain
   */
  async getProduct(productCode) {
    try {
      const product = await this.contract.getProduct(productCode);

      return {
        tokenId: product.tokenId.toString(),
        productCode: product.productCode,
        currentStage: product.currentStage,
        currentHolder: product.currentHolder,
        manufacturer: product.manufacturer,
        createdAt: new Date(Number(product.createdAt) * 1000),
        exists: product.exists,
        ipfsDocumentHash: product.ipfsDocumentHash
      };
    } catch (error) {
      logger.error(`Get product error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get product history
   */
  async getProductHistory(productCode) {
    try {
      const [transfers, envData, checks] = await this.contract.getProductHistory(productCode);

      return {
        transfers: transfers.map(t => ({
          from: t.from,
          to: t.to,
          timestamp: new Date(Number(t.timestamp) * 1000),
          stage: t.newStage,
          location: t.location,
          notes: t.notes
        })),
        environmentalData: envData.map(e => ({
          temperature: Number(e.temperature) / 100,
          humidity: Number(e.humidity) / 100,
          timestamp: new Date(Number(e.timestamp) * 1000),
          location: e.location,
          recordedBy: e.recordedBy
        })),
        qualityChecks: checks.map(q => ({
          timestamp: new Date(Number(q.timestamp) * 1000),
          inspector: q.inspector,
          passed: q.passed,
          certificationHash: q.certificationHash,
          notes: q.notes
        }))
      };
    } catch (error) {
      logger.error(`Get product history error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Verify product authenticity
   */
  async verifyProduct(productCode) {
    try {
      const [exists, isActive, manufacturer, currentStage, transferCount] =
        await this.contract.verifyProduct(productCode);

      return {
        exists,
        isActive,
        manufacturer,
        currentStage,
        transferCount: Number(transferCount)
      };
    } catch (error) {
      logger.error(`Verify product error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get product anomalies
   */
  async getProductAnomalies(productCode) {
    try {
      const anomalies = await this.contract.getProductAnomalies(productCode);

      return anomalies.map(a => ({
        productCode: a.productCode,
        anomalyType: a.anomalyType,
        description: a.description,
        timestamp: new Date(Number(a.timestamp) * 1000),
        reportedBy: a.reportedBy,
        resolved: a.resolved
      }));
    } catch (error) {
      logger.error(`Get anomalies error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Report anomaly
   */
  async reportAnomaly(productCode, anomalyType, description) {
    try {
      const tx = await this.contract.reportAnomaly(
        productCode,
        anomalyType,
        description
      );

      const receipt = await tx.wait();
      logger.info(`Anomaly reported: ${productCode}, TX: ${receipt.hash}`);

      return {
        success: true,
        transactionHash: receipt.hash
      };
    } catch (error) {
      logger.error(`Report anomaly error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Add document to product
   */
  async addDocument(productCode, ipfsHash) {
    try {
      const tx = await this.contract.addDocument(productCode, ipfsHash);
      const receipt = await tx.wait();

      logger.info(`Document added: ${productCode}, IPFS: ${ipfsHash}`);

      return {
        success: true,
        transactionHash: receipt.hash
      };
    } catch (error) {
      logger.error(`Add document error: ${error.message}`);
      throw error;
    }
  }

  /**
   * Grant role to user
   */
  async grantRole(userAddress, role, metadata) {
    try {
      // Get role hash
      const roleHash = await this.contract[`${role.toUpperCase()}_ROLE`]();

      const tx = await this.contract.grantRoleWithMetadata(
        userAddress,
        roleHash,
        metadata
      );

      const receipt = await tx.wait();
      logger.info(`Role granted: ${role} to ${userAddress}`);

      return {
        success: true,
        transactionHash: receipt.hash
      };
    } catch (error) {
      logger.error(`Grant role error: ${error.message}`);
      throw error;
    }
  }
}

module.exports = new BlockchainService();
