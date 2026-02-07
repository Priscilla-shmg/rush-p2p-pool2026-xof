import { useState, useEffect, useCallback } from "react";
import { ethers } from "ethers";
import { SEPOLIA_CHAIN_ID, SEPOLIA_CHAIN_ID_DEC, SEPOLIA_NETWORK } from "../utils/constants.js";
import { getSxof, getUsdc } from "../utils/contracts.js";

export function useWallet() {
  const [account, setAccount] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [balances, setBalances] = useState({ eth: "0", sxof: "0", usdc: "0" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const isCorrectNetwork = chainId === SEPOLIA_CHAIN_ID_DEC;
  const isConnected = !!account;

  // Detect if MetaMask exists
  const hasMetaMask = typeof window !== "undefined" && !!window.ethereum;

  // Fetch balances
  const fetchBalances = useCallback(async (addr, prov) => {
    if (!addr || !prov) return;
    try {
      const ethBal = await prov.getBalance(addr);
      let sxofBal = "0";
      let usdcBal = "0";

      const sxof = getSxof(prov);
      if (sxof) {
        try {
          const bal = await sxof.balanceOf(addr);
          sxofBal = ethers.formatEther(bal);
        } catch (e) {}
      }

      const usdc = getUsdc(prov);
      if (usdc) {
        try {
          const bal = await usdc.balanceOf(addr);
          usdcBal = ethers.formatUnits(bal, 6);
        } catch (e) {}
      }

      setBalances({
        eth: parseFloat(ethers.formatEther(ethBal)).toFixed(4),
        sxof: parseFloat(sxofBal).toFixed(2),
        usdc: parseFloat(usdcBal).toFixed(2),
      });
    } catch (e) {
      console.warn("Failed to fetch balances:", e.message);
    }
  }, []);

  // Connect wallet
  const connect = useCallback(async () => {
    if (!hasMetaMask) {
      setError("MetaMask n'est pas installé. Installez-le sur metamask.io");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const prov = new ethers.BrowserProvider(window.ethereum);
      const accounts = await prov.send("eth_requestAccounts", []);
      const network = await prov.getNetwork();
      const sign = await prov.getSigner();

      setProvider(prov);
      setSigner(sign);
      setAccount(accounts[0]);
      setChainId(Number(network.chainId));

      await fetchBalances(accounts[0], prov);
    } catch (e) {
      if (e.code === 4001) {
        setError("Connexion refusée par l'utilisateur");
      } else {
        setError(e.message);
      }
    } finally {
      setLoading(false);
    }
  }, [hasMetaMask, fetchBalances]);

  // Disconnect
  const disconnect = useCallback(() => {
    setAccount(null);
    setProvider(null);
    setSigner(null);
    setChainId(null);
    setBalances({ eth: "0", sxof: "0", usdc: "0" });
    setError(null);
  }, []);

  // Switch to Sepolia
  const switchToSepolia = useCallback(async () => {
    if (!hasMetaMask) return;
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: SEPOLIA_CHAIN_ID }],
      });
    } catch (e) {
      // Chain not added — add it
      if (e.code === 4902) {
        try {
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [SEPOLIA_NETWORK],
          });
        } catch (addErr) {
          setError("Impossible d'ajouter le réseau Sepolia");
        }
      }
    }
  }, [hasMetaMask]);

  // Refresh balances (exposed to components)
  const refreshBalances = useCallback(() => {
    if (account && provider) {
      fetchBalances(account, provider);
    }
  }, [account, provider, fetchBalances]);

  // Listen for MetaMask events
  useEffect(() => {
    if (!hasMetaMask) return;

    const handleAccountsChanged = (accounts) => {
      if (accounts.length === 0) {
        disconnect();
      } else {
        setAccount(accounts[0]);
        if (provider) fetchBalances(accounts[0], provider);
      }
    };

    const handleChainChanged = (chainIdHex) => {
      setChainId(parseInt(chainIdHex, 16));
      // Reload provider
      if (window.ethereum) {
        const prov = new ethers.BrowserProvider(window.ethereum);
        setProvider(prov);
        prov.getSigner().then(setSigner).catch(() => {});
      }
    };

    window.ethereum.on("accountsChanged", handleAccountsChanged);
    window.ethereum.on("chainChanged", handleChainChanged);

    // Auto-reconnect if already connected
    window.ethereum
      .request({ method: "eth_accounts" })
      .then((accounts) => {
        if (accounts.length > 0) connect();
      })
      .catch(() => {});

    return () => {
      window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
      window.ethereum.removeListener("chainChanged", handleChainChanged);
    };
  }, [hasMetaMask]); // eslint-disable-line

  return {
    account,
    chainId,
    provider,
    signer,
    balances,
    loading,
    error,
    isConnected,
    isCorrectNetwork,
    hasMetaMask,
    connect,
    disconnect,
    switchToSepolia,
    refreshBalances,
  };
}
