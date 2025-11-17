const express = require('express');
const productController = require('../controllers/product.controller');
const router = express.Router();

// Placeholder auth middleware
const auth = (req, res, next) => {
  req.user = { _id: 'test', walletAddress: '0x123', email: 'test@example.com' };
  next();
};

router.post('/', auth, productController.registerProduct);
router.get('/', auth, productController.getUserProducts);
router.get('/:productCode', productController.getProduct);
router.put('/:productCode/transfer', auth, productController.transferProduct);
router.post('/:productCode/environmental', auth, productController.recordEnvironmentalData);
router.post('/:productCode/quality-check', auth, productController.performQualityCheck);
router.get('/:productCode/history', productController.getProductHistory);

module.exports = router;
