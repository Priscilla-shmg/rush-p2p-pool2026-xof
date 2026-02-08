import React, { useState, useEffect, useCallback } from "react";
import { ethers } from "ethers";
import { getXof, getOracle, ADDRESSES } from "../utils/contracts.js";
import { addrUrl, XOF_EUR_RATE } from "../utils/constants.js";
import LiveChart from "./LiveChart.jsx";

export default function Dashboard({ wallet }) {
  const { account, balances, isConnected, provider } = wallet;

  const [ethEur, setEthEur] = useState(0);
  const [ethXof, setEthXof] = useState(0);
  const [priceHistory, setPriceHistory] = useState([]);
  const [totalSupply, setTotalSupply] = useState(0);
  const [supplyHistory, setSupplyHistory] = useState([]);
  const [feedDecimals, setFeedDecimals] = useState(8);
  const [lastUpdate, setLastUpdate] = useState(null);

  const fetchAll = useCallback(async () => {
    if (!provider) return;
    const now = Date.now();
    try {
      const oracle = getOracle(provider);
      const raw = await oracle.getRawPrice();
      const dec = 18;
      const xofNorm = await oracle.getAssetPriceInXofNormalized();
      const eur = Number(raw) / (10 ** Number(dec));
      const xof = parseFloat(ethers.formatEther(xofNorm));
      setEthEur(eur); setEthXof(xof); setFeedDecimals(Number(dec));
      setPriceHistory(prev => [...prev, { value: xof, time: now }].slice(-120));
    } catch (e) { console.warn("Oracle error:", e.message); }
    try {
      const xofContract = getXof(provider);
      const supply = await xofContract.totalSupply();
      const supplyNum = parseFloat(ethers.formatEther(supply));
      setTotalSupply(supplyNum);
      setSupplyHistory(prev => [...prev, { value: supplyNum, time: now }].slice(-120));
    } catch (e) { console.warn("Supply error:", e.message); }
    setLastUpdate(now);
  }, [provider]);

  useEffect(() => {
    fetchAll();
    const interval = setInterval(fetchAll, 12000);
    return () => clearInterval(interval);
  }, [fetchAll]);

  if (!isConnected) return null;

  const sxofPriceUsd = ethEur > 0 ? ethEur / XOF_EUR_RATE : 0;
  const myBalanceNum = parseFloat(balances.xof) || 0;
  const myBalanceUsd = myBalanceNum * sxofPriceUsd;

  const addToMetaMask = async () => {
    try {
      await window.ethereum.request({
        method: "wallet_watchAsset",
        params: {
          type: "ERC20",
          options: {
            address: ADDRESSES.xof,
            symbol: "sXOF",
            decimals: 18,
            image: "https://raw.githubusercontent.com/PoC-Community/rush-p2p-pool2026-xof/frontend/docs/sxof-logo.png",
          },
        },
      });
    } catch (e) { console.warn("MetaMask add token error:", e); }
  };

  return (
    <div>
      <div className="price-bar anim anim-1">
        <div className="pi">
          <span className="l">ETH / EUR</span>
          <span className="v">€{ethEur.toFixed(2)}</span>
        </div>
        <div className="pdiv" />
        <div className="pi">
          <span className="l">ETH / XOF</span>
          <span className="v">{ethXof.toLocaleString("fr", { maximumFractionDigits: 0 })} XOF</span>
        </div>
        <div className="pdiv" />
        <div className="pi">
          <span className="l">1 sXOF</span>
          <span className="v">${sxofPriceUsd.toFixed(6)}</span>
        </div>
        <div className="pdiv" />
        <div className="pi">
          <span className="l">Parité fixe</span>
          <span className="v">1 EUR = {XOF_EUR_RATE} XOF</span>
        </div>
        <div className="pdiv" />
        <div className="pi">
          <span className="l">Oracle</span>
          <span className="v" style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#00c882", animation: "blink 2s ease-in-out infinite" }} />
            Chainlink
          </span>
        </div>
      </div>

      <div className="dash-grid anim anim-2">
        <div className="dash-card">
          <div className="dash-label">
            <span>Prix ETH/XOF — Live</span>
            <span style={{ color: "var(--green)", fontSize: ".6rem" }}>● {priceHistory.length} pts</span>
          </div>
          <div className="dash-value">
            {ethXof.toLocaleString("fr", { maximumFractionDigits: 0 })}
            <span style={{ fontSize: ".9rem", color: "var(--text-dim)", marginLeft: 6 }}>XOF</span>
          </div>
          <div className="dash-sub">= 1 ETH via Chainlink EUR/USD × {XOF_EUR_RATE}</div>
          <div className="dash-chart">
            <LiveChart data={priceHistory} color="#00c882" unit="XOF" height={200} />
          </div>
        </div>

        <div className="dash-card">
          <div className="dash-label">
            <span>Total Supply sXOF — Live</span>
            <span style={{ color: "#a78bfa", fontSize: ".6rem" }}>● {supplyHistory.length} pts</span>
          </div>
          <div className="dash-value">
            {totalSupply.toLocaleString("fr", { maximumFractionDigits: 0 })}
            <span style={{ fontSize: ".9rem", color: "var(--text-dim)", marginLeft: 6 }}>sXOF</span>
          </div>
          <div className="dash-sub">Tokens en circulation sur Sepolia</div>
          <div className="dash-chart">
            <LiveChart data={supplyHistory} color="#a78bfa" unit="sXOF" height={200} />
          </div>
        </div>
      </div>

      <div className="stats-row anim anim-3">
        <div className="stat-card">
          <div className="stat-val">{myBalanceNum.toLocaleString("fr", { maximumFractionDigits: 0 })}</div>
          <div className="stat-lbl">Ma balance sXOF</div>
        </div>
        <div className="stat-card">
          <div className="stat-val">${myBalanceUsd.toFixed(2)}</div>
          <div className="stat-lbl">Valeur USD</div>
        </div>
        <div className="stat-card">
          <div className="stat-val">{balances.eth}</div>
          <div className="stat-lbl">ETH (gas)</div>
        </div>
        <div className="stat-card">
          <div className="stat-val">{feedDecimals}</div>
          <div className="stat-lbl">Feed decimals</div>
        </div>
        <div className="stat-card">
          <div className="stat-val" style={{ fontSize: "1rem" }}>
            {lastUpdate ? new Date(lastUpdate).toLocaleTimeString("fr") : "—"}
          </div>
          <div className="stat-lbl">Dernier refresh</div>
        </div>
      </div>

      <div className="anim anim-4" style={{ display: "flex", alignItems: "center", gap: "1rem", fontSize: ".7rem", fontFamily: "var(--mono)", marginBottom: "1.5rem", flexWrap: "wrap" }}>
        <a href={addrUrl(account)} target="_blank" rel="noopener noreferrer">Mon wallet ↗</a>
        <a href={addrUrl(ADDRESSES.xof)} target="_blank" rel="noopener noreferrer">Contrat sXOF ↗</a>
        <a href={addrUrl(ADDRESSES.oracle)} target="_blank" rel="noopener noreferrer">Oracle ↗</a>
        <button onClick={addToMetaMask} className="btn btn-secondary" style={{ fontSize: ".7rem", padding: ".3rem .7rem" }}>
          🦊 Ajouter sXOF à MetaMask
        </button>
      </div>
    </div>
  );
}
