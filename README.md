<div align="center">

# s₣ sXOF Protocol

**An ERC-20 stablecoin pegged to the West African CFA franc — simple, secure, on-chain.**

![sXOF](https://img.shields.io/badge/sXOF-CFA%20Stablecoin-00c882?style=for-the-badge)
![Solidity](https://img.shields.io/badge/Solidity-^0.8.3-363636?style=for-the-badge)
![Sepolia](https://img.shields.io/badge/Testnet-Sepolia-blue?style=for-the-badge)
![ERC-20](https://img.shields.io/badge/Standard-ERC--20-blueviolet?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

</div>

---

## 🧠 Concept

sXOF brings the CFA franc on-chain by leveraging the **official fixed parity** between the euro and the CFA:

```
sXOF_price = ETH_EUR_price × 655.957
```

Chainlink ETH/EUR oracle · Hardcoded XOF/EUR fixed rate · Solady ERC-20 · No backend, 100% on-chain.

---

## 📜 Deployed Contracts — Sepolia

| Contract | Address |
|----------|---------|
| **XOF Token** | [`0x0fF40E4E9BF9E4C39Da4445352C569Bf24D3F0C9`](https://sepolia.etherscan.io/address/0x0fF40E4E9BF9E4C39Da4445352C569Bf24D3F0C9) |
| **Oracle** | [`0xC326014DaB5BAD937F4B2Ed60B37c3919dD306f9`](https://sepolia.etherscan.io/address/0xC326014DaB5BAD937F4B2Ed60B37c3919dD306f9) |

---

## 👥 Team

### [@Keuchnotkush](https://github.com/Keuchnotkush) — Smart Contract Dev
Smart contract development in Solidity — XOF Token (Solady ERC-20) and Oracle (Chainlink integration). On-chain architecture, mint/burn logic, price computation via oracle normalized to 18 decimals.

### [@Priscilla-shmg](https://github.com/Priscilla-shmg) — Smart Contract Dev
Smart contract development and testing. Solidity implementation, Foundry test suite, contract optimization and deployment support.

### [@0x11semprez](https://github.com/0x11semprez) — Smart Contract Security · DevOps · Head of Security
Contract security audit, attack vector review (reentrancy, oracle manipulation, overflow). CI/CD pipeline, Docker, Sepolia deployment, frontend infrastructure and MetaMask integration.

---

## 🔧 Tech Stack

<div align="center">

### Smart Contracts
![Solidity](https://img.shields.io/badge/Solidity-363636?style=for-the-badge&logo=solidity&logoColor=white)
![OpenZeppelin](https://img.shields.io/badge/OpenZeppelin-4E5EE4?style=for-the-badge&logo=openzeppelin&logoColor=white)
![Chainlink](https://img.shields.io/badge/Chainlink-375BD2?style=for-the-badge&logo=chainlink&logoColor=white)
![Foundry](https://img.shields.io/badge/Foundry-1C1C1C?style=for-the-badge&logo=ethereum&logoColor=white)

### Frontend
![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Ethers.js](https://img.shields.io/badge/Ethers.js_v6-2535A0?style=for-the-badge&logo=ethereum&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)

### Infrastructure
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js_19-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Ethereum](https://img.shields.io/badge/Ethereum-3C3C3D?style=for-the-badge&logo=ethereum&logoColor=white)

### Tools
![MetaMask](https://img.shields.io/badge/MetaMask-E2761B?style=for-the-badge&logo=metamask&logoColor=white)
![Git](https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white)
![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)

</div>

| Layer | Detail |
|-------|--------|
| **Smart Contracts** | Solidity ^0.8.3 · Solady (gas-optimized ERC-20) · OpenZeppelin (ReentrancyGuard, Ownable) |
| **Oracle** | Chainlink AggregatorV3Interface ETH/EUR · Staleness check · 18-decimal normalization |
| **Frontend** | React 18 · Vite · ethers.js v6 · Canvas live charts · Custom MetaMask hook |
| **Infra** | Docker · docker-compose · Node 19 Alpine · Sepolia Testnet |

---

## 🏗️ Architecture

```
User → MetaMask → XOF.sol → Oracle.sol → Chainlink ETH/EUR
                                ↓
                        × 655.957 (fixed rate)
                                ↓
                        Normalize to 18 dec
                                ↓
                        Mint sXOF to wallet
```

**How it works:**

1. **Connect MetaMask** — Frontend detects the wallet and checks Sepolia network
2. **Call `mint(to, amount)`** — Public function, user picks an amount
3. **Oracle computes price** — `getAssetPriceInXofNormalized()`: ETH/EUR × 655.957, normalized 18 dec
4. **sXOF minted** — `xofAmount = oraclePrice × amount ÷ 1e18`, tokens sent to user's wallet

---

## 🚀 Getting Started

### Option A — Docker (recommended)

```bash
git clone https://github.com/PoC-Community/rush-p2p-pool2026-xof.git
cd rush-p2p-pool2026-xof
docker compose up --build
```
→ `http://localhost:5173`

### Option B — Manual

```bash
git clone https://github.com/PoC-Community/rush-p2p-pool2026-xof.git
cd rush-p2p-pool2026-xof/frontend
npm install
npm run dev
```
→ `http://localhost:5173`

### Using the dApp

1. Install [MetaMask](https://metamask.io)
2. Switch to **Sepolia** network
3. Get test ETH → [Alchemy Faucet](https://www.alchemy.com/faucets/ethereum-sepolia)
4. Go to `/app` and connect your wallet
5. Pick an amount and click **Mint sXOF**
6. Confirm in MetaMask ✓

---

## 🛡️ Security

| Protection | Detail |
|-----------|--------|
| ReentrancyGuard | Recursive call protection (OpenZeppelin) |
| Staleness Check | Oracle price rejected if > 86400s without update |
| Solady ERC-20 | Optimized assembly, audited, minimal gas |
| Chainlink Oracle | Decentralized, battle-tested, no single point of failure |
| Hardcoded fixed rate | 655.957 — immutable, cannot be manipulated |
| Checks-Effects-Interactions | CEI pattern enforced across all flows |

---

## 📁 Project Structure

```
rush-p2p-pool2026-xof/
├── contracts/
│   ├── Oracle.sol              # Chainlink + fixed XOF/EUR rate
│   └── XOF.sol                 # Solady ERC-20, public mint/burn
├── frontend/
│   ├── src/
│   │   ├── pages/Landing.jsx   # Animated landing page
│   │   ├── components/
│   │   │   ├── Dashboard.jsx   # 2 live charts (price + supply)
│   │   │   ├── MintBurn.jsx    # Mint interface
│   │   │   ├── LiveChart.jsx   # Interactive canvas chart
│   │   │   └── Navbar.jsx      # Nav + MetaMask connect
│   │   ├── hooks/useWallet.js  # Full MetaMask hook
│   │   └── utils/
│   │       ├── contracts.js    # ABI + Sepolia addresses
│   │       └── constants.js    # Network config + rates
│   └── Dockerfile
├── docs/
│   ├── sXOF_Whitepaper.pdf
│   └── sxof-logo.png
├── docker-compose.yml
└── README.md
```

---

<div align="center">

**s₣ The CFA franc deserves its place on-chain.**

Pegged stablecoin · 100% transparent · Zero fragile mechanism

*Built by [@Keuchnotkush](https://github.com/Keuchnotkush) · [@Priscilla-shmg](https://github.com/Priscilla-shmg) · [@0x11semprez](https://github.com/0x11semprez) — © 2025 MIT License*

</div>
