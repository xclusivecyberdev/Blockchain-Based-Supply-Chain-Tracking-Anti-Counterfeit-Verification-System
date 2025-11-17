const Product = require('../models/Product.model');
const blockchainService = require('../services/blockchain.service');
const ipfsConfig = require('../config/ipfs.config');
const QRCodeGenerator = require('../utils/qrcode');
const logger = require('../utils/logger');
const { AppError } = require('../middleware/errorHandler');

class ProductController {
  /**
   * Register a new product
   */
  async registerProduct(req, res, next) {
    try {
      const {
        name,
        description,
        batchNumber,
        category,
        originCountry,
        expiryDate,
        specifications
      } = req.body;

      // Generate unique product code
      const productCode = QRCodeGenerator.generateProductCode('PROD');

      // Generate QR code
      const qrData = await QRCodeGenerator.generateQRCode(productCode, {
        baseUrl: process.env.VERIFICATION_URL,
        data: { name, batchNumber }
      });

      // Upload product metadata to IPFS
      const metadata = {
        name,
        description,
        batchNumber,
        category,
        originCountry,
        manufacturedDate: new Date().toISOString(),
        manufacturer: req.user.walletAddress
      };

      const ipfsHash = await ipfsConfig.addJSON(metadata);
      const tokenURI = ipfsConfig.getGatewayUrl(ipfsHash);

      // Register on blockchain
      const blockchainResult = await blockchainService.registerProduct({
        productCode,
        name,
        batchNumber,
        originCountry,
        category,
        tokenURI
      });

      // Save to database
      const product = new Product({
        productCode,
        tokenId: blockchainResult.tokenId,
        name,
        description,
        batchNumber,
        category,
        manufacturer: {
          address: req.user.walletAddress,
          userId: req.user._id,
          companyName: req.user.companyName
        },
        currentHolder: {
          address: req.user.walletAddress,
          userId: req.user._id
        },
        originCountry,
        manufacturedDate: new Date(),
        expiryDate,
        specifications,
        qrCode: {
          data: qrData.encryptedData,
          imageUrl: qrData.qrCode,
          encryptedData: qrData.encryptedData
        },
        ipfsHash,
        transactionHash: blockchainResult.transactionHash
      });

      await product.save();

      logger.info(`Product registered: ${productCode} by ${req.user.email}`);

      res.status(201).json({
        success: true,
        data: {
          product,
          qrCode: qrData.qrCode,
          verificationUrl: qrData.verificationUrl,
          transactionHash: blockchainResult.transactionHash
        }
      });
    } catch (error) {
      logger.error('Register product error:', error);
      next(error);
    }
  }

  /**
   * Get product by code
   */
  async getProduct(req, res, next) {
    try {
      const { productCode } = req.params;

      const product = await Product.findOne({ productCode })
        .populate('manufacturer.userId', 'companyName email')
        .populate('currentHolder.userId', 'companyName email');

      if (!product) {
        throw new AppError('Product not found', 404);
      }

      res.status(200).json({
        success: true,
        data: product
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Transfer product
   */
  async transferProduct(req, res, next) {
    try {
      const { productCode } = req.params;
      const { toAddress, newStage, location, notes } = req.body;

      const product = await Product.findOne({ productCode });

      if (!product) {
        throw new AppError('Product not found', 404);
      }

      if (product.currentHolder.address.toLowerCase() !== req.user.walletAddress.toLowerCase()) {
        throw new AppError('You are not the current holder', 403);
      }

      // Transfer on blockchain
      const blockchainResult = await blockchainService.transferProduct(
        productCode,
        toAddress,
        newStage,
        location,
        notes
      );

      // Update database
      product.currentHolder.address = toAddress;
      product.currentStage = this.getStageString(newStage);
      product.transactionHash = blockchainResult.transactionHash;

      await product.save();

      logger.info(`Product transferred: ${productCode} to ${toAddress}`);

      res.status(200).json({
        success: true,
        data: {
          product,
          transactionHash: blockchainResult.transactionHash
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Record environmental data
   */
  async recordEnvironmentalData(req, res, next) {
    try {
      const { productCode } = req.params;
      const { temperature, humidity, location } = req.body;

      const product = await Product.findOne({ productCode });

      if (!product) {
        throw new AppError('Product not found', 404);
      }

      const blockchainResult = await blockchainService.recordEnvironmentalData(
        productCode,
        temperature,
        humidity,
        location
      );

      res.status(200).json({
        success: true,
        data: {
          transactionHash: blockchainResult.transactionHash
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Perform quality check
   */
  async performQualityCheck(req, res, next) {
    try {
      const { productCode } = req.params;
      const { passed, certificationDocument, notes } = req.body;

      let certificationHash = '';

      if (certificationDocument) {
        // Upload certification to IPFS
        certificationHash = await ipfsConfig.add(certificationDocument);
      }

      const blockchainResult = await blockchainService.performQualityCheck(
        productCode,
        passed,
        certificationHash,
        notes
      );

      res.status(200).json({
        success: true,
        data: {
          transactionHash: blockchainResult.transactionHash,
          certificationHash
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get product history
   */
  async getProductHistory(req, res, next) {
    try {
      const { productCode } = req.params;

      const history = await blockchainService.getProductHistory(productCode);

      res.status(200).json({
        success: true,
        data: history
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user's products
   */
  async getUserProducts(req, res, next) {
    try {
      const { page = 1, limit = 10, status } = req.query;

      const query = {
        $or: [
          { 'manufacturer.userId': req.user._id },
          { 'currentHolder.userId': req.user._id }
        ]
      };

      if (status) {
        query.currentStage = status;
      }

      const products = await Product.find(query)
        .limit(limit * 1)
        .skip((page - 1) * limit)
        .sort({ createdAt: -1 });

      const count = await Product.countDocuments(query);

      res.status(200).json({
        success: true,
        data: products,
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

  getStageString(stageNumber) {
    const stages = [
      'Manufactured',
      'InTransitToDistributor',
      'AtDistributor',
      'InTransitToRetailer',
      'AtRetailer',
      'Sold',
      'Delivered'
    ];
    return stages[stageNumber] || 'Manufactured';
  }
}

module.exports = new ProductController();
