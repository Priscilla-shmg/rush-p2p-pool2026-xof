import React, { useState, useEffect } from "react";
import { XOF_EUR_RATE, API_URL, EUR_USD_FALLBACK } from "../utils/constants.js";

export default function PriceOracle() {
  const [price, setPrice] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPrice() {
      try {
        const res = await fetch(`${API_URL}/price`);
        if (res.ok) {
          const data = await res.json();
          setPrice(data);
        } else {
          throw new Error("Backend unreachable");
        }
      } catch (e) {
        // Fallback calculation
        const eurUsd = EUR_USD_FALLBACK;
        setPrice({
          eurUsd,
          xofEurRate: XOF_EUR_RATE,
          sxofUsd: eurUsd / XOF_EUR_RATE,
          usdToSxof: XOF_EUR_RATE / eurUsd,
          sxofEur: 1 / XOF_EUR_RATE,
          fallback: true,
        });
      } finally {
        setLoading(false);
      }
    }

    fetchPrice();
    const interval = setInterval(fetchPrice, 30000); // refresh every 30s
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="price-bar loading">
        Chargement du prix oracle...
      </div>
    );
  }

  return (
    <div className="price-bar">
      <div className="price-item">
        <span className="label">EUR/USD</span>
        <span className="value">{price.eurUsd?.toFixed(4)}</span>
      </div>
      <div className="price-divider" />
      <div className="price-item">
        <span className="label">Parité fixe</span>
        <span className="value">1 EUR = {XOF_EUR_RATE} XOF</span>
      </div>
      <div className="price-divider" />
      <div className="price-item">
        <span className="label">1 sXOF</span>
        <span className="value">${price.sxofUsd?.toFixed(6)}</span>
      </div>
      <div className="price-divider" />
      <div className="price-item">
        <span className="label">1 USD</span>
        <span className="value">{price.usdToSxof?.toFixed(0)} sXOF</span>
      </div>
      {price.fallback && (
        <>
          <div className="price-divider" />
          <div className="price-item">
            <span className="label" style={{ color: "var(--red)" }}>
              ⚠ Mode hors-ligne (estimation)
            </span>
          </div>
        </>
      )}
    </div>
  );
}
