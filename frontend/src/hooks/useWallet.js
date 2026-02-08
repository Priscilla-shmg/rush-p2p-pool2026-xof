import { useState, useEffect, useCallback } from "react";
import { ethers } from "ethers";
import { SEPOLIA_CHAIN_ID, SEPOLIA_CHAIN_ID_DEC, SEPOLIA_NETWORK } from "../utils/constants.js";
import { getXof } from "../utils/contracts.js";

export function useWallet() {
  const [account, setAccount] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [balances, setBalances] = useState({ eth: "0", xof: "0" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const isCorrectNetwork = chainId === SEPOLIA_CHAIN_ID_DEC;
  const isConnected = !!account;
  const hasMetaMask = typeof window !== "undefined" && !!window.ethereum;

  const fetchBalances = useCallback(async (addr, prov) => {
    if (!addr || !prov) return;
    try {
      const ethBal = await prov.getBalance(addr);
      let xofBal = "0";
      try {
        const xof = getXof(prov);
        const bal = await xof.balanceOf(addr);
        xofBal = ethers.formatEther(bal);
      } catch (e) {}
      setBalances({
        eth: parseFloat(ethers.formatEther(ethBal)).toFixed(4),
        xof: parseFloat(xofBal).toFixed(2),
      });
    } catch (e) {}
  }, []);

  const connect = useCallback(async () => {
    if (!hasMetaMask) { setError("MetaMask non installé"); return; }
    setLoading(true); setError(null);
    try {
      const prov = new ethers.BrowserProvider(window.ethereum);
      const accounts = await prov.send("eth_requestAccounts", []);
      const network = await prov.getNetwork();
      const sign = await prov.getSigner();
      setProvider(prov); setSigner(sign);
      setAccount(accounts[0]); setChainId(Number(network.chainId));
      await fetchBalances(accounts[0], prov);
    } catch (e) {
      setError(e.code === 4001 ? "Connexion refusée" : e.message);
    } finally { setLoading(false); }
  }, [hasMetaMask, fetchBalances]);

  const disconnect = useCallback(() => {
    setAccount(null); setProvider(null); setSigner(null);
    setChainId(null); setBalances({ eth: "0", xof: "0" }); setError(null);
  }, []);

  const switchToSepolia = useCallback(async () => {
    if (!hasMetaMask) return;
    try {
      await window.ethereum.request({ method: "wallet_switchEthereumChain", params: [{ chainId: SEPOLIA_CHAIN_ID }] });
    } catch (e) {
      if (e.code === 4902) {
        await window.ethereum.request({ method: "wallet_addEthereumChain", params: [SEPOLIA_NETWORK] });
      }
    }
  }, [hasMetaMask]);

  const refreshBalances = useCallback(() => {
    if (account && provider) fetchBalances(account, provider);
  }, [account, provider, fetchBalances]);

  useEffect(() => {
    if (!hasMetaMask) return;
    const onAcc = (accs) => { if (!accs.length) disconnect(); else { setAccount(accs[0]); if (provider) fetchBalances(accs[0], provider); } };
    const onChain = (id) => {
      setChainId(parseInt(id, 16));
      const p = new ethers.BrowserProvider(window.ethereum);
      setProvider(p); p.getSigner().then(setSigner).catch(() => {});
    };
    window.ethereum.on("accountsChanged", onAcc);
    window.ethereum.on("chainChanged", onChain);
    window.ethereum.request({ method: "eth_accounts" }).then(a => { if (a.length) connect(); }).catch(() => {});
    return () => { window.ethereum.removeListener("accountsChanged", onAcc); window.ethereum.removeListener("chainChanged", onChain); };
  }, [hasMetaMask]);

  return { account, chainId, provider, signer, balances, loading, error, isConnected, isCorrectNetwork, hasMetaMask, connect, disconnect, switchToSepolia, refreshBalances };
}
