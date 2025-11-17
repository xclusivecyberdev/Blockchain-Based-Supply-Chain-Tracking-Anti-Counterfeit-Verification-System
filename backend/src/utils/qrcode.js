const QRCode = require('qrcode');
const crypto = require('crypto');

class QRCodeGenerator {
  /**
   * Generate a unique product code
   */
  static generateProductCode(prefix = 'PROD') {
    const timestamp = Date.now().toString(36);
    const random = crypto.randomBytes(8).toString('hex');
    return `${prefix}-${timestamp}-${random}`.toUpperCase();
  }

  /**
   * Generate encrypted product data
   */
  static encryptProductData(productCode, additionalData = {}) {
    const data = {
      code: productCode,
      timestamp: Date.now(),
      ...additionalData
    };

    // In production, use proper encryption
    const encoded = Buffer.from(JSON.stringify(data)).toString('base64');
    return encoded;
  }

  /**
   * Decrypt product data from QR code
   */
  static decryptProductData(encodedData) {
    try {
      const decoded = Buffer.from(encodedData, 'base64').toString('utf-8');
      return JSON.parse(decoded);
    } catch (error) {
      throw new Error('Invalid QR code data');
    }
  }

  /**
   * Generate QR code image
   */
  static async generateQRCode(productCode, options = {}) {
    try {
      const encryptedData = this.encryptProductData(productCode, options.data);

      const qrOptions = {
        errorCorrectionLevel: options.errorCorrection || 'H',
        type: options.type || 'image/png',
        quality: options.quality || 0.95,
        margin: options.margin || 1,
        width: options.width || parseInt(process.env.QR_CODE_SIZE) || 300,
        color: {
          dark: options.darkColor || '#000000',
          light: options.lightColor || '#FFFFFF'
        }
      };

      // Create verification URL
      const verificationUrl = `${options.baseUrl || process.env.VERIFICATION_URL}/verify/${encryptedData}`;

      // Generate QR code as data URL
      const qrCodeDataURL = await QRCode.toDataURL(verificationUrl, qrOptions);

      return {
        qrCode: qrCodeDataURL,
        productCode,
        encryptedData,
        verificationUrl
      };
    } catch (error) {
      throw new Error(`QR code generation failed: ${error.message}`);
    }
  }

  /**
   * Generate QR code as buffer
   */
  static async generateQRCodeBuffer(productCode, options = {}) {
    try {
      const encryptedData = this.encryptProductData(productCode, options.data);
      const verificationUrl = `${options.baseUrl || process.env.VERIFICATION_URL}/verify/${encryptedData}`;

      const qrOptions = {
        errorCorrectionLevel: options.errorCorrection || 'H',
        width: options.width || parseInt(process.env.QR_CODE_SIZE) || 300,
        margin: options.margin || 1
      };

      const buffer = await QRCode.toBuffer(verificationUrl, qrOptions);

      return {
        buffer,
        productCode,
        encryptedData,
        verificationUrl
      };
    } catch (error) {
      throw new Error(`QR code buffer generation failed: ${error.message}`);
    }
  }

  /**
   * Generate batch QR codes
   */
  static async generateBatchQRCodes(productCodes, options = {}) {
    const qrCodes = [];

    for (const code of productCodes) {
      const qr = await this.generateQRCode(code, options);
      qrCodes.push(qr);
    }

    return qrCodes;
  }

  /**
   * Validate QR code data
   */
  static validateQRData(encryptedData) {
    try {
      const data = this.decryptProductData(encryptedData);

      if (!data.code) {
        return { valid: false, error: 'Missing product code' };
      }

      // Check if timestamp is reasonable (not too old, not in future)
      const now = Date.now();
      const ageInDays = (now - data.timestamp) / (1000 * 60 * 60 * 24);

      if (ageInDays > 365 * 10) { // Older than 10 years
        return { valid: false, error: 'QR code is too old' };
      }

      if (data.timestamp > now + 86400000) { // More than 1 day in future
        return { valid: false, error: 'Invalid timestamp' };
      }

      return {
        valid: true,
        data
      };
    } catch (error) {
      return {
        valid: false,
        error: error.message
      };
    }
  }

  /**
   * Generate NFC data (NDEF format)
   */
  static generateNFCData(productCode, options = {}) {
    const encryptedData = this.encryptProductData(productCode, options.data);
    const verificationUrl = `${options.baseUrl || process.env.VERIFICATION_URL}/verify/${encryptedData}`;

    // NDEF URI record format
    const ndefRecord = {
      tnf: 0x01, // TNF Well Known
      type: 'U', // URI
      payload: verificationUrl
    };

    return {
      ndefRecord,
      productCode,
      encryptedData,
      verificationUrl
    };
  }
}

module.exports = QRCodeGenerator;
