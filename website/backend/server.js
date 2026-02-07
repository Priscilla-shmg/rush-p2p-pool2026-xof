require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { ethers } = require("ethers");

const app = express();
app.use(cors());
app.use(express.json());

// ============================================================
// CONFIG
// ============================================================
const PORT = process.env.PORT || 3001;
const RPC = process.env.SEPOLIA_RPC_URL || "https://rpc.sepolia.org";
const XOF_EUR_RATE = parseFloat(process.env.XOF_EUR_RATE) || 655.957;

// Provider (lecture seule — pas besoin de clé privée pour les GET)
let provider;
try {
  provider = new ethers.JsonRpcProvider(RPC);
} catch (e) {
  console.error("⚠️  Impossible de se connecter au RPC:", e.message);
}

// ============================================================
// ABI minimaux — adaptez selon vos contrats déployés
// ============================================================
const ERC20_ABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address) view returns (uint256)",
];

const VAULT_ABI = [
  "function totalCollateral() view returns (uint256)",
  "function getPrice() view returns (int256)",
  "function deposits(address) view returns (uint256)",
];

// Chainlink AggregatorV3 ABI (pour lire le prix EUR/USD)
const ORACLE_ABI = [
  "function latestRoundData() view returns (uint80, int256, uint256, uint256, uint80)",
  "function decimals() view returns (uint8)",
];

// ============================================================
// Helpers
// ============================================================
function getContract(address, abi) {
  if (!address || address === "0x0000000000000000000000000000000000000000") {
    return null;
  }
  return new ethers.Contract(address, abi, provider);
}

function getSxofContract() {
  return getContract(process.env.SXOF_TOKEN_ADDRESS, ERC20_ABI);
}
function getVaultContract() {
  return getContract(process.env.VAULT_ADDRESS, VAULT_ABI);
}
function getUsdcContract() {
  return getContract(process.env.USDC_ADDRESS, ERC20_ABI);
}
function getOracleContract() {
  return getContract(process.env.ORACLE_ADDRESS, ORACLE_ABI);
}

// Récupère le prix EUR/USD depuis l'oracle (ou mock)
async function getEurUsdPrice() {
  const oracle = getOracleContract();
  if (oracle) {
    try {
      const [, answer, , ,] = await oracle.latestRoundData();
      const decimals = await oracle.decimals();
      return Number(answer) / 10 ** Number(decimals);
    } catch (e) {
      console.warn("Oracle read failed, using fallback:", e.message);
    }
  }
  // Fallback : taux EUR/USD par défaut
  return 1.08;
}

// Calcule le prix de 1 sXOF en USD
function calcSxofPrice(eurUsd) {
  return eurUsd / XOF_EUR_RATE;
}

// ============================================================
// ROUTES
// ============================================================

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    network: "sepolia",
    rpc: RPC,
    contracts: {
      sxof: process.env.SXOF_TOKEN_ADDRESS || "not set",
      vault: process.env.VAULT_ADDRESS || "not set",
      usdc: process.env.USDC_ADDRESS || "not set",
      oracle: process.env.ORACLE_ADDRESS || "not set",
    },
  });
});

// GET /api/price — Prix sXOF courant
app.get("/api/price", async (req, res) => {
  try {
    const eurUsd = await getEurUsdPrice();
    const sxofUsd = calcSxofPrice(eurUsd);
    const usdToSxof = 1 / sxofUsd;

    res.json({
      eurUsd: eurUsd,
      xofEurRate: XOF_EUR_RATE,
      sxofUsd: sxofUsd,
      usdToSxof: usdToSxof,
      sxofEur: 1 / XOF_EUR_RATE,
      timestamp: Date.now(),
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/vault-info — Infos du vault
app.get("/api/vault-info", async (req, res) => {
  try {
    const sxof = getSxofContract();
    const vault = getVaultContract();
    const usdc = getUsdcContract();

    let totalSupply = "0";
    let totalCollateral = "0";
    let vaultUsdcBalance = "0";

    if (sxof) {
      try {
        const supply = await sxof.totalSupply();
        totalSupply = ethers.formatEther(supply);
      } catch (e) {}
    }

    if (vault) {
      try {
        const col = await vault.totalCollateral();
        totalCollateral = ethers.formatUnits(col, 6); // USDC = 6 decimals
      } catch (e) {}
    }

    if (usdc && process.env.VAULT_ADDRESS) {
      try {
        const bal = await usdc.balanceOf(process.env.VAULT_ADDRESS);
        vaultUsdcBalance = ethers.formatUnits(bal, 6);
      } catch (e) {}
    }

    const eurUsd = await getEurUsdPrice();
    const sxofUsd = calcSxofPrice(eurUsd);

    res.json({
      totalSupply,
      totalCollateral,
      vaultUsdcBalance,
      sxofPriceUsd: sxofUsd,
      collateralRatio:
        parseFloat(totalSupply) > 0
          ? (
              (parseFloat(totalCollateral) /
                (parseFloat(totalSupply) * sxofUsd)) *
              100
            ).toFixed(2) + "%"
          : "N/A",
      timestamp: Date.now(),
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/estimate-mint — Estimation : combien de sXOF pour X USDC
app.post("/api/estimate-mint", async (req, res) => {
  try {
    const { usdcAmount } = req.body;
    if (!usdcAmount || usdcAmount <= 0) {
      return res.status(400).json({ error: "usdcAmount requis et > 0" });
    }

    const eurUsd = await getEurUsdPrice();
    const sxofUsd = calcSxofPrice(eurUsd);
    const sxofAmount = usdcAmount / sxofUsd;

    res.json({
      usdcAmount: parseFloat(usdcAmount),
      sxofAmount: sxofAmount,
      rate: sxofUsd,
      eurUsd: eurUsd,
      xofEurRate: XOF_EUR_RATE,
      timestamp: Date.now(),
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/balance/:address — Balances d'une adresse
app.get("/api/balance/:address", async (req, res) => {
  try {
    const { address } = req.params;
    if (!ethers.isAddress(address)) {
      return res.status(400).json({ error: "Adresse invalide" });
    }

    let ethBalance = "0";
    let sxofBalance = "0";
    let usdcBalance = "0";

    try {
      const bal = await provider.getBalance(address);
      ethBalance = ethers.formatEther(bal);
    } catch (e) {}

    const sxof = getSxofContract();
    if (sxof) {
      try {
        const bal = await sxof.balanceOf(address);
        sxofBalance = ethers.formatEther(bal);
      } catch (e) {}
    }

    const usdc = getUsdcContract();
    if (usdc) {
      try {
        const bal = await usdc.balanceOf(address);
        usdcBalance = ethers.formatUnits(bal, 6);
      } catch (e) {}
    }

    res.json({
      address,
      ethBalance,
      sxofBalance,
      usdcBalance,
      timestamp: Date.now(),
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ============================================================
// START
// ============================================================
app.listen(PORT, () => {
  console.log(`
  ╔══════════════════════════════════════════╗
  ║     s₣  sXOF Backend — Sepolia          ║
  ║     http://localhost:${PORT}               ║
  ╚══════════════════════════════════════════╝

  Endpoints:
    GET  /api/health          — Status
    GET  /api/price           — Prix sXOF courant
    GET  /api/vault-info      — Infos vault
    POST /api/estimate-mint   — Estimation mint
    GET  /api/balance/:addr   — Balances

  RPC: ${RPC}
  Taux XOF/EUR: ${XOF_EUR_RATE}
  `);
});
