import React from "react";
import { SEPOLIA_CHAIN_ID_DEC } from "../utils/constants.js";

export default function Navbar({ wallet }) {
  const {
    account,
    isConnected,
    isCorrectNetwork,
    loading,
    connect,
    disconnect,
    switchToSepolia,
    hasMetaMask,
    balances,
  } = wallet;

  const shortAddr = account
    ? `${account.slice(0, 6)}...${account.slice(-4)}`
    : "";

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span>s₣</span>
        <span>sXOF</span>
      </div>

      <div className="navbar-right">
        {isConnected && (
          <span
            className={`network-badge ${isCorrectNetwork ? "" : "wrong"}`}
            onClick={!isCorrectNetwork ? switchToSepolia : undefined}
            style={{ cursor: !isCorrectNetwork ? "pointer" : "default" }}
          >
            {isCorrectNetwork ? "⬤ Sepolia" : "⚠ Mauvais réseau — cliquer"}
          </span>
        )}

        {isConnected && (
          <span
            style={{
              fontFamily: "var(--mono)",
              fontSize: "0.75rem",
              color: "var(--text-dim)",
            }}
          >
            {balances.eth} ETH
          </span>
        )}

        {!isConnected ? (
          <button
            className="btn btn-primary"
            onClick={connect}
            disabled={loading || !hasMetaMask}
          >
            {loading ? (
              <>
                <span className="spinner" />
                Connexion...
              </>
            ) : !hasMetaMask ? (
              "Installer MetaMask"
            ) : (
              "🦊 Connecter"
            )}
          </button>
        ) : (
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span
              style={{
                fontFamily: "var(--mono)",
                fontSize: "0.8rem",
                padding: "0.4rem 0.8rem",
                borderRadius: "8px",
                background: "var(--bg-card)",
                border: "1px solid var(--border)",
              }}
            >
              {shortAddr}
            </span>
            <button className="btn btn-danger" onClick={disconnect}>
              ✕
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
