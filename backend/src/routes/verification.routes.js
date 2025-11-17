const express = require('express');
const verificationController = require('../controllers/verification.controller');
const router = express.Router();

router.post('/qr', verificationController.verifyByQRCode);
router.get('/:productCode', verificationController.verifyByCode);
router.get('/:productCode/scans', verificationController.getScanHistory);
router.post('/:productCode/report', verificationController.reportCounterfeit);

module.exports = router;
