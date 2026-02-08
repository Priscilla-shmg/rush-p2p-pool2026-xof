import React, { useState, useEffect } from "react";
import Landing from "./pages/Landing.jsx";
import { useWallet } from "./hooks/useWallet.js";
import Navbar from "./components/Navbar.jsx";
import Dashboard from "./components/Dashboard.jsx";
import MintBurn from "./components/MintBurn.jsx";

function useRoute() {
  const [r, setR] = useState(window.location.pathname);
  useEffect(() => {
    const h = () => setR(window.location.pathname);
    window.addEventListener("popstate", h);
    return () => window.removeEventListener("popstate", h);
  }, []);
  return r;
}

function DApp() {
  const w = useWallet();
  return (
    <div className="app">
      <Navbar wallet={w} />
      <main className="main-content">
        {w.error && <div className="txlog err anim" style={{ marginBottom: "1.5rem" }}>⚠ {w.error}</div>}
        {!w.isConnected ? (
          <div className="connect-prompt anim">
            <div className="logo">s₣</div>
            <h2>sXOF Protocol</h2>
            <p>Connect MetaMask to interact with the sXOF protocol on Sepolia.</p>
            <button className="btn btn-primary" onClick={w.connect} disabled={w.loading || !w.hasMetaMask}
              style={{ fontSize: "1rem", padding: ".85rem 2.5rem" }}>
              {w.loading ? <><span className="spinner" /> Connecting...</> : !w.hasMetaMask ? "Install MetaMask" : "🦊 Connect MetaMask"}
            </button>
            <div style={{ marginTop: "3rem", padding: "1.5rem", borderRadius: 16, background: "var(--bg-card)", border: "1px solid var(--border)", textAlign: "left", maxWidth: 480, margin: "3rem auto 0" }}>
              <div className="card-title"><span className="dot" /> Quick Start</div>
              <ol style={{ fontSize: ".82rem", color: "var(--text-dim)", lineHeight: 2.2, paddingLeft: "1.2rem" }}>
                <li>Install <a href="https://metamask.io" target="_blank" rel="noopener noreferrer">MetaMask</a></li>
                <li>Switch to the <strong>Sepolia</strong> network</li>
                <li>Get test ETH → <a href="https://www.alchemy.com/faucets/ethereum-sepolia" target="_blank" rel="noopener noreferrer">Alchemy Faucet</a></li>
                <li>Connect and <strong>mint</strong> sXOF</li>
              </ol>
            </div>
            <div style={{ marginTop: "2rem" }}>
              <a href="/" onClick={e => { e.preventDefault(); window.history.pushState({}, "", "/"); window.dispatchEvent(new PopStateEvent("popstate")); }}
                style={{ fontSize: ".82rem" }}>← Back to home</a>
            </div>
          </div>
        ) : (
          <>
            <div className="page-hdr anim">
              <h1>Dashboard</h1>
              <p>sXOF Protocol — Sepolia Testnet — Chainlink Oracle live</p>
            </div>
            <Dashboard wallet={w} />
            <MintBurn wallet={w} />
          </>
        )}
      </main>
      <footer className="footer">
        s₣ sXOF Protocol — The CFA franc on-chain
        &nbsp;·&nbsp;
        <a href="/" onClick={e => { e.preventDefault(); window.history.pushState({}, "", "/"); window.dispatchEvent(new PopStateEvent("popstate")); }}>Home</a>
        &nbsp;·&nbsp;
        <a href="https://github.com/PoC-Community/rush-p2p-pool2026-xof" target="_blank" rel="noopener noreferrer">GitHub</a>
      </footer>
    </div>
  );
}

export default function App() {
  return useRoute() === "/app" ? <DApp /> : <Landing />;
}
