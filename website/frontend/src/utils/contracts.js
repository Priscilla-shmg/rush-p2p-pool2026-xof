import { ethers } from "ethers";

// =====================================================
// ⚠️  METTRE À JOUR CES ADRESSES APRÈS DÉPLOIEMENT
// =====================================================
export const ADDRESSES = {
  sxof: "0x0000000000000000000000000000000000000000",
  vault: "0x0000000000000000000000000000000000000000",
  usdc: "0x0000000000000000000000000000000000000000",
  oracle: "0x0000000000000000000000000000000000000000",
};

// ===== ABI MINIMAUX =====
export const SXOF_ABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address) view returns (uint256)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)",
];

export const USDC_ABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function balanceOf(address) view returns (uint256)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function allowance(address owner, address spender) view returns (uint256)",
  // MockUSDC faucet
  "function mint(address to, uint256 amount)",
];

export const VAULT_ABI = [
  "function deposit(uint256 amount) external",
  "function withdraw(uint256 sxofAmount) external",
  "function getPrice() view returns (int256)",
  "function totalCollateral() view returns (uint256)",
  "function deposits(address) view returns (uint256)",
];

export const ORACLE_ABI = [
  "function latestRoundData() view returns (uint80, int256, uint256, uint256, uint80)",
  "function decimals() view returns (uint8)",
];

// ===== Helpers =====
export function getContract(address, abi, signerOrProvider) {
  if (!address || address === "0x0000000000000000000000000000000000000000") {
    return null;
  }
  return new ethers.Contract(address, abi, signerOrProvider);
}

export function getSxof(signerOrProvider) {
  return getContract(ADDRESSES.sxof, SXOF_ABI, signerOrProvider);
}

export function getUsdc(signerOrProvider) {
  return getContract(ADDRESSES.usdc, USDC_ABI, signerOrProvider);
}

export function getVault(signerOrProvider) {
  return getContract(ADDRESSES.vault, VAULT_ABI, signerOrProvider);
}

export function getOracle(signerOrProvider) {
  return getContract(ADDRESSES.oracle, ORACLE_ABI, signerOrProvider);
}
