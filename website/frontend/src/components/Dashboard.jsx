import React, { useState, useEffect } from "react";
import { API_URL } from "../utils/constants.js";
import { addrUrl } from "../utils/constants.js";

export default function Dashboard({ wallet }) {
  const { account, balances, isConnected } = wallet;
  const [vaultInfo, setVaultInfo] = useState(null);

  useEffect(() => {
    async function fetchVault() {
      try {
        const res = await fetch(`${API_URL}/vault-info`);
        if (res.ok) setVaultInfo(await res.json());
      } catch (e) {}
    }
    fetchVault();
    const interval = setInterval(fetchVault, 30000);
    return () => clearInterval(interval);
  }, []);

  if (!isConnected) return null;

  return (
    <div className="animate-in">
      <div className="stats-grid">
        <div className="card">
          <div className="card-title">Balance sXOF</div>
          <div className="stat-value">{balances.sxof}</div>
          <div className="stat-label">sXOF dans votre wallet</div>
        </div>

        <div className="card">
          <div className="card-title">Balance USDC</div>
          <div className="stat-value">{balances.usdc}</div>
          <div className="stat-label">USDC disponible</div>
        </div>

        <div className="card">
          <div className="card-title">Balance ETH</div>
          <div className="stat-value">{balances.eth}</div>
          <div className="stat-label">Pour les frais de gas</div>
        </div>

        {vaultInfo && (
          <>
            <div className="card">
              <div className="card-title">Supply totale sXOF</div>
              <div className="stat-value">
                {parseFloat(vaultInfo.totalSupply).toLocaleString("fr-FR", {
                  maximumFractionDigits: 0,
                })}
              </div>
              <div className="stat-label">sXOF en circulation</div>
            </div>

            <div className="card">
              <div className="card-title">Collatéral Vault</div>
              <div className="stat-value">
                ${parseFloat(vaultInfo.totalCollateral).toLocaleString("fr-FR", {
                  maximumFractionDigits: 2,
                })}
              </div>
              <div className="stat-label">USDC dans le vault</div>
            </div>

            <div className="card">
              <div className="card-title">Collatéralisation</div>
              <div className="stat-value">{vaultInfo.collateralRatio}</div>
              <div className="stat-label">Ratio de couverture</div>
            </div>
          </>
        )}
      </div>

      {account && (
        <div style={{ marginBottom: "1rem" }}>
          <a
            href={addrUrl(account)}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              fontFamily: "var(--mono)",
              fontSize: "0.7rem",
              color: "var(--text-dim)",
              textDecoration: "none",
            }}
          >
            Voir sur Etherscan →
          </a>
        </div>
      )}
    </div>
  );
}
