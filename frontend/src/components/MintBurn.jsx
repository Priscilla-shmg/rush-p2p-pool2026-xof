import React, { useState, useEffect, useCallback } from "react";
import { ethers } from "ethers";
import { getXof, getOracle } from "../utils/contracts.js";
import { txUrl } from "../utils/constants.js";

export default function MintBurn({ wallet }) {
  const { signer, account, isConnected, isCorrectNetwork, refreshBalances, provider } = wallet;
  const [amount, setAmount] = useState("");
  const [estimate, setEstimate] = useState(null);
  const [tx, setTx] = useState(null);
  const [ethXof, setEthXof] = useState(0);

  useEffect(() => {
    if (!provider) return;
    const f = async () => {
      try {
        const o = getOracle(provider);
        const p = await o.getAssetPriceInXofNormalized();
        setEthXof(parseFloat(ethers.formatEther(p)));
      } catch (e) {}
    };
    f(); const i = setInterval(f, 15000); return () => clearInterval(i);
  }, [provider]);

  useEffect(() => {
    const v = parseFloat(amount);
    if (!v || v <= 0 || !ethXof) { setEstimate(null); return; }
    setEstimate({ out: (ethXof * v).toLocaleString("fr", { maximumFractionDigits: 0 }) });
  }, [amount, ethXof]);

  const doMint = useCallback(async () => {
    if (!signer || !amount) return;
    setTx({ s: "wait", m: "Envoi de la transaction..." });
    try {
      const xof = getXof(signer);
      const t = await xof.mint(account, ethers.parseEther(amount));
      setTx({ s: "wait", m: "Confirmation en cours..." });
      const r = await t.wait();
      setTx({ s: "ok", m: `Mint réussi ! +${estimate?.out} sXOF`, h: r.hash });
      setAmount(""); refreshBalances();
    } catch (e) {
      setTx({ s: "err", m: e.code === "ACTION_REJECTED" ? "Annulé par l'utilisateur" : (e.reason || e.message) });
    }
  }, [signer, amount, account, refreshBalances, estimate]);

  if (!isConnected) return null;
  const ok = isCorrectNetwork && amount && parseFloat(amount) > 0 && tx?.s !== "wait";

  return (
    <div className="mint-grid anim anim-4">
      <div className="card">
        <div className="card-title"><span className="dot" /> Mint sXOF</div>

        <div className="field">
          <label>Montant (unités)</label>
          <input type="number" placeholder="1" value={amount}
            onChange={e => setAmount(e.target.value)} min="0" step="0.1" />
        </div>

        <div className="quick-btns">
          {["0.01", "0.1", "0.5", "1", "5"].map(v => (
            <button key={v} onClick={() => setAmount(v)}>{v}</button>
          ))}
        </div>

        {estimate && (
          <div className="est">
            → <strong>{estimate.out}</strong> sXOF
            <div style={{ fontSize: ".7rem", opacity: .7, marginTop: 2 }}>1 unité ≈ {ethXof.toLocaleString("fr", { maximumFractionDigits: 0 })} sXOF</div>
          </div>
        )}

        <button className="btn btn-primary" style={{ width: "100%" }} disabled={!ok} onClick={doMint}>
          {tx?.s === "wait" ? <><span className="spinner" /> {tx.m}</> : "🪙 Mint sXOF"}
        </button>

        {!isCorrectNetwork && <div className="txlog err" style={{ marginTop: 8 }}>⚠ Passez sur Sepolia</div>}

        {tx && tx.s !== "wait" && (
          <div className={`txlog ${tx.s === "ok" ? "ok" : "err"}`}>
            {tx.s === "ok" ? "✓" : "✕"} {tx.m}
            {tx.h && <><br /><a href={txUrl(tx.h)} target="_blank" rel="noopener noreferrer">Etherscan →</a></>}
          </div>
        )}
      </div>

      <div className="card">
        <div className="card-title">Infos</div>
        <div style={{ padding: "1rem", borderRadius: 10, background: "rgba(0,200,130,0.04)", border: "1px solid rgba(0,200,130,0.08)", marginBottom: "1rem" }}>
          <div style={{ fontSize: ".78rem", color: "var(--text-dim)", lineHeight: 1.8 }}>
            <strong style={{ color: "#fff" }}>Comment marche le mint :</strong><br />
            La fonction <code>mint(to, amount)</code> est <strong style={{ color: "var(--green)" }}>publique</strong>.
            Le contrat lit le prix ETH/XOF depuis l'oracle Chainlink et mint le montant correspondant.
            <br /><br />
            <code style={{ fontSize: ".72rem" }}>xofAmount = oraclePrice × amount ÷ 1e18</code>
          </div>
        </div>

        <div style={{ padding: "1rem", borderRadius: 10, background: "var(--bg-card)", border: "1px solid var(--border)" }}>
          <div style={{ fontFamily: "var(--mono)", fontSize: ".6rem", color: "var(--green)", textTransform: "uppercase", letterSpacing: ".1em", marginBottom: 6 }}>Prix oracle live</div>
          <div style={{ fontFamily: "var(--mono)", fontSize: "1.8rem", fontWeight: 700, color: "#fff" }}>
            {ethXof ? ethXof.toLocaleString("fr", { maximumFractionDigits: 0 }) : <span className="loading-pulse">...</span>}
            <span style={{ fontSize: ".8rem", color: "var(--text-dim)", marginLeft: 6 }}>XOF/ETH</span>
          </div>
        </div>

        <a href="https://www.alchemy.com/faucets/ethereum-sepolia" target="_blank" rel="noopener noreferrer"
          className="btn btn-secondary" style={{ width: "100%", justifyContent: "center", marginTop: "1rem" }}>
          ⛽ Faucet Sepolia ETH
        </a>
      </div>
    </div>
  );
}
