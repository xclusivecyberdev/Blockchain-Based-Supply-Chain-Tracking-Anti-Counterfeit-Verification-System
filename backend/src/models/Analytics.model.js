const mongoose = require('mongoose');

// Scan event tracking
const scanEventSchema = new mongoose.Schema({
  productCode: {
    type: String,
    required: true,
    index: true
  },
  scannedBy: {
    type: String,
    lowercase: true
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      index: '2dsphere'
    },
    address: String,
    city: String,
    country: String
  },
  deviceInfo: {
    userAgent: String,
    platform: String,
    browser: String
  },
  ipAddress: String,
  scanResult: {
    type: String,
    enum: ['authentic', 'suspicious', 'counterfeit', 'error'],
    default: 'authentic'
  },
  anomalyFlags: [String],
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  }
});

// Anomaly detection log
const anomalySchema = new mongoose.Schema({
  productCode: {
    type: String,
    required: true,
    index: true
  },
  anomalyType: {
    type: String,
    required: true,
    enum: [
      'DUPLICATE_SCAN',
      'GEOGRAPHIC_ANOMALY',
      'TEMPERATURE_VIOLATION',
      'QUALITY_CHECK_FAILED',
      'UNAUTHORIZED_TRANSFER',
      'TIME_ANOMALY',
      'SUSPICIOUS_PATTERN',
      'OTHER'
    ]
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  description: {
    type: String,
    required: true
  },
  detectedBy: {
    type: String,
    enum: ['system', 'ai', 'user', 'blockchain'],
    default: 'system'
  },
  confidence: {
    type: Number,
    min: 0,
    max: 1,
    default: 1
  },
  metadata: {
    type: Map,
    of: mongoose.Schema.Types.Mixed
  },
  resolved: {
    type: Boolean,
    default: false
  },
  resolvedAt: Date,
  resolvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  resolutionNotes: String,
  transactionHash: String,
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  }
});

// Supply chain metrics
const metricsSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
    index: true
  },
  totalProducts: {
    type: Number,
    default: 0
  },
  productsManufactured: {
    type: Number,
    default: 0
  },
  productsInTransit: {
    type: Number,
    default: 0
  },
  productsDelivered: {
    type: Number,
    default: 0
  },
  totalScans: {
    type: Number,
    default: 0
  },
  uniqueScanners: {
    type: Number,
    default: 0
  },
  anomaliesDetected: {
    type: Number,
    default: 0
  },
  anomaliesResolved: {
    type: Number,
    default: 0
  },
  averageTransitTime: {
    type: Number, // in hours
    default: 0
  },
  byCategory: {
    type: Map,
    of: Number
  },
  byStage: {
    type: Map,
    of: Number
  },
  byCountry: {
    type: Map,
    of: Number
  }
}, {
  timestamps: true
});

// Indexes
scanEventSchema.index({ timestamp: -1 });
scanEventSchema.index({ productCode: 1, timestamp: -1 });
anomalySchema.index({ createdAt: -1 });
anomalySchema.index({ productCode: 1, resolved: 1 });
metricsSchema.index({ date: -1 });

const ScanEvent = mongoose.model('ScanEvent', scanEventSchema);
const Anomaly = mongoose.model('Anomaly', anomalySchema);
const Metrics = mongoose.model('Metrics', metricsSchema);

module.exports = {
  ScanEvent,
  Anomaly,
  Metrics
};
