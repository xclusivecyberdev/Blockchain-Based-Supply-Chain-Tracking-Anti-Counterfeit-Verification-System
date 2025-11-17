# API Documentation

Base URL: `http://localhost:5000/api/v1`

## Table of Contents

1. [Authentication](#authentication)
2. [Products](#products)
3. [Verification](#verification)
4. [Analytics](#analytics)
5. [Documents](#documents)
6. [Users](#users)

## Authentication

### Register User

**POST** `/auth/register`

```json
{
  "email": "manufacturer@example.com",
  "password": "securePassword123",
  "walletAddress": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb2",
  "role": "manufacturer",
  "companyName": "ABC Manufacturing Inc.",
  "companyAddress": {
    "street": "123 Main St",
    "city": "New York",
    "country": "USA"
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "123abc",
      "email": "manufacturer@example.com",
      "role": "manufacturer"
    },
    "token": "jwt.token.here"
  }
}
```

### Login

**POST** `/auth/login`

```json
{
  "email": "manufacturer@example.com",
  "password": "securePassword123"
}
```

## Products

### Register Product

**POST** `/products`

Headers: `Authorization: Bearer <token>`

```json
{
  "name": "Premium Smartphone X100",
  "description": "Latest flagship smartphone",
  "batchNumber": "BATCH-2024-001",
  "category": "Electronics",
  "originCountry": "China",
  "expiryDate": "2026-12-31",
  "specifications": {
    "color": "Black",
    "model": "X100-PRO",
    "warranty": "2 years"
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "product": {
      "productCode": "PROD-1KX2JF-A7B9C8D",
      "tokenId": "1",
      "name": "Premium Smartphone X100",
      "qrCode": {
        "imageUrl": "data:image/png;base64,..."
      }
    },
    "qrCode": "data:image/png;base64,iVBORw0KGgo...",
    "verificationUrl": "https://verify.example.com/verify/...",
    "transactionHash": "0xabc123..."
  }
}
```

### Get Product

**GET** `/products/:productCode`

**Response:**
```json
{
  "success": true,
  "data": {
    "productCode": "PROD-1KX2JF-A7B9C8D",
    "name": "Premium Smartphone X100",
    "currentStage": "Manufactured",
    "manufacturer": {
      "companyName": "ABC Manufacturing Inc.",
      "address": "0x742..."
    },
    "scanCount": 45,
    "createdAt": "2024-01-01T10:00:00Z"
  }
}
```

### Transfer Product

**PUT** `/products/:productCode/transfer`

```json
{
  "toAddress": "0x8ba1f109551bD432803012645Ac136ddd64DBA72",
  "newStage": 1,
  "location": "Shanghai Distribution Center",
  "notes": "Transferred to main distributor"
}
```

**Stages:**
- `0`: Manufactured
- `1`: InTransitToDistributor
- `2`: AtDistributor
- `3`: InTransitToRetailer
- `4`: AtRetailer
- `5`: Sold
- `6`: Delivered

### Record Environmental Data

**POST** `/products/:productCode/environmental`

```json
{
  "temperature": 25.5,
  "humidity": 65,
  "location": "Cold Storage Warehouse 3"
}
```

### Perform Quality Check

**POST** `/products/:productCode/quality-check`

```json
{
  "passed": true,
  "notes": "All quality parameters within acceptable range",
  "certificationDocument": "<base64_encoded_pdf>"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "transactionHash": "0xdef456...",
    "certificationHash": "QmX7Y8Z9..."
  }
}
```

### Get Product History

**GET** `/products/:productCode/history`

**Response:**
```json
{
  "success": true,
  "data": {
    "transfers": [
      {
        "from": "0x0000000000000000000000000000000000000000",
        "to": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb2",
        "timestamp": "2024-01-01T10:00:00Z",
        "stage": 0,
        "location": "Factory A, Shenzhen",
        "notes": "Product manufactured"
      }
    ],
    "environmentalData": [
      {
        "temperature": 25.5,
        "humidity": 65,
        "timestamp": "2024-01-02T14:30:00Z",
        "location": "Warehouse 3",
        "recordedBy": "0x742..."
      }
    ],
    "qualityChecks": [
      {
        "timestamp": "2024-01-01T12:00:00Z",
        "inspector": "0x742...",
        "passed": true,
        "certificationHash": "QmABC...",
        "notes": "All tests passed"
      }
    ]
  }
}
```

### Get User's Products

**GET** `/products?page=1&limit=10&status=Manufactured`

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)
- `status`: Filter by current stage

**Response:**
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "total": 45,
    "page": 1,
    "pages": 5
  }
}
```

## Verification

### Verify by QR Code

**POST** `/verify/qr`

```json
{
  "qrData": "base64_encoded_qr_data",
  "location": {
    "latitude": 40.7128,
    "longitude": -74.0060,
    "address": "New York, NY, USA",
    "city": "New York",
    "country": "USA"
  },
  "deviceInfo": {
    "userAgent": "Mozilla/5.0...",
    "platform": "iOS",
    "browser": "Safari"
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "isAuthentic": true,
    "product": {
      "code": "PROD-1KX2JF-A7B9C8D",
      "name": "Premium Smartphone X100",
      "manufacturer": {
        "name": "ABC Manufacturing Inc."
      },
      "manufacturedDate": "2024-01-01",
      "currentStage": "AtRetailer"
    },
    "blockchain": {
      "verified": true,
      "isActive": true,
      "transferCount": 4
    },
    "security": {
      "hasAnomalies": false,
      "riskScore": 5,
      "trustLevel": "very-high",
      "anomalies": []
    },
    "history": {
      "transfers": [...],
      "environmentalData": [...],
      "qualityChecks": [...]
    }
  }
}
```

### Verify by Product Code

**GET** `/verify/:productCode`

### Get Scan History

**GET** `/verify/:productCode/scans?page=1&limit=20`

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "productCode": "PROD-1KX2JF-A7B9C8D",
      "location": {
        "city": "New York",
        "country": "USA"
      },
      "scanResult": "authentic",
      "timestamp": "2024-01-15T10:30:00Z"
    }
  ]
}
```

### Report Counterfeit

**POST** `/verify/:productCode/report`

```json
{
  "description": "Product packaging looks suspicious",
  "evidence": ["base64_image1", "base64_image2"]
}
```

## Analytics

### Get Dashboard Metrics

**GET** `/analytics/dashboard`

**Response:**
```json
{
  "success": true,
  "data": {
    "totalProducts": 1234,
    "productsManufactured": 156,
    "productsInTransit": 234,
    "productsDelivered": 844,
    "totalScans": 5678,
    "anomaliesDetected": 12,
    "anomaliesResolved": 10,
    "categoryBreakdown": {
      "Electronics": 320,
      "Pharmaceutical": 180,
      "Food": 240
    }
  }
}
```

### Get Anomaly Reports

**GET** `/analytics/anomalies?resolved=false&severity=high`

**Query Parameters:**
- `resolved`: Filter by resolution status
- `severity`: low | medium | high | critical
- `type`: Anomaly type
- `page`: Page number
- `limit`: Items per page

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "productCode": "PROD-ABC123",
      "anomalyType": "DUPLICATE_SCAN",
      "severity": "high",
      "description": "Product scanned 15 times in 1 hour",
      "confidence": 0.9,
      "resolved": false,
      "createdAt": "2024-01-15T14:20:00Z"
    }
  ]
}
```

### Get Supply Chain Visualization

**GET** `/analytics/supply-chain`

Returns data for visualizing product flow across the supply chain.

## Documents

### Upload Document

**POST** `/documents/upload`

Headers:
- `Authorization: Bearer <token>`
- `Content-Type: multipart/form-data`

```
file: <binary_file>
productCode: PROD-ABC123
documentType: certification
```

**Response:**
```json
{
  "success": true,
  "data": {
    "ipfsHash": "QmXYZ789...",
    "url": "https://ipfs.io/ipfs/QmXYZ789..."
  }
}
```

### Retrieve Document

**GET** `/documents/:hash`

Returns the document from IPFS.

## Users

### Get User Profile

**GET** `/users/profile`

Headers: `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "email": "manufacturer@example.com",
    "role": "manufacturer",
    "companyName": "ABC Manufacturing Inc.",
    "walletAddress": "0x742...",
    "isVerified": true,
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

## Error Responses

All endpoints return errors in the following format:

```json
{
  "success": false,
  "error": "Error message here"
}
```

### Common Error Codes

- `400` - Bad Request (invalid input)
- `401` - Unauthorized (missing/invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `429` - Too Many Requests (rate limited)
- `500` - Internal Server Error

## Rate Limiting

- **Window**: 15 minutes
- **Max Requests**: 100 per window
- **Headers**:
  - `X-RateLimit-Limit`: Request limit
  - `X-RateLimit-Remaining`: Remaining requests
  - `X-RateLimit-Reset`: Reset timestamp

## Webhooks (Coming Soon)

Subscribe to real-time events:

- `product.registered`
- `product.transferred`
- `anomaly.detected`
- `quality_check.failed`
