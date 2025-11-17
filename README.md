# Blockchain-Based Supply Chain Tracking & Anti-Counterfeit Verification System

A comprehensive blockchain-powered platform that ensures transparency, immutability, and anti-counterfeit verification across product lifecycles.

## 🎯 Features

### Core Capabilities
- **Blockchain Integration**: Ethereum/Polygon smart contracts for immutable record-keeping
- **Product Digital Identity**: Unique on-chain identifiers for every product
- **QR/NFC Verification**: Real-time product authenticity checks
- **Multi-Role Portal**: Manufacturer, distributor, retailer, and admin interfaces
- **Supply Chain Visualization**: Interactive maps and real-time tracking
- **AI Anomaly Detection**: Machine learning-based counterfeit detection
- **IPFS Document Storage**: Decentralized storage for certificates and documents
- **Consumer App**: Mobile/web app for product verification

### Tracking Capabilities
- Product batch tracking
- Timestamp verification
- Origin details
- Transfer of custody logging
- Quality check records
- Environmental condition monitoring (temperature, humidity)
- Location tracking
- Certification management

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Supply Chain Platform                    │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Consumer   │  │   Vendor     │  │   Admin      │      │
│  │     App      │  │   Portal     │  │  Dashboard   │      │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘      │
│         │                  │                  │              │
│         └──────────────────┼──────────────────┘              │
│                            │                                 │
│                   ┌────────▼────────┐                        │
│                   │   Backend API   │                        │
│                   │  (Express.js)   │                        │
│                   └────────┬────────┘                        │
│                            │                                 │
│         ┌──────────────────┼──────────────────┐             │
│         │                  │                  │             │
│  ┌──────▼───────┐  ┌──────▼──────┐  ┌────────▼──────┐     │
│  │  Blockchain  │  │    IPFS     │  │   AI Engine   │     │
│  │ (ETH/Polygon)│  │   Storage   │  │  (Anomaly Det)│     │
│  └──────────────┘  └─────────────┘  └───────────────┘     │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

## 📁 Project Structure

```
├── contracts/              # Smart contracts (Solidity)
│   ├── SupplyChain.sol    # Main supply chain contract
│   ├── ProductNFT.sol     # Product digital identity NFT
│   ├── AccessControl.sol  # Role-based access control
│   └── tests/             # Contract tests
│
├── backend/               # Backend API
│   ├── src/
│   │   ├── controllers/   # API controllers
│   │   ├── services/      # Business logic
│   │   ├── blockchain/    # Web3 integration
│   │   ├── middleware/    # Auth, validation
│   │   ├── models/        # Database models
│   │   └── routes/        # API routes
│   └── tests/
│
├── vendor-portal/         # Vendor dashboard (Next.js)
│   ├── components/        # React components
│   ├── pages/            # Next.js pages
│   ├── hooks/            # Custom hooks
│   └── utils/            # Helper functions
│
├── consumer-app/          # Consumer verification app
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── screens/      # App screens
│   │   └── services/     # API services
│   └── mobile/           # React Native code
│
├── shared/               # Shared utilities
│   ├── constants/        # Shared constants
│   ├── types/           # TypeScript types
│   └── utils/           # Shared functions
│
├── docs/                # Documentation
└── scripts/             # Deployment scripts
```

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- npm/yarn
- MetaMask wallet
- MongoDB
- Hardhat

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd Blockchain-Based-Supply-Chain-Tracking-Anti-Counterfeit-Verification-System
```

2. **Install dependencies**
```bash
# Install contract dependencies
cd contracts && npm install

# Install backend dependencies
cd ../backend && npm install

# Install vendor portal dependencies
cd ../vendor-portal && npm install

# Install consumer app dependencies
cd ../consumer-app && npm install
```

3. **Configure environment variables**
```bash
# Copy example env files
cp contracts/.env.example contracts/.env
cp backend/.env.example backend/.env
cp vendor-portal/.env.example vendor-portal/.env
```

4. **Deploy smart contracts**
```bash
cd contracts
npm run compile
npm run deploy:testnet
```

5. **Start backend API**
```bash
cd backend
npm run dev
```

6. **Start vendor portal**
```bash
cd vendor-portal
npm run dev
```

7. **Start consumer app**
```bash
cd consumer-app
npm start
```

## 🔐 User Roles

### Manufacturer
- Register products
- Generate QR codes
- Record manufacturing details
- Initiate product transfer

### Distributor
- Accept product transfers
- Update shipping status
- Record environmental conditions
- Transfer to retailers

### Retailer
- Receive products
- Update inventory
- Complete final delivery

### Consumer
- Scan QR codes
- Verify authenticity
- View product history
- Report issues

### Admin
- Manage user roles
- Monitor platform
- View audit trails
- Manage anomaly alerts

## 🔑 Key Features Explained

### Blockchain Tracking
Each product receives a unique NFT-based identity stored on Ethereum/Polygon. All events (manufacturing, shipping, transfers) are recorded as immutable transactions.

### QR/NFC Verification
Products are tagged with QR codes containing encrypted product IDs. Scanning reveals the complete supply chain history.

### AI Anomaly Detection
Machine learning models analyze patterns to detect:
- Unauthorized custody changes
- Unusual geographic movements
- Duplicate scanning patterns
- Temperature violations
- Time anomalies

### IPFS Document Storage
Certificates, test results, and compliance documents are stored on IPFS with hashes recorded on-chain for verification.

## 📊 API Endpoints

### Product Management
- `POST /api/products` - Register new product
- `GET /api/products/:id` - Get product details
- `PUT /api/products/:id/transfer` - Transfer custody
- `GET /api/products/:id/history` - Get complete history

### Verification
- `POST /api/verify/qr` - Verify QR code
- `GET /api/verify/:productId` - Get verification status

### Analytics
- `GET /api/analytics/dashboard` - Dashboard metrics
- `GET /api/analytics/anomalies` - Anomaly reports
- `GET /api/analytics/supply-chain` - Supply chain visualization

## 🧪 Testing

```bash
# Test smart contracts
cd contracts && npm test

# Test backend
cd backend && npm test

# Test frontend
cd vendor-portal && npm test
```

## 📈 Monitoring & Analytics

The platform includes comprehensive dashboards showing:
- Real-time product location
- Supply chain route visualization
- Delay predictions
- Risk alerts
- Anomaly detection reports
- Performance metrics

## 🔒 Security

- Multi-signature wallet support
- Role-based access control (RBAC)
- Encrypted private key storage
- API rate limiting
- Input validation
- CORS protection
- Audit logging

## 📝 License

MIT License

## 👥 Contributing

See [CONTRIBUTING.md](./docs/CONTRIBUTING.md)

## 📞 Support

For issues and questions, please open an issue on GitHub.

---

Built with ❤️ using Ethereum, IPFS, React, and Node.js
