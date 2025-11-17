const { create } = require('ipfs-http-client');

class IPFSConfig {
  constructor() {
    this.client = null;
    this.initialized = false;
  }

  initialize() {
    try {
      const auth = 'Basic ' + Buffer.from(
        process.env.IPFS_PROJECT_ID + ':' + process.env.IPFS_PROJECT_SECRET
      ).toString('base64');

      this.client = create({
        host: process.env.IPFS_HOST || 'ipfs.infura.io',
        port: process.env.IPFS_PORT || 5001,
        protocol: process.env.IPFS_PROTOCOL || 'https',
        headers: {
          authorization: auth,
        },
      });

      console.log('IPFS client initialized');
      this.initialized = true;
      return true;
    } catch (error) {
      console.error('IPFS initialization error:', error);
      throw error;
    }
  }

  getClient() {
    if (!this.initialized) {
      throw new Error('IPFS not initialized');
    }
    return this.client;
  }

  async add(content) {
    try {
      const result = await this.client.add(content);
      return result.path; // Returns IPFS hash
    } catch (error) {
      console.error('IPFS add error:', error);
      throw error;
    }
  }

  async addJSON(jsonObject) {
    try {
      const content = JSON.stringify(jsonObject);
      return await this.add(content);
    } catch (error) {
      console.error('IPFS addJSON error:', error);
      throw error;
    }
  }

  async get(hash) {
    try {
      const chunks = [];
      for await (const chunk of this.client.cat(hash)) {
        chunks.push(chunk);
      }
      return Buffer.concat(chunks);
    } catch (error) {
      console.error('IPFS get error:', error);
      throw error;
    }
  }

  async getJSON(hash) {
    try {
      const data = await this.get(hash);
      return JSON.parse(data.toString());
    } catch (error) {
      console.error('IPFS getJSON error:', error);
      throw error;
    }
  }

  getGatewayUrl(hash) {
    return `https://ipfs.io/ipfs/${hash}`;
  }
}

module.exports = new IPFSConfig();
