# Positive Security Report — sXOF Protocol

**Target:** `ERC20.sol` (XOF Token) + `Oracle.sol`
**Auditor:** @keuchnotkush
**Date:** 2026-02-08
**Scope:** Smart contracts in `contracts/src/`

---

## Summary

The sXOF protocol demonstrates solid foundational security practices across its oracle integration, library choices, and smart contract architecture. Below are the areas where the codebase gets it right.

---

## 1. Robust Oracle Validation

**File:** `Oracle.sol:23-31`

The `getRawPrice()` function implements **4 independent checks** on Chainlink data, which is more thorough than many production protocols:

| Check | What it prevents |
|-------|-----------------|
| `answer > 0` | Negative/zero prices from feed bugs |
| `updatedAt > 0` | Incomplete oracle rounds |
| `answeredInRound >= roundId` | Stale round answers |
| `block.timestamp - updatedAt <= MAX_STALENESS` | Outdated prices |

Many DeFi hacks (e.g. Mango Markets, Bonq DAO) stem from missing or incomplete oracle validation. sXOF covers all standard vectors.

---

## 2. Immutable Price Feed Address

**File:** `Oracle.sol:9`

The Chainlink `priceFeed` is declared `immutable`. Once set in the constructor, it cannot be changed — not even by the owner.
It Prevents a compromised owner key from swapping the oracle to a malicious feed. This is a common governance attack vector eliminated by design.

---

## 3. Zero Address Validation on Constructor

**File:** `Oracle.sol:18`

```
require(_priceFeed != address(0), "Invalid price feed address");
```

Prevents deploying with a null oracle, which would brick the contract permanently. Simple but frequently missed.

---

## 4. Hardcoded Fixed Parity (No Governance Risk)

**File:** `Oracle.sol:14-15`

The EUR/XOF rate (`655.957`) is a `constant`, not a state variable. It cannot be changed by anyone — owner, multisig, or attacker.

**Why it matters:** The CFA franc parity is set by international treaty and hasn't changed since 1999. Hardcoding it removes an entire class of governance manipulation attacks. No admin function can break the peg formula.

---

## 5. Battle-Tested Library Choices

| Library | Usage | Benefit |
|---------|-------|---------|
| **Solady ERC-20** | Token base | Gas-optimized assembly, formally audited, used by major protocols |
| **OpenZeppelin Ownable** | Oracle ownership | Industry standard access control |
| **OpenZeppelin ReentrancyGuard** | Oracle protection | Prevents re-entrancy on state-reading functions |
| **Chainlink AggregatorV3** | Price feed | Most battle-tested oracle infrastructure in DeFi |

No custom cryptography, no homegrown token logic. The codebase relies on audited, proven code for all critical components.

---

## 6. Clean Decimal Normalization

**File:** `Oracle.sol:55-71`

`getAssetPriceInXofNormalized()` handles all three decimal scenarios:
- `totalDecimals < 18` → scale up
- `totalDecimals > 18` → scale down
- `totalDecimals == 18` → pass through

This avoids truncation bugs and precision loss. The logic is straightforward and covers edge cases that many protocols miss when bridging between different decimal systems (Chainlink's 8 decimals + XOF's 3 decimals → normalized to 18).

---

## 7. Minimal Attack Surface

The contract set is intentionally small:
- **2 contracts** total (XOF + Oracle)
- **No proxy patterns** — no upgrade risk, no storage collision bugs
- **No admin mint/pause** — no centralization risk from privileged functions
- **No external calls in token logic** — mint/burn only interact with the oracle (view call) and internal ERC-20 state

Fewer lines = fewer bugs. The protocol avoids unnecessary complexity.

---

## 8. Correct Checks-Effects-Interactions Pattern

**File:** `ERC20.sol:28-32`

The `mint()` function follows CEI:
1. **Check:** Queries oracle price (external view call)
2. **Effect:** Computes amount
3. **Interaction:** Mints to recipient (internal state change)

No external calls after state changes. Combined with ReentrancyGuard on the Oracle, re-entrancy is not a viable vector.

---

## 9. Separation of Concerns

The architecture cleanly separates:
- **Oracle.sol** — price fetching, validation, conversion logic
- **ERC20.sol** — token state, minting/burning

The XOF contract doesn't know about Chainlink. The Oracle doesn't know about ERC-20. This makes each contract easier to audit, test, and reason about independently.

---

## 10. Testable Design

**File:** `test/ERC20.t.sol`

- Uses Foundry fork testing against live Sepolia state
- Tests verify exact expected balances (not just > 0)
- Uses `makeAddr()` for deterministic test addresses
- Uses `prank()` for caller simulation

The test infrastructure is set up correctly for expansion.

---

## Conclusion

The sXOF protocol shows strong security fundamentals: audited libraries, thorough oracle validation, immutable critical parameters, minimal complexity, and clean architecture. The identified vulnerabilities (see `SECURITY_REPORT.md`) are fixable without restructuring — the foundation is solid.
