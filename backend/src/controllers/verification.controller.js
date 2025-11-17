const Product = require('../models/Product.model');
const { ScanEvent } = require('../models/Analytics.model');
const blockchainService = require('../services/blockchain.service');
const anomalyDetectionService = require('../ml/anomalyDetection.service');
const QRCodeGenerator = require('../utils/qrcode');
const logger = require('../utils/logger');
const { AppError } = require('../middleware/errorHandler');

class VerificationController {
  /**
   * Verify product by QR code
   */
  async verifyByQRCode(req, res, next) {
    try {
      const { qrData } = req.body;
      const { location, deviceInfo } = req.body;

      // Validate and decrypt QR data
      const validation = QRCodeGenerator.validateQRData(qrData);

      if (!validation.valid) {
        throw new AppError(validation.error, 400);
      }

      const productCode = validation.data.code;

      // Get product from database
      const product = await Product.findOne({ productCode })
        .populate('manufacturer.userId', 'companyName email contactNumber');

      if (!product) {
        throw new AppError('Product not found', 404);
      }

      // Verify on blockchain
      const blockchainVerification = await blockchainService.verifyProduct(productCode);

      // Record scan event
      const scanEvent = new ScanEvent({
        productCode,
        scannedBy: req.user?.walletAddress,
        location: location ? {
          type: 'Point',
          coordinates: [location.longitude, location.latitude],
          address: location.address,
          city: location.city,
          country: location.country
        } : undefined,
        deviceInfo,
        ipAddress: req.ip,
        scanResult: blockchainVerification.isActive ? 'authentic' : 'suspicious'
      });

      // Run anomaly detection
      const anomalyResult = await anomalyDetectionService.detectAnomalies(
        productCode,
        {
          location: scanEvent.location,
          timestamp: new Date()
        }
      );

      if (anomalyResult.hasAnomalies) {
        scanEvent.scanResult = 'suspicious';
        scanEvent.anomalyFlags = anomalyResult.anomalies.map(a => a.type);
      }

      await scanEvent.save();

      // Increment scan count
      await product.incrementScanCount();

      // Get product history
      const history = await blockchainService.getProductHistory(productCode);

      const verificationResult = {
        isAuthentic: blockchainVerification.exists && blockchainVerification.isActive,
        product: {
          code: product.productCode,
          name: product.name,
          description: product.description,
          category: product.category,
          batchNumber: product.batchNumber,
          manufacturedDate: product.manufacturedDate,
          expiryDate: product.expiryDate,
          originCountry: product.originCountry,
          manufacturer: {
            name: product.manufacturer.userId?.companyName,
            address: product.manufacturer.address
          },
          currentStage: product.currentStage,
          scanCount: product.scanCount
        },
        blockchain: {
          verified: blockchainVerification.exists,
          isActive: blockchainVerification.isActive,
          transferCount: blockchainVerification.transferCount
        },
        history: {
          transfers: history.transfers,
          environmentalData: history.environmentalData,
          qualityChecks: history.qualityChecks
        },
        security: {
          hasAnomalies: anomalyResult.hasAnomalies,
          riskScore: anomalyResult.riskScore,
          anomalies: anomalyResult.anomalies,
          trustLevel: this.calculateTrustLevel(
            blockchainVerification,
            anomalyResult.riskScore
          )
        }
      };

      logger.info(`Product verified: ${productCode}, Authentic: ${verificationResult.isAuthentic}`);

      res.status(200).json({
        success: true,
        data: verificationResult
      });
    } catch (error) {
      logger.error('Verification error:', error);
      next(error);
    }
  }

  /**
   * Verify product by code
   */
  async verifyByCode(req, res, next) {
    try {
      const { productCode } = req.params;

      const product = await Product.findOne({ productCode })
        .populate('manufacturer.userId', 'companyName email');

      if (!product) {
        throw new AppError('Product not found', 404);
      }

      const blockchainVerification = await blockchainService.verifyProduct(productCode);

      res.status(200).json({
        success: true,
        data: {
          isAuthentic: blockchainVerification.exists && blockchainVerification.isActive,
          product,
          blockchain: blockchainVerification
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get scan history for a product
   */
  async getScanHistory(req, res, next) {
    try {
      const { productCode } = req.params;
      const { page = 1, limit = 20 } = req.query;

      const scans = await ScanEvent.find({ productCode })
        .sort({ timestamp: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit);

      const count = await ScanEvent.countDocuments({ productCode });

      res.status(200).json({
        success: true,
        data: scans,
        pagination: {
          total: count,
          page: parseInt(page),
          pages: Math.ceil(count / limit)
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Report counterfeit
   */
  async reportCounterfeit(req, res, next) {
    try {
      const { productCode } = req.params;
      const { description, evidence } = req.body;

      await blockchainService.reportAnomaly(
        productCode,
        'COUNTERFEIT_REPORT',
        description
      );

      res.status(200).json({
        success: true,
        message: 'Counterfeit report submitted successfully'
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Calculate trust level
   */
  calculateTrustLevel(blockchainVerification, riskScore) {
    if (!blockchainVerification.exists) return 'none';
    if (!blockchainVerification.isActive) return 'low';
    if (riskScore > 75) return 'low';
    if (riskScore > 50) return 'medium';
    if (riskScore > 25) return 'high';
    return 'very-high';
  }
}

module.exports = new VerificationController();
