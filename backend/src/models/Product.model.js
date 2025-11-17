const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  productCode: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  tokenId: {
    type: Number,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  description: {
    type: String
  },
  batchNumber: {
    type: String,
    required: true,
    index: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Electronics', 'Pharmaceutical', 'Food', 'Luxury Goods', 'Automotive', 'Textile', 'Other']
  },
  manufacturer: {
    address: {
      type: String,
      required: true,
      lowercase: true
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    companyName: String
  },
  currentHolder: {
    address: {
      type: String,
      required: true,
      lowercase: true
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  currentStage: {
    type: String,
    enum: [
      'Manufactured',
      'InTransitToDistributor',
      'AtDistributor',
      'InTransitToRetailer',
      'AtRetailer',
      'Sold',
      'Delivered'
    ],
    default: 'Manufactured'
  },
  originCountry: {
    type: String,
    required: true
  },
  manufacturedDate: {
    type: Date,
    required: true
  },
  expiryDate: {
    type: Date
  },
  specifications: {
    type: Map,
    of: String
  },
  qrCode: {
    data: String,
    imageUrl: String,
    encryptedData: String
  },
  nfcData: {
    type: String
  },
  ipfsHash: {
    type: String
  },
  documents: [{
    name: String,
    type: String,
    ipfsHash: String,
    uploadedAt: Date,
    uploadedBy: String
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  scanCount: {
    type: Number,
    default: 0
  },
  lastScanned: {
    type: Date
  },
  transactionHash: {
    type: String
  },
  metadata: {
    type: Map,
    of: mongoose.Schema.Types.Mixed
  }
}, {
  timestamps: true
});

// Indexes for better query performance
productSchema.index({ 'manufacturer.address': 1 });
productSchema.index({ 'currentHolder.address': 1 });
productSchema.index({ category: 1, currentStage: 1 });
productSchema.index({ createdAt: -1 });

// Increment scan count
productSchema.methods.incrementScanCount = function() {
  this.scanCount += 1;
  this.lastScanned = new Date();
  return this.save();
};

module.exports = mongoose.model('Product', productSchema);
