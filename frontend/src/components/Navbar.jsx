import React from "react";

export default function Navbar({ wallet }) {
  const { account, isConnected, isCorrectNetwork, loading, connect, disconnect, switchToSepolia, hasMetaMask, balances } = wallet;
  const short = account ? `${account.slice(0, 6)}…${account.slice(-4)}` : "";

  return (
    <nav className="navbar">
      <a href="/" onClick={e => { e.preventDefault(); window.history.pushState({}, "", "/"); window.dispatchEvent(new PopStateEvent("popstate")); }} className="navbar-brand" style={{ textDecoration: "none", color: "inherit" }}>
        <span>s₣</span><span>sXOF</span>
      </a>
      <div className="navbar-right">
        {isConnected && (
          <span className={`net-badge ${isCorrectNetwork ? "" : "wrong"}`}
            onClick={!isCorrectNetwork ? switchToSepolia : undefined}>
            {isCorrectNetwork ? "● Sepolia" : "⚠ Mauvais réseau"}
          </span>
        )}
        {isConnected && <span className="eth-bal">{balances.eth} ETH</span>}
        {!isConnected ? (
          <button className="btn btn-primary" onClick={connect} disabled={loading || !hasMetaMask}>
            {loading ? <><span className="spinner" /> Connexion</> : !hasMetaMask ? "Installer MetaMask" : "🦊 Connecter"}
          </button>
        ) : (
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span className="addr-chip">{short}</span>
            <button className="btn-danger btn" onClick={disconnect}>✕</button>
          </div>
        )}
      </div>
    </nav>
  );
}
