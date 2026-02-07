import React, { useState, useEffect } from "react";
import Landing from "./pages/Landing.jsx";
import { useWallet } from "./hooks/useWallet.js";
import Navbar from "./components/Navbar.jsx";
import PriceOracle from "./components/PriceOracle.jsx";
import Dashboard from "./components/Dashboard.jsx";
import MintBurn from "./components/MintBurn.jsx";

/* ─── Simple hash router (no react-router dependency) ─── */
function useRoute() {
  const [route, setRoute] = useState(window.location.pathname);

  useEffect(() => {
    const handleNav = () => setRoute(window.location.pathname);
    window.addEventListener("popstate", handleNav);
    return () => window.removeEventListener("popstate", handleNav);
  }, []);

  const navigate = (path) => {
    window.history.pushState({}, "", path);
    setRoute(path);
    window.scrollTo(0, 0);
  };

  return { route, navigate };
}

/* ─── dApp page (MetaMask connected) ─── */
function DApp() {
  const wallet = useWallet();

  return (
    <div className="app">
      <Navbar wallet={wallet} />

      <main className="main-content">
        {wallet.error && (
          <div className="tx-log error animate-in" style={{ marginBottom: "1.5rem" }}>
            ⚠ {wallet.error}
          </div>
        )}

        {!wallet.isConnected ? (
          <div className="connect-prompt animate-in">
            <div className="logo">s₣</div>
            <h2>sXOF Protocol</h2>
            <p>
              Connectez votre wallet MetaMask pour interagir avec le protocole
              sXOF sur le testnet Sepolia.
            </p>
            <button
              className="btn btn-primary"
              onClick={wallet.connect}
              disabled={wallet.loading || !wallet.hasMetaMask}
              style={{ fontSize: "1rem", padding: "0.8rem 2rem" }}
            >
              {wallet.loading ? (
                <><span className="spinner" />Connexion...</>
              ) : !wallet.hasMetaMask ? (
                <>MetaMask requis — <a href="https://metamask.io" target="_blank" rel="noopener noreferrer" style={{ color: "inherit", textDecoration: "underline" }}>Installer</a></>
              ) : (
                "🦊 Connecter MetaMask"
              )}
            </button>

            <div style={{
              marginTop: "3rem", padding: "1.5rem", borderRadius: 12,
              background: "var(--bg-card)", border: "1px solid var(--border)",
              textAlign: "left", maxWidth: 500, marginLeft: "auto", marginRight: "auto",
            }}>
              <div style={{ fontFamily: "var(--mono)", fontSize: "0.7rem", color: "var(--green)", marginBottom: "0.75rem", textTransform: "uppercase" }}>Quick Start</div>
              <ol style={{ fontSize: "0.85rem", color: "var(--text-dim)", lineHeight: 2, paddingLeft: "1.2rem" }}>
                <li>Installez MetaMask et créez un wallet</li>
                <li>Passez sur le réseau Sepolia</li>
                <li>Obtenez du Sepolia ETH <a href="https://www.alchemy.com/faucets/ethereum-sepolia" target="_blank" rel="noopener noreferrer" style={{ color: "var(--green)" }}>(faucet)</a></li>
                <li>Connectez-vous et utilisez le faucet USDC de test</li>
                <li>Mintez vos premiers sXOF !</li>
              </ol>
            </div>

            <div style={{ marginTop: "2rem" }}>
              <a href="/" onClick={(e) => { e.preventDefault(); window.history.pushState({}, "", "/"); window.dispatchEvent(new PopStateEvent("popstate")); }}
                style={{ color: "var(--green)", fontSize: "0.85rem" }}>
                ← Retour à l'accueil
              </a>
            </div>
          </div>
        ) : (
          <>
            <div className="animate-in">
              <h1 className="page-title">Dashboard</h1>
              <p className="page-subtitle">Protocole sXOF — Testnet Sepolia</p>
            </div>
            <PriceOracle />
            <Dashboard wallet={wallet} />
            <MintBurn wallet={wallet} />
          </>
        )}
      </main>

      <footer className="footer">
        s₣ sXOF Protocol — Le franc CFA on-chain — Testnet Sepolia
        <br />
        <a href="/" onClick={(e) => { e.preventDefault(); window.history.pushState({}, "", "/"); window.dispatchEvent(new PopStateEvent("popstate")); }}
          style={{ color: "var(--green)", textDecoration: "none", fontSize: "0.75rem" }}>
          ← Retour au site
        </a>
      </footer>
    </div>
  );
}

/* ─── Router ─── */
export default function App() {
  const { route } = useRoute();

  if (route === "/app") {
    return <DApp />;
  }

  return <Landing />;
}
