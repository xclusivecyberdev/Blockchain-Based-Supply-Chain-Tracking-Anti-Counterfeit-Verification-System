# Deployment Guide

This guide covers deploying the entire Supply Chain Tracking Platform.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Environment Setup](#environment-setup)
3. [Smart Contract Deployment](#smart-contract-deployment)
4. [Backend Deployment](#backend-deployment)
5. [Frontend Deployment](#frontend-deployment)
6. [Production Deployment](#production-deployment)

## Prerequisites

### Required Software

- **Node.js** v18+ and npm/yarn
- **MongoDB** v6+ (or MongoDB Atlas account)
- **Redis** v6+ (optional, for caching)
- **Git**
- **Docker** & Docker Compose (for containerized deployment)

### Blockchain Setup

1. **MetaMask Wallet**
   - Create a wallet at https://metamask.io
   - Save your private key securely

2. **Network Setup**
   - **Testnet**: Polygon Mumbai (recommended for testing)
   - **Mainnet**: Polygon or Ethereum

3. **Get Test Tokens**
   ```bash
   # For Polygon Mumbai testnet
   Visit: https://faucet.polygon.technology/
   ```

4. **API Keys Required**
   - **Infura**: https://infura.io (for blockchain RPC)
   - **Polygonscan**: https://polygonscan.com/apis (for contract verification)
   - **IPFS**: https://infura.io/product/ipfs (for decentralized storage)

## Environment Setup

### 1. Clone Repository

```bash
git clone <repository-url>
cd Blockchain-Based-Supply-Chain-Tracking-Anti-Counterfeit-Verification-System
```

### 2. Configure Smart Contracts

```bash
cd contracts
cp .env.example .env
nano .env
```

Update the following variables:

```env
PRIVATE_KEY=your_wallet_private_key
INFURA_API_KEY=your_infura_api_key
POLYGONSCAN_API_KEY=your_polygonscan_api_key
NETWORK=polygon-mumbai
```

### 3. Configure Backend

```bash
cd ../backend
cp .env.example .env
nano .env
```

Update the following:

```env
# Server
NODE_ENV=production
PORT=5000

# Database
MONGODB_URI=mongodb://localhost:27017/supply-chain
REDIS_URL=redis://localhost:6379

# Blockchain
BLOCKCHAIN_NETWORK=polygon-mumbai
RPC_URL=https://polygon-mumbai.infura.io/v3/YOUR_INFURA_KEY
PRIVATE_KEY=your_private_key
SUPPLY_CHAIN_CONTRACT_ADDRESS=<deployed_contract_address>
PRODUCT_NFT_CONTRACT_ADDRESS=<deployed_nft_address>

# IPFS
IPFS_PROJECT_ID=your_ipfs_project_id
IPFS_PROJECT_SECRET=your_ipfs_secret

# JWT
JWT_SECRET=your_random_secret_key
JWT_EXPIRE=7d

# Security
BCRYPT_ROUNDS=10
```

### 4. Configure Vendor Portal

```bash
cd ../vendor-portal
cp .env.example .env.local
nano .env.local
```

```env
NEXT_PUBLIC_API_URL=https://api.yourdomaincom/api/v1
NEXT_PUBLIC_BLOCKCHAIN_NETWORK=polygon-mumbai
NEXT_PUBLIC_CHAIN_ID=80001
```

### 5. Configure Consumer App

```bash
cd ../consumer-app
cp .env.example .env.local
```

## Smart Contract Deployment

### 1. Install Dependencies

```bash
cd contracts
npm install
```

### 2. Compile Contracts

```bash
npm run compile
```

This will create artifacts in the `artifacts/` directory.

### 3. Deploy to Testnet

```bash
npm run deploy:testnet
```

**Expected Output:**
```
Deploying contracts with account: 0x...
ProductNFT deployed to: 0xABC123...
SupplyChain deployed to: 0xDEF456...
```

Save these addresses - you'll need them for backend configuration.

### 4. Verify Contracts (Optional)

```bash
npx hardhat verify --network polygon-mumbai <CONTRACT_ADDRESS>
```

### 5. Deploy to Mainnet

⚠️ **Warning**: Mainnet deployment costs real money!

```bash
# Make sure you have enough MATIC in your wallet
npm run deploy:mainnet
```

## Backend Deployment

### Local Development

```bash
cd backend
npm install
npm run dev
```

The API will be available at http://localhost:5000

### Production Deployment

#### Option 1: PM2 (Process Manager)

```bash
# Install PM2 globally
npm install -g pm2

# Start backend
cd backend
npm install --production
pm2 start src/index.js --name supply-chain-api

# Save PM2 configuration
pm2 save
pm2 startup
```

#### Option 2: Docker

```bash
cd backend
docker build -t supply-chain-api .
docker run -d -p 5000:5000 --env-file .env supply-chain-api
```

### Database Setup

#### MongoDB

**Option 1: Local Installation**

```bash
# Ubuntu/Debian
sudo apt-get install mongodb

# Start MongoDB
sudo systemctl start mongodb
```

**Option 2: MongoDB Atlas (Cloud)**

1. Create account at https://www.mongodb.com/cloud/atlas
2. Create a cluster
3. Get connection string
4. Update `MONGODB_URI` in `.env`

#### Redis (Optional)

```bash
# Ubuntu/Debian
sudo apt-get install redis-server

# Start Redis
sudo systemctl start redis
```

## Frontend Deployment

### Vendor Portal

#### Local Development

```bash
cd vendor-portal
npm install
npm run dev
```

Visit http://localhost:3000

#### Production Build

```bash
npm run build
npm start
```

#### Deploy to Vercel

```bash
npm install -g vercel
vercel
```

Follow the prompts to deploy.

#### Deploy to Netlify

```bash
npm run build
# Upload the .next/ folder to Netlify
```

### Consumer App

```bash
cd consumer-app
npm install
npm run build
npm start
```

Deploy to Vercel or any static hosting platform.

## Production Deployment

### Complete Docker Compose Setup

Create `docker-compose.yml` in the root directory:

```yaml
version: '3.8'

services:
  mongodb:
    image: mongo:6
    ports:
      - "27017:27017"
    volumes:
      - mongo-data:/data/db
    environment:
      MONGO_INITDB_ROOT_USERNAME: admin
      MONGO_INITDB_ROOT_PASSWORD: password

  redis:
    image: redis:alpine
    ports:
      - "6379:6379"

  backend:
    build: ./backend
    ports:
      - "5000:5000"
    depends_on:
      - mongodb
      - redis
    environment:
      - NODE_ENV=production
      - MONGODB_URI=mongodb://admin:password@mongodb:27017/supply-chain
      - REDIS_URL=redis://redis:6379
    env_file:
      - ./backend/.env

  vendor-portal:
    build: ./vendor-portal
    ports:
      - "3000:3000"
    depends_on:
      - backend
    environment:
      - NEXT_PUBLIC_API_URL=http://backend:5000/api/v1

  consumer-app:
    build: ./consumer-app
    ports:
      - "3001:3001"
    depends_on:
      - backend

volumes:
  mongo-data:
```

Start all services:

```bash
docker-compose up -d
```

### Nginx Configuration

Create `/etc/nginx/sites-available/supply-chain`:

```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

server {
    listen 80;
    server_name vendor.yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

server {
    listen 80;
    server_name verify.yourdomain.com;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable and restart Nginx:

```bash
sudo ln -s /etc/nginx/sites-available/supply-chain /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### SSL Certificate (Let's Encrypt)

```bash
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d api.yourdomain.com -d vendor.yourdomain.com -d verify.yourdomain.com
```

## Health Checks

### Backend

```bash
curl http://localhost:5000/health
```

Expected response:
```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Smart Contracts

```bash
cd contracts
npx hardhat run scripts/verify-deployment.js --network polygon-mumbai
```

## Monitoring

### Setup PM2 Monitoring

```bash
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 30
```

### Application Logs

```bash
# Backend logs
pm2 logs supply-chain-api

# View specific logs
tail -f backend/logs/all.log
```

## Backup

### Database Backup

```bash
# MongoDB backup
mongodump --uri="mongodb://localhost:27017/supply-chain" --out=/backup/$(date +%Y%m%d)

# MongoDB restore
mongorestore --uri="mongodb://localhost:27017/supply-chain" /backup/20240101
```

### Contract Data

All blockchain data is automatically backed up on the blockchain. No additional backup needed.

## Security Checklist

- [ ] Change all default passwords
- [ ] Use environment variables for secrets
- [ ] Enable firewall (UFW)
- [ ] Setup SSL certificates
- [ ] Enable rate limiting
- [ ] Regular security updates
- [ ] Setup monitoring and alerts
- [ ] Backup private keys offline
- [ ] Use hardware wallet for mainnet
- [ ] Enable 2FA for all services

## Troubleshooting

### Contract Deployment Fails

```bash
# Check wallet balance
npx hardhat run scripts/check-balance.js --network polygon-mumbai

# Increase gas price in hardhat.config.js
```

### Backend Can't Connect to Blockchain

- Verify RPC URL is correct
- Check Infura API limits
- Ensure contract addresses are correct

### Database Connection Issues

- Verify MongoDB is running: `sudo systemctl status mongodb`
- Check MongoDB logs: `sudo journalctl -u mongodb`
- Verify connection string format

## Support

For issues and questions:
- GitHub Issues: <repository-url>/issues
- Documentation: /docs
- Email: support@yourdomain.com
