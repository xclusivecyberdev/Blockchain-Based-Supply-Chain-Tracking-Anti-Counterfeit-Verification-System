# System Architecture

## Overview

The Supply Chain Tracking Platform is a distributed system that combines blockchain technology, IPFS, AI/ML, and traditional web technologies to provide end-to-end product tracking and anti-counterfeit verification.

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Client Layer                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────┐ │
│  │  Vendor Portal   │  │  Consumer App    │  │  Mobile App  │ │
│  │   (Next.js)      │  │   (Next.js)      │  │ (React Native)│ │
│  └────────┬─────────┘  └────────┬─────────┘  └──────┬───────┘ │
│           │                     │                     │          │
└───────────┼─────────────────────┼─────────────────────┼──────────┘
            │                     │                     │
            └─────────────────────┴─────────────────────┘
                                  │
┌─────────────────────────────────┼─────────────────────────────────┐
│                         Application Layer                         │
├─────────────────────────────────┼─────────────────────────────────┤
│                                                                    │
│                     ┌───────────▼───────────┐                     │
│                     │   API Gateway/LB      │                     │
│                     └───────────┬───────────┘                     │
│                                 │                                  │
│               ┌─────────────────┴─────────────────┐               │
│               │                                   │               │
│      ┌────────▼────────┐              ┌──────────▼────────┐      │
│      │  Express.js API │              │  WebSocket Server │      │
│      │   (Node.js)     │              │  (Real-time)      │      │
│      └────────┬────────┘              └───────────────────┘      │
│               │                                                    │
│    ┌──────────┼──────────┐                                       │
│    │          │          │                                       │
│ ┌──▼───┐  ┌──▼───┐  ┌──▼───┐                                   │
│ │Auth  │  │Product│  │Analytics│                                │
│ │Service│ │Service│ │ Service│                                  │
│ └──┬───┘  └──┬───┘  └──┬───┘                                   │
│    │         │         │                                         │
└────┼─────────┼─────────┼─────────────────────────────────────────┘
     │         │         │
┌────┼─────────┼─────────┼─────────────────────────────────────────┐
│    │         │         │         Data Layer                       │
├────┼─────────┼─────────┼─────────────────────────────────────────┤
│    │         │         │                                          │
│ ┌──▼─────────▼─────────▼───┐  ┌──────────────┐  ┌──────────────┐│
│ │      MongoDB             │  │    Redis      │  │  ML Models   ││
│ │  (Application Data)      │  │   (Cache)     │  │  (TensorFlow)││
│ └──────────────────────────┘  └──────────────┘  └──────────────┘│
│                                                                    │
└────────────────────────────────────────────────────────────────────┘
     │         │         │
┌────┼─────────┼─────────┼─────────────────────────────────────────┐
│    │         │         │    Blockchain & Storage Layer            │
├────┼─────────┼─────────┼─────────────────────────────────────────┤
│    │         │         │                                          │
│ ┌──▼─────────▼─────────▼───┐  ┌──────────────┐  ┌──────────────┐│
│ │  Smart Contracts         │  │     IPFS      │  │  External    ││
│ │  (Ethereum/Polygon)      │  │  (Documents)  │  │   APIs       ││
│ │  - SupplyChain.sol       │  │               │  │              ││
│ │  - ProductNFT.sol        │  │               │  │              ││
│ │  - AccessControl.sol     │  │               │  │              ││
│ └──────────────────────────┘  └──────────────┘  └──────────────┘│
│                                                                    │
└────────────────────────────────────────────────────────────────────┘
```

## Component Details

### Client Layer

#### 1. Vendor Portal (Next.js)

**Purpose**: Multi-role dashboard for manufacturers, distributors, and retailers

**Key Features**:
- Product registration and management
- Supply chain tracking visualization
- Analytics dashboard
- Role-based access control
- QR code generation

**Tech Stack**:
- Next.js 14
- React 18
- TailwindCSS
- Chart.js / Recharts
- Web3 integration (ethers.js)

#### 2. Consumer App (Next.js/PWA)

**Purpose**: Product verification for end consumers

**Key Features**:
- QR code scanning
- Product authenticity verification
- Supply chain history viewing
- Counterfeit reporting

**Tech Stack**:
- Next.js 14
- Camera/QR scanning libraries
- PWA capabilities
- Responsive design

#### 3. Mobile App (React Native) - Future

Native mobile apps for iOS and Android with offline capabilities.

### Application Layer

#### API Gateway

**Purpose**: Central entry point for all client requests

**Responsibilities**:
- Request routing
- Load balancing
- Rate limiting
- Authentication/Authorization
- Request/Response transformation

**Implementation**: Nginx or AWS API Gateway

#### Express.js Backend

**Core Services**:

1. **Authentication Service**
   - JWT-based authentication
   - Wallet signature verification
   - Role management
   - Session handling

2. **Product Service**
   - Product registration
   - Transfer management
   - Environmental data logging
   - Quality check recording

3. **Blockchain Service**
   - Smart contract interaction
   - Transaction management
   - Event listening
   - Gas optimization

4. **IPFS Service**
   - Document upload/retrieval
   - Metadata storage
   - Content addressing

5. **Analytics Service**
   - Metrics calculation
   - Report generation
   - Anomaly detection coordination

6. **ML Service**
   - Anomaly detection
   - Pattern analysis
   - Risk scoring

### Data Layer

#### MongoDB

**Collections**:

1. **users**
   - User accounts
   - Company information
   - Roles and permissions

2. **products**
   - Product metadata
   - Current state
   - QR code data
   - References to blockchain data

3. **scanEvents**
   - Scan history
   - Location data
   - Device information

4. **anomalies**
   - Detected anomalies
   - Risk assessments
   - Resolution status

5. **metrics**
   - Daily/weekly/monthly aggregates
   - Performance data

#### Redis

**Usage**:
- Session storage
- API response caching
- Rate limiting counters
- Real-time data buffering

#### ML Models

**TensorFlow.js Models**:
- Anomaly detection model
- Pattern recognition
- Risk prediction

### Blockchain & Storage Layer

#### Smart Contracts (Solidity)

##### 1. SupplyChainAccessControl.sol

**Purpose**: Role-based access control

**Key Functions**:
- `grantRoleWithMetadata()`: Assign roles to users
- `suspendUser()`: Temporarily disable user
- `getUserRoles()`: Retrieve user permissions

##### 2. ProductNFT.sol

**Purpose**: Unique product identity as NFT

**Key Functions**:
- `mintProduct()`: Create new product NFT
- `verifyProductByCode()`: Verify product exists
- `deactivateProduct()`: Mark product as inactive

##### 3. SupplyChain.sol

**Purpose**: Main supply chain logic

**Key Functions**:
- `registerProduct()`: Register new product
- `transferProduct()`: Transfer custody
- `recordEnvironmentalData()`: Log conditions
- `performQualityCheck()`: Record inspections
- `reportAnomaly()`: Flag suspicious activity
- `verifyProduct()`: Check authenticity

**Events**:
- `ProductRegistered`
- `ProductTransferred`
- `EnvironmentalDataRecorded`
- `QualityCheckPerformed`
- `AnomalyDetected`

#### IPFS Integration

**Stored Data**:
- Product images and metadata
- Certificates and documents
- Quality check reports
- Large datasets

**Flow**:
1. Upload document to IPFS
2. Receive content hash (CID)
3. Store hash on blockchain
4. Retrieve via IPFS gateway

## Data Flow

### Product Registration Flow

```
1. Manufacturer initiates registration via Vendor Portal
2. Frontend sends request to Backend API
3. Backend:
   a. Validates input
   b. Generates unique product code
   c. Creates QR code
   d. Uploads metadata to IPFS
   e. Calls smart contract registerProduct()
4. Smart Contract:
   a. Mints ProductNFT
   b. Creates product record
   c. Emits ProductRegistered event
5. Backend:
   a. Waits for transaction confirmation
   b. Saves to MongoDB
   c. Returns product data + QR code to frontend
6. Frontend displays success and QR code
```

### Product Verification Flow

```
1. Consumer scans QR code via Consumer App
2. Frontend decrypts QR data
3. Backend receives verification request
4. Parallel operations:
   a. Query MongoDB for product data
   b. Query blockchain for on-chain verification
   c. Run AI anomaly detection
   d. Log scan event
5. Aggregate results:
   - Product details
   - Blockchain verification status
   - Complete history
   - Risk assessment
6. Return comprehensive verification result
7. Frontend displays:
   - Authentic/Suspicious status
   - Product information
   - Supply chain journey
   - Security warnings (if any)
```

### Anomaly Detection Flow

```
1. Scan event triggers anomaly detection
2. ML Service:
   a. Fetch historical scan data
   b. Extract features
   c. Run detection algorithms:
      - Duplicate scan detection
      - Geographic anomaly detection
      - Time-based anomaly detection
      - Pattern analysis
3. If anomaly detected:
   a. Save to anomalies collection
   b. Calculate risk score
   c. Optionally report to blockchain
   d. Trigger alerts
4. Return risk assessment
```

## Security Architecture

### Authentication & Authorization

1. **JWT Tokens**: Stateless authentication
2. **Wallet Signatures**: Ethereum signature verification
3. **Role-Based Access Control**: Smart contract enforced
4. **API Keys**: For service-to-service communication

### Data Security

1. **Encryption at Rest**: MongoDB encryption
2. **Encryption in Transit**: TLS/SSL
3. **Private Key Management**: Hardware wallets for production
4. **Environment Variables**: Secrets management

### Smart Contract Security

1. **Access Control**: Role-based permissions
2. **Input Validation**: Require statements
3. **Reentrancy Protection**: Checks-effects-interactions pattern
4. **Event Logging**: Complete audit trail

## Scalability Considerations

### Horizontal Scaling

- **API Servers**: Load balanced Node.js instances
- **Database**: MongoDB replica sets
- **Cache**: Redis cluster

### Vertical Scaling

- **Blockchain**: Layer 2 solutions (Polygon)
- **IPFS**: Pinning service (Pinata, Infura)

### Optimization

- **Caching**: Redis for frequently accessed data
- **Database Indexing**: Optimized MongoDB queries
- **CDN**: Static asset delivery
- **Lazy Loading**: Frontend optimizations

## Monitoring & Observability

### Application Monitoring

- **PM2**: Process management
- **Winston**: Logging
- **Custom Metrics**: Business KPIs

### Blockchain Monitoring

- **Event Listeners**: Track contract events
- **Transaction Monitoring**: Gas usage, failures
- **Balance Alerts**: Low balance warnings

### Infrastructure Monitoring

- **Server Health**: CPU, memory, disk
- **Database Performance**: Query times, connections
- **Network**: Latency, throughput

## Disaster Recovery

### Backup Strategy

1. **MongoDB**: Daily automated backups
2. **Environment Configs**: Version controlled
3. **Private Keys**: Offline cold storage
4. **Blockchain Data**: Immutable, always available

### Recovery Procedures

1. Database restoration from backup
2. Smart contract redeployment (if necessary)
3. API server redeployment
4. IPFS data re-pinning

## Technology Stack Summary

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js, React, TailwindCSS |
| Backend | Node.js, Express |
| Database | MongoDB, Redis |
| Blockchain | Solidity, Hardhat, Ethers.js |
| Storage | IPFS |
| ML/AI | TensorFlow.js |
| DevOps | Docker, PM2, Nginx |
| Testing | Hardhat (contracts), Jest (backend) |
| Monitoring | Winston, PM2 |

## Future Enhancements

1. **Layer 2 Integration**: Optimism, Arbitrum
2. **Cross-Chain**: Multi-chain support
3. **Advanced ML**: Deep learning models
4. **IoT Integration**: Sensor data integration
5. **GraphQL API**: Alternative to REST
6. **Microservices**: Service decomposition
7. **Kubernetes**: Container orchestration
