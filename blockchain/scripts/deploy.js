import { ethers } from "ethers";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  // Connect directly to local Hardhat node
  const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
  const privateKey = "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
  const deployer = new ethers.Wallet(privateKey, provider);
  console.log("Deploying with account:", deployer.address);

  // Read compiled artifacts (run 'npx hardhat compile' first)
  const auditLoggerArtifact = JSON.parse(
    fs.readFileSync(path.join(__dirname, "../artifacts/contracts/AuditLogger.sol/AuditLogger.json"), "utf8")
  );
  const didRegistryArtifact = JSON.parse(
    fs.readFileSync(path.join(__dirname, "../artifacts/contracts/DIDRegistry.sol/DIDRegistry.json"), "utf8")
  );

  // Deploy AuditLogger
  const AuditLoggerFactory = new ethers.ContractFactory(
    auditLoggerArtifact.abi,
    auditLoggerArtifact.bytecode,
    deployer
  );
  const auditLogger = await AuditLoggerFactory.deploy();
  await auditLogger.waitForDeployment();
  const auditLoggerAddress = await auditLogger.getAddress();
  console.log("✅ AuditLogger deployed to:", auditLoggerAddress);

  // Deploy DIDRegistry
  const DIDRegistryFactory = new ethers.ContractFactory(
    didRegistryArtifact.abi,
    didRegistryArtifact.bytecode,
    deployer
  );
  const didRegistry = await DIDRegistryFactory.deploy();
  await didRegistry.waitForDeployment();
  const didRegistryAddress = await didRegistry.getAddress();
  console.log("✅ DIDRegistry deployed to:", didRegistryAddress);

  // Save addresses
  const addrs = {
    AuditLogger: auditLoggerAddress,
    DIDRegistry: didRegistryAddress,
  };

  const p = path.join(__dirname, "..", "..", ".data", "contract-addresses.json");
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(addrs, null, 2));

  console.log("\n🎉 Done! Copy this into your .env.local:");
  console.log("AUDIT_LOGGER_CONTRACT_ADDRESS=" + auditLoggerAddress);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});