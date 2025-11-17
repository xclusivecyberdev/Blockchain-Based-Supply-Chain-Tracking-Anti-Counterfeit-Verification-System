const express = require('express');
const router = express.Router();

router.get('/dashboard', (req, res) => {
  res.json({ success: true, message: 'Dashboard analytics endpoint' });
});

router.get('/anomalies', (req, res) => {
  res.json({ success: true, message: 'Anomalies endpoint' });
});

module.exports = router;
