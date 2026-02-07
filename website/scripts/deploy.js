/**
 * sXOF Deploy Script — Sepolia
 *
 * Ce script est un TEMPLATE. Adaptez-le à votre framework (Hardhat, Foundry, etc.)
 *
 * Ordre de déploiement :
 * 1. MockUSDC (faucet pour tests)
 * 2. MockPriceOracle (simule Chainlink EUR/USD)
 * 3. sXOF Token
 * 4. SXOFVault (reçoit les adresses de MockUSDC, Oracle, sXOF)
 * 5. Transférer ownership du sXOF token au Vault
 *
 * Usage (avec ethers.js + dotenv) :
 *   node scripts/deploy.js
 */

require("dotenv").config({ path: "../backend/.env" });
const { ethers } = require("ethers");

async function main() {
  const RPC = process.env.SEPOLIA_RPC_URL;
  const PK = process.env.PRIVATE_KEY;

  if (!RPC || !PK) {
    console.error("❌ Configurez SEPOLIA_RPC_URL et PRIVATE_KEY dans backend/.env");
    process.exit(1);
  }

  const provider = new ethers.JsonRpcProvider(RPC);
  const wallet = new ethers.Wallet(PK, provider);

  console.log(`\n  Deployer: ${wallet.address}`);
  console.log(`  Network:  Sepolia`);
  console.log(`  Balance:  ${ethers.formatEther(await provider.getBalance(wallet.address))} ETH\n`);

  // ============================================================
  // ⚠️  REMPLACEZ CES SECTIONS PAR VOS VRAIS DÉPLOIEMENTS
  // ============================================================

  // 1. Deploy MockUSDC
  console.log("1. Deploying MockUSDC...");
  // const MockUSDC = new ethers.ContractFactory(MOCK_USDC_ABI, MOCK_USDC_BYTECODE, wallet);
  // const mockUsdc = await MockUSDC.deploy();
  // await mockUsdc.waitForDeployment();
  // console.log(`   MockUSDC: ${await mockUsdc.getAddress()}`);

  // 2. Deploy MockPriceOracle (EUR/USD = 1.08 → 108000000 with 8 decimals)
  console.log("2. Deploying MockPriceOracle...");
  // const Oracle = new ethers.ContractFactory(ORACLE_ABI, ORACLE_BYTECODE, wallet);
  // const oracle = await Oracle.deploy(108000000); // 1.08 EUR/USD
  // await oracle.waitForDeployment();
  // console.log(`   Oracle: ${await oracle.getAddress()}`);

  // 3. Deploy sXOF Token
  console.log("3. Deploying sXOF Token...");
  // const SXOF = new ethers.ContractFactory(SXOF_ABI, SXOF_BYTECODE, wallet);
  // const sxof = await SXOF.deploy();
  // await sxof.waitForDeployment();
  // console.log(`   sXOF: ${await sxof.getAddress()}`);

  // 4. Deploy SXOFVault
  console.log("4. Deploying SXOFVault...");
  // const Vault = new ethers.ContractFactory(VAULT_ABI, VAULT_BYTECODE, wallet);
  // const vault = await Vault.deploy(sxofAddr, usdcAddr, oracleAddr);
  // await vault.waitForDeployment();
  // console.log(`   Vault: ${await vault.getAddress()}`);

  // 5. Transfer sXOF ownership to Vault
  console.log("5. Transferring sXOF ownership to Vault...");
  // await sxof.transferOwnership(vaultAddr);
  // console.log("   ✓ Ownership transferred\n");

  console.log(`
  ╔══════════════════════════════════════════════════════╗
  ║  DEPLOYMENT COMPLETE — Mettez à jour les adresses   ║
  ╠══════════════════════════════════════════════════════╣
  ║  → frontend/src/utils/contracts.js (ADDRESSES)      ║
  ║  → backend/.env                                     ║
  ╚══════════════════════════════════════════════════════╝
  `);
}

main().catch(console.error);
