const { ethers } = require('ethers');

// Contract ABIs (simplified - import from artifacts in production)
const SUPPLY_CHAIN_ABI = require('../../../contracts/artifacts/contracts/SupplyChain.sol/SupplyChain.json').abi;
const PRODUCT_NFT_ABI = require('../../../contracts/artifacts/contracts/ProductNFT.sol/ProductNFT.json').abi;

class BlockchainConfig {
  constructor() {
    this.provider = null;
    this.signer = null;
    this.supplyChainContract = null;
    this.productNFTContract = null;
    this.initialized = false;
  }

  async initialize() {
    try {
      // Connect to blockchain network
      this.provider = new ethers.JsonRpcProvider(process.env.RPC_URL);

      // Create wallet signer
      this.signer = new ethers.Wallet(process.env.PRIVATE_KEY, this.provider);

      // Initialize contracts
      this.supplyChainContract = new ethers.Contract(
        process.env.SUPPLY_CHAIN_CONTRACT_ADDRESS,
        SUPPLY_CHAIN_ABI,
        this.signer
      );

      this.productNFTContract = new ethers.Contract(
        process.env.PRODUCT_NFT_CONTRACT_ADDRESS,
        PRODUCT_NFT_ABI,
        this.signer
      );

      // Test connection
      const network = await this.provider.getNetwork();
      console.log(`Connected to blockchain network: ${network.name} (ChainID: ${network.chainId})`);

      this.initialized = true;
      return true;
    } catch (error) {
      console.error('Blockchain initialization error:', error);
      throw error;
    }
  }

  getProvider() {
    if (!this.initialized) {
      throw new Error('Blockchain not initialized');
    }
    return this.provider;
  }

  getSigner() {
    if (!this.initialized) {
      throw new Error('Blockchain not initialized');
    }
    return this.signer;
  }

  getSupplyChainContract() {
    if (!this.initialized) {
      throw new Error('Blockchain not initialized');
    }
    return this.supplyChainContract;
  }

  getProductNFTContract() {
    if (!this.initialized) {
      throw new Error('Blockchain not initialized');
    }
    return this.productNFTContract;
  }

  async getTransactionReceipt(txHash) {
    return await this.provider.getTransactionReceipt(txHash);
  }

  async waitForTransaction(txHash, confirmations = 1) {
    const tx = await this.provider.getTransaction(txHash);
    return await tx.wait(confirmations);
  }
}

module.exports = new BlockchainConfig();
