// ===== RÉSEAU =====
export const SEPOLIA_CHAIN_ID = "0xaa36a7"; // 11155111
export const SEPOLIA_CHAIN_ID_DEC = 11155111;

export const SEPOLIA_NETWORK = {
  chainId: SEPOLIA_CHAIN_ID,
  chainName: "Sepolia Testnet",
  nativeCurrency: { name: "SepoliaETH", symbol: "ETH", decimals: 18 },
  rpcUrls: ["https://rpc.sepolia.org"],
  blockExplorerUrls: ["https://sepolia.etherscan.io"],
};

// ===== TAUX FIXE =====
export const XOF_EUR_RATE = 655.957;
export const EUR_USD_FALLBACK = 1.08;

// ===== BACKEND =====
export const API_URL = "/api";

// ===== ETHERSCAN =====
export const EXPLORER_URL = "https://sepolia.etherscan.io";
export const txUrl = (hash) => `${EXPLORER_URL}/tx/${hash}`;
export const addrUrl = (addr) => `${EXPLORER_URL}/address/${addr}`;
