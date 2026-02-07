import React, { useState, useEffect, useCallback } from "react";
import { ethers } from "ethers";
import { getUsdc, getVault, getSxof, ADDRESSES } from "../utils/contracts.js";
import { XOF_EUR_RATE, EUR_USD_FALLBACK, txUrl, API_URL } from "../utils/constants.js";

export default function MintBurn({ wallet }) {
  const { signer, account, isConnected, isCorrectNetwork, refreshBalances } = wallet;

  const [tab, setTab] = useState("mint"); // "mint" | "burn"
  const [amount, setAmount] = useState("");
  const [estimate, setEstimate] = useState(null);
  const [txState, setTxState] = useState(null); // { status, msg, hash }
  const [eurUsd, setEurUsd] = useState(EUR_USD_FALLBACK);

  // Fetch current EUR/USD rate
  useEffect(() => {
    async function fetchRate() {
      try {
        const res = await fetch(`${API_URL}/price`);
        if (res.ok) {
          const data = await res.json();
          setEurUsd(data.eurUsd);
        }
      } catch (e) {}
    }
    fetchRate();
  }, []);

  // Calculate estimate when amount changes
  useEffect(() => {
    const val = parseFloat(amount);
    if (!val || val <= 0) {
      setEstimate(null);
      return;
    }
    const sxofPrice = eurUsd / XOF_EUR_RATE;
    if (tab === "mint") {
      // USDC → sXOF
      setEstimate({
        from: `${val.toFixed(2)} USDC`,
        to: `${(val / sxofPrice).toFixed(0)} sXOF`,
        rate: `1 USDC = ${(1 / sxofPrice).toFixed(0)} sXOF`,
      });
    } else {
      // sXOF → USDC
      setEstimate({
        from: `${val.toFixed(0)} sXOF`,
        to: `${(val * sxofPrice).toFixed(4)} USDC`,
        rate: `1 sXOF = ${sxofPrice.toFixed(6)} USDC`,
      });
    }
  }, [amount, tab, eurUsd]);

  // ===== MINT: Deposit USDC → Get sXOF =====
  const handleMint = useCallback(async () => {
    if (!signer || !amount) return;
    const val = parseFloat(amount);
    if (val <= 0) return;

    setTxState({ status: "pending", msg: "Préparation..." });

    try {
      const usdc = getUsdc(signer);
      const vault = getVault(signer);

      if (!usdc || !vault) {
        setTxState({
          status: "error",
          msg: "Contrats non configurés. Mettez à jour les adresses dans utils/contracts.js",
        });
        return;
      }

      const usdcAmount = ethers.parseUnits(val.toString(), 6); // USDC = 6 decimals

      // Step 1: Approve USDC spending
      setTxState({ status: "pending", msg: "Étape 1/2 — Approve USDC..." });
      const approveTx = await usdc.approve(ADDRESSES.vault, usdcAmount);
      await approveTx.wait();

      // Step 2: Deposit into Vault
      setTxState({ status: "pending", msg: "Étape 2/2 — Dépôt dans le Vault..." });
      const depositTx = await vault.deposit(usdcAmount);
      const receipt = await depositTx.wait();

      setTxState({
        status: "success",
        msg: "Mint réussi !",
        hash: receipt.hash,
      });

      setAmount("");
      refreshBalances();
    } catch (e) {
      let msg = e.reason || e.message || "Transaction échouée";
      if (e.code === "ACTION_REJECTED" || e.code === 4001) {
        msg = "Transaction annulée par l'utilisateur";
      }
      setTxState({ status: "error", msg });
    }
  }, [signer, amount, refreshBalances]);

  // ===== BURN: Return sXOF → Get USDC back =====
  const handleBurn = useCallback(async () => {
    if (!signer || !amount) return;
    const val = parseFloat(amount);
    if (val <= 0) return;

    setTxState({ status: "pending", msg: "Préparation du burn..." });

    try {
      const sxof = getSxof(signer);
      const vault = getVault(signer);

      if (!sxof || !vault) {
        setTxState({
          status: "error",
          msg: "Contrats non configurés. Mettez à jour les adresses dans utils/contracts.js",
        });
        return;
      }

      const sxofAmount = ethers.parseEther(val.toString()); // sXOF = 18 decimals

      // Step 1: Approve sXOF spending by vault
      setTxState({ status: "pending", msg: "Étape 1/2 — Approve sXOF..." });
      const approveTx = await sxof.approve(ADDRESSES.vault, sxofAmount);
      await approveTx.wait();

      // Step 2: Withdraw from Vault
      setTxState({ status: "pending", msg: "Étape 2/2 — Retrait du Vault..." });
      const withdrawTx = await vault.withdraw(sxofAmount);
      const receipt = await withdrawTx.wait();

      setTxState({
        status: "success",
        msg: "Burn réussi ! USDC retourné.",
        hash: receipt.hash,
      });

      setAmount("");
      refreshBalances();
    } catch (e) {
      let msg = e.reason || e.message || "Transaction échouée";
      if (e.code === "ACTION_REJECTED" || e.code === 4001) {
        msg = "Transaction annulée par l'utilisateur";
      }
      setTxState({ status: "error", msg });
    }
  }, [signer, amount, refreshBalances]);

  // ===== FAUCET: Get free mock USDC =====
  const handleFaucet = useCallback(async () => {
    if (!signer || !account) return;

    setTxState({ status: "pending", msg: "Faucet — Mint 1000 USDC de test..." });

    try {
      const usdc = getUsdc(signer);
      if (!usdc) {
        setTxState({
          status: "error",
          msg: "MockUSDC non configuré",
        });
        return;
      }

      const faucetAmount = ethers.parseUnits("1000", 6);
      const tx = await usdc.mint(account, faucetAmount);
      const receipt = await tx.wait();

      setTxState({
        status: "success",
        msg: "1000 USDC de test reçus !",
        hash: receipt.hash,
      });

      refreshBalances();
    } catch (e) {
      let msg = e.reason || e.message || "Faucet échoué";
      setTxState({ status: "error", msg });
    }
  }, [signer, account, refreshBalances]);

  if (!isConnected) return null;

  const canSubmit =
    isCorrectNetwork &&
    amount &&
    parseFloat(amount) > 0 &&
    txState?.status !== "pending";

  return (
    <div className="animate-in">
      <div className="mint-burn-container">
        {/* MAIN PANEL */}
        <div className="card">
          <div className="card-title">
            {tab === "mint" ? "Mint sXOF" : "Burn sXOF"}
          </div>

          <div className="tab-group">
            <button
              className={`tab ${tab === "mint" ? "active" : ""}`}
              onClick={() => {
                setTab("mint");
                setAmount("");
                setTxState(null);
              }}
            >
              Mint
            </button>
            <button
              className={`tab ${tab === "burn" ? "active" : ""}`}
              onClick={() => {
                setTab("burn");
                setAmount("");
                setTxState(null);
              }}
            >
              Burn
            </button>
          </div>

          <div className="input-group">
            <label>
              {tab === "mint" ? "Montant USDC à déposer" : "Montant sXOF à burn"}
            </label>
            <input
              type="number"
              placeholder={tab === "mint" ? "100" : "60000"}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min="0"
              step={tab === "mint" ? "0.01" : "1"}
            />
          </div>

          {estimate && (
            <div className="estimate">
              {estimate.from} → <strong>{estimate.to}</strong>
              <br />
              <span style={{ fontSize: "0.75rem", opacity: 0.7 }}>
                {estimate.rate}
              </span>
            </div>
          )}

          <button
            className="btn btn-primary"
            style={{ width: "100%" }}
            disabled={!canSubmit}
            onClick={tab === "mint" ? handleMint : handleBurn}
          >
            {txState?.status === "pending" ? (
              <>
                <span className="spinner" />
                {txState.msg}
              </>
            ) : tab === "mint" ? (
              "Déposer USDC → Mint sXOF"
            ) : (
              "Burn sXOF → Récupérer USDC"
            )}
          </button>

          {!isCorrectNetwork && (
            <div className="tx-log error" style={{ marginTop: "0.75rem" }}>
              ⚠ Changez de réseau vers Sepolia pour interagir
            </div>
          )}

          {txState && txState.status !== "pending" && (
            <div className={`tx-log ${txState.status}`}>
              {txState.status === "success" ? "✓" : "✕"} {txState.msg}
              {txState.hash && (
                <>
                  <br />
                  <a
                    href={txUrl(txState.hash)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Voir sur Etherscan →
                  </a>
                </>
              )}
            </div>
          )}
        </div>

        {/* SIDE PANEL */}
        <div className="card">
          <div className="card-title">Outils Testnet</div>

          <div style={{ marginBottom: "1.25rem" }}>
            <p
              style={{
                fontSize: "0.85rem",
                color: "var(--text-dim)",
                marginBottom: "1rem",
                lineHeight: 1.6,
              }}
            >
              Sur le testnet Sepolia, utilisez le faucet pour obtenir des USDC
              de test gratuitement.
            </p>

            <button
              className="btn btn-secondary"
              style={{ width: "100%" }}
              onClick={handleFaucet}
              disabled={txState?.status === "pending" || !isCorrectNetwork}
            >
              🚰 Faucet — 1000 USDC test
            </button>
          </div>

          <div
            style={{
              padding: "1rem",
              borderRadius: "10px",
              background: "rgba(0,200,130,0.05)",
              border: "1px solid rgba(0,200,130,0.1)",
            }}
          >
            <div
              style={{
                fontFamily: "var(--mono)",
                fontSize: "0.7rem",
                color: "var(--green)",
                marginBottom: "0.75rem",
                textTransform: "uppercase",
              }}
            >
              Comment ça marche
            </div>
            <div style={{ fontSize: "0.8rem", color: "var(--text-dim)", lineHeight: 1.7 }}>
              <strong style={{ color: "var(--text)" }}>Mint :</strong> Déposez
              du USDC → le Vault mint des sXOF au taux oracle courant.
              <br />
              <br />
              <strong style={{ color: "var(--text)" }}>Burn :</strong> Envoyez
              vos sXOF → le Vault les burn et vous retourne l'USDC.
              <br />
              <br />
              <strong style={{ color: "var(--text)" }}>Prix :</strong> EUR/USD
              (Chainlink) ÷ 655.957 = prix 1 sXOF
            </div>
          </div>

          <div style={{ marginTop: "1rem" }}>
            <a
              href="https://www.alchemy.com/faucets/ethereum-sepolia"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
              style={{
                width: "100%",
                display: "block",
                textAlign: "center",
                textDecoration: "none",
              }}
            >
              ⛽ Faucet Sepolia ETH (gas)
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
