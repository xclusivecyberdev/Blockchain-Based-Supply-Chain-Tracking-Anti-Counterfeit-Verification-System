const tf = require('@tensorflow/tfjs-node');
const { ScanEvent, Anomaly } = require('../models/Analytics.model');
const Product = require('../models/Product.model');
const logger = require('../utils/logger');

class AnomalyDetectionService {
  constructor() {
    this.model = null;
    this.threshold = parseFloat(process.env.ANOMALY_DETECTION_THRESHOLD) || 0.75;
  }

  /**
   * Initialize ML model
   */
  async initialize() {
    try {
      // In production, load a pre-trained model
      // For now, we'll use rule-based detection
      logger.info('Anomaly detection service initialized');
      this.model = this.createSimpleModel();
    } catch (error) {
      logger.error('Anomaly detection initialization error:', error);
    }
  }

  /**
   * Create a simple anomaly detection model
   */
  createSimpleModel() {
    // This is a placeholder - in production, use a proper ML model
    const model = tf.sequential({
      layers: [
        tf.layers.dense({ inputShape: [10], units: 64, activation: 'relu' }),
        tf.layers.dropout({ rate: 0.2 }),
        tf.layers.dense({ units: 32, activation: 'relu' }),
        tf.layers.dense({ units: 1, activation: 'sigmoid' })
      ]
    });

    model.compile({
      optimizer: 'adam',
      loss: 'binaryCrossentropy',
      metrics: ['accuracy']
    });

    return model;
  }

  /**
   * Detect duplicate scanning pattern
   */
  async detectDuplicateScans(productCode, location) {
    try {
      const recentScans = await ScanEvent.find({
        productCode,
        timestamp: {
          $gte: new Date(Date.now() - 60 * 60 * 1000) // Last hour
        }
      }).sort({ timestamp: -1 });

      if (recentScans.length > 10) {
        return {
          detected: true,
          type: 'DUPLICATE_SCAN',
          severity: 'high',
          confidence: 0.9,
          description: `Product scanned ${recentScans.length} times in the last hour`,
          metadata: {
            scanCount: recentScans.length,
            locations: recentScans.map(s => s.location?.address).filter(Boolean)
          }
        };
      }

      return { detected: false };
    } catch (error) {
      logger.error('Duplicate scan detection error:', error);
      return { detected: false };
    }
  }

  /**
   * Detect geographic anomalies
   */
  async detectGeographicAnomaly(productCode, currentLocation) {
    try {
      // Get product's expected journey
      const product = await Product.findOne({ productCode });
      if (!product) return { detected: false };

      // Get last known location from scans
      const lastScan = await ScanEvent.findOne({ productCode })
        .sort({ timestamp: -1 });

      if (!lastScan || !lastScan.location?.coordinates || !currentLocation?.coordinates) {
        return { detected: false };
      }

      // Calculate distance (haversine formula)
      const distance = this.calculateDistance(
        lastScan.location.coordinates,
        currentLocation.coordinates
      );

      // Check time difference
      const timeDiff = (Date.now() - lastScan.timestamp.getTime()) / (1000 * 60 * 60); // hours

      // If distance > 1000km and time < 1 hour, flag as suspicious
      if (distance > 1000 && timeDiff < 1) {
        return {
          detected: true,
          type: 'GEOGRAPHIC_ANOMALY',
          severity: 'critical',
          confidence: 0.95,
          description: `Impossible travel: ${distance.toFixed(0)}km in ${timeDiff.toFixed(1)} hours`,
          metadata: {
            distance,
            timeDiff,
            lastLocation: lastScan.location.address,
            currentLocation: currentLocation.address
          }
        };
      }

      return { detected: false };
    } catch (error) {
      logger.error('Geographic anomaly detection error:', error);
      return { detected: false };
    }
  }

  /**
   * Detect time-based anomalies
   */
  async detectTimeAnomaly(productCode) {
    try {
      const product = await Product.findOne({ productCode });
      if (!product) return { detected: false };

      // Check if product is being scanned before manufacturing date
      if (product.manufacturedDate > new Date()) {
        return {
          detected: true,
          type: 'TIME_ANOMALY',
          severity: 'critical',
          confidence: 1.0,
          description: 'Product scanned before manufacturing date',
          metadata: {
            manufacturedDate: product.manufacturedDate,
            currentTime: new Date()
          }
        };
      }

      // Check if product is scanned after expiry
      if (product.expiryDate && product.expiryDate < new Date()) {
        return {
          detected: true,
          type: 'TIME_ANOMALY',
          severity: 'medium',
          confidence: 0.8,
          description: 'Expired product being scanned',
          metadata: {
            expiryDate: product.expiryDate,
            currentTime: new Date()
          }
        };
      }

      return { detected: false };
    } catch (error) {
      logger.error('Time anomaly detection error:', error);
      return { detected: false };
    }
  }

  /**
   * Detect suspicious scanning patterns using ML
   */
  async detectSuspiciousPattern(productCode, scanData) {
    try {
      // Get historical scan data
      const historicalScans = await ScanEvent.find({ productCode })
        .sort({ timestamp: -1 })
        .limit(100);

      if (historicalScans.length < 10) {
        return { detected: false }; // Not enough data
      }

      // Extract features
      const features = this.extractFeatures(historicalScans, scanData);

      // Analyze pattern
      const isAnomaly = this.analyzePattern(features);

      if (isAnomaly) {
        return {
          detected: true,
          type: 'SUSPICIOUS_PATTERN',
          severity: 'medium',
          confidence: 0.7,
          description: 'Unusual scanning pattern detected',
          metadata: features
        };
      }

      return { detected: false };
    } catch (error) {
      logger.error('Suspicious pattern detection error:', error);
      return { detected: false };
    }
  }

  /**
   * Run all anomaly detections
   */
  async detectAnomalies(productCode, scanData) {
    const anomalies = [];

    // Run all detection algorithms
    const [duplicates, geographic, time, pattern] = await Promise.all([
      this.detectDuplicateScans(productCode, scanData.location),
      this.detectGeographicAnomaly(productCode, scanData.location),
      this.detectTimeAnomaly(productCode),
      this.detectSuspiciousPattern(productCode, scanData)
    ]);

    if (duplicates.detected) anomalies.push(duplicates);
    if (geographic.detected) anomalies.push(geographic);
    if (time.detected) anomalies.push(time);
    if (pattern.detected) anomalies.push(pattern);

    // Save detected anomalies
    for (const anomaly of anomalies) {
      await this.saveAnomaly(productCode, anomaly);
    }

    return {
      hasAnomalies: anomalies.length > 0,
      anomalies,
      riskScore: this.calculateRiskScore(anomalies)
    };
  }

  /**
   * Save anomaly to database
   */
  async saveAnomaly(productCode, anomalyData) {
    try {
      const anomaly = new Anomaly({
        productCode,
        anomalyType: anomalyData.type,
        severity: anomalyData.severity,
        description: anomalyData.description,
        detectedBy: 'ai',
        confidence: anomalyData.confidence,
        metadata: anomalyData.metadata
      });

      await anomaly.save();
      logger.info(`Anomaly saved: ${anomalyData.type} for product ${productCode}`);

      return anomaly;
    } catch (error) {
      logger.error('Save anomaly error:', error);
      throw error;
    }
  }

  /**
   * Calculate risk score based on anomalies
   */
  calculateRiskScore(anomalies) {
    if (anomalies.length === 0) return 0;

    const severityWeights = {
      low: 0.25,
      medium: 0.5,
      high: 0.75,
      critical: 1.0
    };

    let totalScore = 0;
    for (const anomaly of anomalies) {
      const severityWeight = severityWeights[anomaly.severity] || 0.5;
      totalScore += severityWeight * anomaly.confidence;
    }

    // Normalize to 0-100
    return Math.min(100, (totalScore / anomalies.length) * 100);
  }

  /**
   * Extract features from scan history
   */
  extractFeatures(historicalScans, currentScan) {
    const scanTimes = historicalScans.map(s => s.timestamp.getTime());
    const timeDiffs = [];

    for (let i = 1; i < scanTimes.length; i++) {
      timeDiffs.push(scanTimes[i - 1] - scanTimes[i]);
    }

    const avgTimeDiff = timeDiffs.reduce((a, b) => a + b, 0) / timeDiffs.length;
    const stdTimeDiff = Math.sqrt(
      timeDiffs.reduce((sq, n) => sq + Math.pow(n - avgTimeDiff, 2), 0) / timeDiffs.length
    );

    return {
      totalScans: historicalScans.length,
      avgTimeBetweenScans: avgTimeDiff / (1000 * 60 * 60), // hours
      stdTimeBetweenScans: stdTimeDiff / (1000 * 60 * 60),
      uniqueLocations: new Set(historicalScans.map(s => s.location?.city).filter(Boolean)).size,
      recentScanRate: historicalScans.filter(s =>
        s.timestamp > new Date(Date.now() - 24 * 60 * 60 * 1000)
      ).length
    };
  }

  /**
   * Analyze pattern for anomalies
   */
  analyzePattern(features) {
    // Rule-based analysis (in production, use ML model)

    // Too many scans in short time
    if (features.recentScanRate > 50) return true;

    // Unusual scanning frequency
    if (features.avgTimeBetweenScans < 0.1) return true; // Less than 6 minutes

    // Too many different locations
    if (features.uniqueLocations > 20) return true;

    return false;
  }

  /**
   * Calculate distance between two coordinates using Haversine formula
   */
  calculateDistance(coords1, coords2) {
    const R = 6371; // Earth's radius in km
    const [lon1, lat1] = coords1;
    const [lon2, lat2] = coords2;

    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(lat1)) *
      Math.cos(this.toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  toRadians(degrees) {
    return degrees * (Math.PI / 180);
  }

  /**
   * Get anomaly statistics
   */
  async getAnomalyStats(timeRange = 30) {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - timeRange);

      const stats = await Anomaly.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate }
          }
        },
        {
          $group: {
            _id: '$anomalyType',
            count: { $sum: 1 },
            resolved: {
              $sum: { $cond: ['$resolved', 1, 0] }
            },
            avgConfidence: { $avg: '$confidence' }
          }
        }
      ]);

      return stats;
    } catch (error) {
      logger.error('Anomaly stats error:', error);
      throw error;
    }
  }
}

module.exports = new AnomalyDetectionService();
