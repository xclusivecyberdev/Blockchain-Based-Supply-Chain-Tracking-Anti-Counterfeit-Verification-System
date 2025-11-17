const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Starting deployment...");

  // Get deployer account
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", hre.ethers.formatEther(balance), "ETH");

  // Deploy ProductNFT
  console.log("\n1. Deploying ProductNFT...");
  const ProductNFT = await hre.ethers.getContractFactory("ProductNFT");
  const productNFT = await ProductNFT.deploy();
  await productNFT.waitForDeployment();
  const productNFTAddress = await productNFT.getAddress();
  console.log("ProductNFT deployed to:", productNFTAddress);

  // Deploy SupplyChain
  console.log("\n2. Deploying SupplyChain...");
  const SupplyChain = await hre.ethers.getContractFactory("SupplyChain");
  const supplyChain = await SupplyChain.deploy(productNFTAddress);
  await supplyChain.waitForDeployment();
  const supplyChainAddress = await supplyChain.getAddress();
  console.log("SupplyChain deployed to:", supplyChainAddress);

  // Set SupplyChain as owner of ProductNFT
  console.log("\n3. Transferring ProductNFT ownership to SupplyChain...");
  const transferTx = await productNFT.transferOwnership(supplyChainAddress);
  await transferTx.wait();
  console.log("Ownership transferred successfully");

  // Save deployment info
  const deploymentInfo = {
    network: hre.network.name,
    deployer: deployer.address,
    timestamp: new Date().toISOString(),
    contracts: {
      ProductNFT: productNFTAddress,
      SupplyChain: supplyChainAddress,
    },
  };

  const deploymentPath = path.join(__dirname, "..", "deployments");
  if (!fs.existsSync(deploymentPath)) {
    fs.mkdirSync(deploymentPath, { recursive: true });
  }

  const fileName = `deployment-${hre.network.name}-${Date.now()}.json`;
  fs.writeFileSync(
    path.join(deploymentPath, fileName),
    JSON.stringify(deploymentInfo, null, 2)
  );

  // Save latest deployment
  fs.writeFileSync(
    path.join(deploymentPath, "latest.json"),
    JSON.stringify(deploymentInfo, null, 2)
  );

  console.log("\n✅ Deployment completed successfully!");
  console.log("\nDeployment details saved to:", fileName);
  console.log("\n📋 Summary:");
  console.log("  Network:", hre.network.name);
  console.log("  ProductNFT:", productNFTAddress);
  console.log("  SupplyChain:", supplyChainAddress);

  // Setup initial roles (optional)
  if (process.env.SETUP_ROLES === "true") {
    console.log("\n4. Setting up initial roles...");

    // Grant MANUFACTURER_ROLE to deployer
    const MANUFACTURER_ROLE = await supplyChain.MANUFACTURER_ROLE();
    await supplyChain.grantRoleWithMetadata(
      deployer.address,
      MANUFACTURER_ROLE,
      "Initial Manufacturer"
    );
    console.log("Granted MANUFACTURER_ROLE to deployer");
  }

  console.log("\n🎉 All done!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
