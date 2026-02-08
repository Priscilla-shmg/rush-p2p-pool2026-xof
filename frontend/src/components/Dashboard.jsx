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
            image: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQAAAAEACAYAAABccqhmAABGiElEQVR4nO1dd3wcxdl+9k7SybbcO+42xaGFGsBJqLEtA7aBfBgIYJsaCMEFAxZgmjEgAe4JEDrGoYYE02xjeuiE3otluTdcZMuyTtLdfn/c7mlubmZ3Zne2nHQPv8Pa3dmZub193nnbzGjIo9mhuFOJ7lXddVtrNK/qzsN/5H/MHIQdwXXdM/5D06xfmbyAyC3kf6wQg0d0LwnuFjwBkRcM4UT+RwkRaMKHmeiyoAVDXiCEA/kfIUB4Rfj44qlRJRUxEBtRkVBRT14ghAP5h+4jVBFegOARRxWLIWl10amAyAuEYJB/yB7DLek5ZLcjeGACgHVdVijkhYF/yD9YD0CSXobwEmS3JHhsREU8vnhqa+GGBREbUVEbXzw1ZlOMJSBcCQVSIOSFgVrkH6ZCyBKfQXghsgsS3AstwE795wkIW6EgIhDygkA98g/RJdyQPjaiIhFfPLWQuMwiLc/etyO4F45AO5LyBATrvnTZ2IiKBvq52HUkLwzUIP/gHMIkvoORniZu+pgzsvOIHoQj0M7+5xGXHu1pTYGulxQOwsIgLwjkkX9gEpAZ7S1ITxPTzgxwqgEEIQBENQC6nNV1YWGQ1wrkkX9IAhAlviDpZQnPI3IumQAyhKevSwuDvCAQh5fhopxHcacSnVT1eeSPL54ajS+eGjVeygjjEzU/sREVtbxrxod1v2WdnI9oPTIfVW1y7zOej2Wdhu8kysuHIH8r8jfMIxt56ciAgxE/a7Qn7XnD5i0hygj5BAAgVlq+Jb6krBuj+ZwwAWKl5ZviS8o625Qjj9Mje2xERQ31DGOM8knjel4jcID8wyAgQnyOms9T8UXOi9j80rkAnHrcwokJwDonZPODbwqwztuaB3lBkI28CWDATtW3UvNjIyriYKustupxrLR8i0g5xqdZmADG9xdpL+u88dyFzQPaNKCvt0S0eCloF86zUvPBHtXdOgJZQjks6cBOogCWOQCMe2wdgEQZu3OW5kE+fNiCNQDTOWQ34qNpZGlA9siUPSqVVlRDbjSjNYJ1UDOa243WTj6u+2F8P9HyjOdTUW31/Fm/l51G0JIdhS1S8pnEZ8F8UcwsPSNLzXQ+ZWgDsdKKmviSqe3Jc9TfTG0gVlq+Ib6kbA/iml3oT1QrSKNoePnPVtedoH5p2Z42RexGe9Zxk9OvtHxdfElZD05Z/ghfWlEdX5J2sibJ8oYztpDMNrTSCFqaNtCivqyIuk+l59JEtiJ2lopveMB7GH9bkd6O8FlktyN4/dIyq8uOUDS83PI6R0DYxfzZEQBCGBjPrhtdBgwHILIFRcaxKQjyZkEKLeJLOrDzLYlvjDgdyWtUuE7E9rey+zMIzyO7FyR3Cp5wYAgFtxEAY9TPCC+amsA2QiOzFATI+wcAtAABYEV+FcSHoDbAOM91CtKEDxPRZUELBhuBICMMuKO+KkHQEoRAs/1igL2tT9v5ZvKOmbhj2vg2xM8itaG+9uFdp+73hPBFw253XQeN+leucV2HjUCwG/VXE2YUS1gwBYHpIzATi8ykIto/0BJ9A83yS6kc9e3KUba9sDaggvRekNwpnAgHB8Iga9SnHIeWozzjfIvXBprVlwHsyU84+bwgftZoXzS8fIX5YpOklyV8mMguClmhQAoE8pnVLy0bYJzmjvqqBIGVNtAchUCz+SIAX+VnjfpErr4y4seGl6+MN72szNFehPi5SHZRiAgFliAwkCL78PIV8aVl/YxzSgQBMddASBtoLkKgWXwJN6M+becbdmNn06tvhvJsRvwsNT9Penu4EAZW5kGGIDBDiGbUIFZasYX4ndsTOQQtUhvI6c4DQva+61Hf7rxTNb8lkp4HO2EgYR7Iqv9C2kBzFQI523FATOUnMvm4oz4UEj9UpFeZ3OrjmyIqDFQJAittwIwUoJmaBDnZacCa/CyVn5iTn+0PoNR9KCa+Z6QPU/a6R2+SlTBwKghos4BVlliLQNgkyEUhkHMddqvyi4z6Zhw/Nrx8dXxpWT/TuRco8cNEdlEofLucCALTWWj8fn2IPAJbbQAtxCTImY4CfPKLqvxgjPqQtP99I34uEt4OCt42GUEACT8ASxtwYhLkmhDIiU4C1uQXVflND3/muZR3n8jeC474ikmvK6xQU/2quKzOrSAwtQEibNhEciNSAIcmQS4JgdB3EBAnv6jKb2Xr0+q+HfGDJr1KkjuFa+HgkTAgBQFtFsDCNwAJkyDXhUCoOwfYevrJ0Vpa5Xc76jsmv0POhoHsonAsFBzeJiIEjFNcbQAOTAII+AXCLARC2zHAnvykvS+r8oMx6iNkxHdN+BCFAaUFgg+CgKUNODEJSL9ArgmBUHYKcE5+UZXf9PCT5+ySeBwR32vSh0EpkOa298KAJQgYyURNar0RKYCESdAchEDoOgSoIb+oyi9i63tNfGHSh4HsohB8s6SEgWJBQPoGIGESNCchEKrOAHLkR6bNzrT33ar80uQX5rJAwVwivB0E3jRhYSD51toJAeOUrUnASRwifQo5JwRC0xFAyOGXQXjS2cey9yGo8oeK+M2J9DzYvHUBCgJLkwAcvwDlHMwoH3YhwFptNhCIkJ/YgINL/lhp+aZ0+aYltiMm+YuGl6+ASvLrsCWtTvxnWUdLID9g+31tnxddjyBYv6v5+xvvQ9R4PyLEYJGxlLnxfkVTM0YrtgGIGPMIatLliQ1LeMuRh2UZ8lBIIZsMvzT5zRi/FflNZx9p74uq/KpH/fxoLwG3WoFLbcDOJCD9AqRzkKcJUOnDWZpAWPIEAhcAqsgPXk4AQX6lo77lZYsCfpLeYmNTaWg+vioWTakUBCImASdxKMMHkMtCIFATwI78xu4uECF/rLR8A0wVbHj5apgqmEry26icQmq+F9B19ifX2ki3BVvzwMm9NERMAuP9SQ1Eqfcq633jmQPEzsYNYJgDYdinMHAfgBX5SW+/HflNTz/p7LOz94uG3S5Hfu4lH4nvFwnD0B+3gkAArHfAyi9gCgFjHoGtEAAQNVYgthQCQSEw1YPl9FNNfqv4vgripy5bEF8Fgia4CqgyHzjVqDILrPwCZL4AGSGgMgctowNWIcKgIgOBCIDmQH5Pid8cSM+DCmHgRBDkhQATvgsAHvmpKb10br8w+UF4+l3b+8zTHhG/OZOeB7fCQFYQOBQCQEoQUBOKhIUAsqcTW84i9FMI+CoAWE4/1eTPuVHfY+KrqN3zl8SNIAhIG4BHQsDvyIDvTkBOsk9ukt+Ng0+hw0y3+FheFPxY1q/kC7h4FpyOqHIQkqCdg5BwDCLlDCyJjaioTd/btAt1U9d81gR90wCs7H5kL+ZBz+qjZ/T5Rn4u8Z1AIeGtT/gIzfLQRb3q1hNQbRLYaQLInklILywilCPghxbgiwCQcfrBb/I7GfVl4ZL4oSK8HVQLBCeCQEYIcMrT8EIIIAROQc9NAFaSA2n30B5/ACCn9KaO2eQ34rMAmh/5LdX4MMPCfHBWn4M7PTAJeOYAkFomHpQ5ACBiblFmvMcRc4dpOkcASC0uypo34HWSkC8+ABG7HwCIZbzo+fzmxB6wQn0qyc9MMHHyBju0a5mkdwUFTgBFzTuuzcmzZDRmm7BlA5YQMN6/PalJRCAnEBl7EGxpOp7aHgDC4A/wVL2QtfvBzu+nF/LwlPyiZfl1OyO94/bc3+gC7u10RzXImgWK/QIsc4CxuAi9sAgzMoCA/QGeaQB2dr9xnOH0AwBGfj/IWX1AU1IG3Waukd/5aO+ZP14SDvvhVitwog1knVKnCQDpvJM9gdQu0UiN/H2A1I7SICIDqXMV1Wga/W3nDHhlCngiVUTj/aAy/QC20w8Cs/qUkt8H4su34/D3V/HaOH5L5Jf7km7KpTagShOwmUXIdAqCvZiIr/kBnmkATu3+1LlMpx8ANAfyZ434wncIFPbAfHdft3z/pbvtUhtQpQlwZhHCyimIEPgDlAsAEbvfOJeR7AMAVk4/2EzptYQX5JdwTDknvkCRMFkAQoXFislZRJJOQoVCgAQvUQjIdgqmzmUmCQGA1WpCXpgCnkcBaFVG1u6H23CfV+QXKQYZ4tswKQyEt4NQHwW/hFNBIFyWPnQmBETCg3DgDwD4oUGVUGpP2I3+cGn35xr5xeoWIEKuw/YtE5vOK/yyyvgFFPkEeJEBuPQHwOOogDINQFT1B5zb/SR8J7+gmik+6guO9s0BwlqB9WVxC0rCJPBIEwCc+wMA/0wBz0wAEdUfcGb3B0J+kWJC9QoQvznDrSCwLkGVD04IyPoDUuf9NwWUCACLJb2zQn5AU6ovHNr9lgiS/EKjPud0cyc+DVtBYH1fWIUACRl/ADipwrCICqjQAjzRAOiEn/R5huqfOp/euScr2cf10t3wlvwZKr99KaHTqqHruuOP950D5xnYawNSJoFoXzIO5b+/Vbow0JQkBGP6sFmOZwoA/AQhFXAtAHijP5A50QcCqj+g3u73mvzWdfpLfC9I7JtgcCIIZEwClUJAgT8AEDMFQEwYyuqGAi3AlSeRl/EHi1x/gO/1N/9WZfd7Tn5ZdV8xb4JeUZaEpnrfAGZ11lN6hXog2k+R6IBEZIA1fRg2UQEIzBVwmyHoWgNgpfsSx1kTfdLXGCE/sl63dn9zJb+v6rkElPeLqw3wy4dNEyBBv8+kKQAiKgBkJgjBxiHo9nk7FgA81YOV7pu+xpjll77mRvW3gyLy29v7DHVVgbofVtLzoKy/zGdnbRIIPW6HQkAWTkwBEAlC6es2acKA83UDXGkAVqO/cS6d7gvK8QeIef2VqP4iECA/rz2LjrhCLpGeB2WCQOykuF/A0bRtd/4Au6iACdIhCCJNOH1doRbgSACIjP4gwn7p64TjD0TCD8D3+ltCleofMvI3B+LTcP2dghICHpgCZFQAyEwQAuUQBMTCgoAzLcCxBsBy/FmF/YD01t1N1xkJPyQsR/+wkt+Fyu+5h93JR3VX3HxHrknAKcu/SnZIrN2MQzkhYGUKgEgQMmFuQQ6JsKDTZyotAKykjFXYD5Bz/Pli97siP8fedwDlzjOVJPZIKLgWBFkn+KT0QgjIgmcKANYOQUA8LAjIawHSoQM67m+1ui+yJgE1relPXpNO+FEx+rskf6Js1ER92IHP2LSiBNqKTYMjFz+wBA2JIkZXggf1Ful79/wyec/5JyMaafSj+ci8pbdGnvv4PGZniFP2c5LEJiU1HcqFBq0mDCFj2bDMDUZAhQVhsZqw7EQhKQ3AzegPZGb8gXL8kfBF9beAFfkTZSMnNr4+bQ+/yA8A+oBu3yeWXds/+cglx6EwWi8/GntsAxhF9b17fpl4/bo+yfsuLPWL/ACQnDD8usbXp+2RPOXwh11pAnbwwBQAMh2CoDIETXilBUibAHae//Q1Tr4/CUeOP7o/Htj9/Hp0oCDawLriB/T+XX9IXni8QFgkABugMFqv3/zHixGJMN8HX6BZUN2j98JRxMkAyyFogjdPIKucy4hAgVyXs0F7/pG5sUdTOcboz/risqO/1HVATPW3UvuP3+85AHh00Oi5Y7sceLpAi67x9e5N3x/29QOl8WSiXj/jyH/o7/44XPti5ZFEj30G3aaG5NSRV+g9O64CgEPb9Dzwg/3Of7FAi7h+v0RwedWS6/628eOHk5cPnwYdWsoc0JFtmwC6XcagrtubAoyqRa8XDbudt/noinoiN4CnBdAOQV5EQBTCGoBVzj+NwEZ/2xuckx8AovOX3oK6hlYAMKFqyfWr63esY5VWjf1bdRs8vfexV5vHyfIzx6K4YHc4HACAflDf9/WhB/wbAGKRaNGjg0bP9Yv8r++oeufvGz9+BAC0NVsHRhZ9PJ7oGaOzipyCGVUGqwVk9UdijoDjMCBvpR9mWY9sf6nrIrfb1bEr3k77ft3BAFCdiO+4oPKFK0TeJxW4sudRlxxV0vtQAEDroprktFMvk6rAI/MfxYW7k7efNc48vKX3cVfv16rrPlJ9c4gdifjO85Y/P9n8DbRlX50GXcCxreJHc/E+uvEFANl5AXAxU1BIAIiO/nTcHxKjv2vHnx0s+i8YDwAARKc9/RDijcUAsKy68u17Nv7vUbmOOEMEWuTRQaPntY4UtgIA/feDl+hH7fUas7uq3AACdSWnnXYZWhfVAMCQtr0Pm9LzyEsctiaNSStfuWFVffVaANDWbusfeey/k7O/q8PfXYUWICgEZLQAMPICmP0R1AIcaQC8pb6YZQVHfxmoDvnx62C0syveLjr92XvNU1evenXGz3Vbq+wbcI+9ijsNqOh7wjTzODn99IvQJrZThOhKFQCjgP6bPd/Qf7/PEgBoHSls9cjA0XMj0DxfaBYAXtj247KHN3/+FAAgqUeiVyx8Jj36iwgBFU5BhQ5BE6JagAmrpcNE4PrHYk33pXP+SUjb/oGp/nwho7330zDt3R+HAcCuZEPt+MrnJyahJ931RAyXdT98/AntBvwOAFBUUJecPuYCuoyXCkAarYtqkjPGXGgeVvQ9YdpexZ0GwAdsady97aIVL15pHkfuWXYTNlX3yigkKASCNAVIWGkBJug5AqBmCjqBrQBgJf7wQn/pMlTOPxhZfyRksv6Uq/6S5DcRnfGfu1Fb3wYA3t25+uOZ6z+4N7uUemiA9tCgkbPbRWNtAUA/bMA7yeP2e94t2UVhtpG4ZcxFiBXsBoDj2vX/7WXdDx/vcdNp/KXq5Ws2NuzaDADa8o37Rv710YXMgiqEgIcOQav3ns4OBGOOQNY9jJCgnRng1ARghv4s77FY3psLt9LVsd0vULCuoXX0uqfS9v/1a9644+vdm74XrdYN+ha17zWn37Dp5rE+7ZTL0a7Vdj/aBgD9mMEv4/CBbwFA22hRycMDR80WXY/DLZ7c8s2ip7d8+zwAIJGMRq96/AnLGwR/aFdCQLEWAGq6MAt0YhAsJglZwVIAyGQU0aE/UPP9efB09LevUPQkE9rnK4doy776IwDEk4n6ccufn9igJ31JFDqv60FnnNxhr6EAgMJog15x1rl+tIu2xdX69af9xTyc3W/Yzf1i7Xv70fT6hpqNl1UtTgfRozNfvgPbdnWVq8WhP0CqBTVagAl6vQBIhAQBax7bagBWy33Z3UvO9wdnxh+/YbfXvVH9aUTvfHEmdu7uAACf7lr/1Yy1/51rf5ca3D/w5Ds7FbTqAAD6fr0/0U86mD8ammvly3wYSN5+5jgUFdQDwIgOex5/QdeDz/LgqzFxYeULV25t3L0dALRv1hyOlz8Ta9sPU0Chr4qcKQjGegEs8JyBdtE7N3kA3LX+rO5zOuNP1egvbBSIqo71jUWRqx5/3Dy+bd078/63a/0XjjoniR6FJd3u7j+iPN2XK0+6Gp1KNomS2RZUHfqwA57FgX0/AoCOBcXtHxhw8kw138QeD2z67PGXt/+cCns2JIoi1zz5aKqLTnV89n2qlAGnWoCdeUxPFYZLZyBXAMhk/pFgLfQpHfrzcPRXUn+6mVRB7ft1B0We+994AGjUk41jlz83oS7ZaKshqcAZnfcbdUbn/UYBAKKRhD7znD950lCH1lv0slFXmId/6z/itj2K2nb3pC0KK+PVa65Y9cpN5nFkxn/+jh0prQtwIwRkr/unBQDZIUEwpgqLwMoZKKwB0Jl/9Hp/VpBO/KEgNfqrUP0dQJu/dDq21nQDgO92//LTtDVvVLiuVBB/7z/i9h6FJd0AQB/U7Vv99CMeUN1G8q6zzzYnQp3acfCIP3Xe/1TVbbCgA/r4ykWTdibqawBA+3j5sdpb352krHZWg5a3iL8rbrQAu5AgDXLdQEjkBLgxATLW+4NF5p9S+BHnEilGvwiJZEF0ysKnoOsaAMxe/+F9b+9c9YHq7rHQuaBVx/sGnHRnum9/HX4Turdfq6p+/ZTDFmCfPb4EgK6FrTv/Y8BJd6iq2w7zNnz04Js7Vr4HAIg3tIrc+K/7mH30aaHPoOtnZQaCsW6gKJgCwM1mA7wFP4QrcPMA3Y7+TslvYsXmfSKPv3cZACShJ89b/vzkmkT9LrFa3WFkx72Hntf1oDMAABEtqc8ZO6ZpeqwLdC7ZqE8acZ15eG//kyq6FrbubHWLKvxQt2X5Natfu808jkx7+kHU1nNfdGdCwPvcAH7b1qCdgRDIDLQCi9dcDYDn/Yek+m9CifqvXLrKV2j3kmkPvlGGDdv7AEBlfNvKK1ctm255g0LM6Tdset+i9r0AQO/daYU+7pjZbutMzjn3TERTc/zP7nLAaad1Gnyi2zpFkND1xLjliybuTjbWAYD25rcnax9VHmt3n7NlxrwLL3vlDGTBygzgPReniUDeqP8eqU/80d+DthN6JDp54dNI6hEA+MemTx9bsn35G4pqt0S7aKztQ4NGppNy9POPmYk+nZocsLrEB4B+5lH3on+3HwCgZ2FJ9/n9Sm/143sAQMX6d//+Yc3aTwEAu+JtI7ctmpf+Diog8D54ps27rFilGaB04oboen+iUOX849UuC+HRZd22fpH7X08nrFy44oUp2xN1O6QbdIAT2g34XTotV9P05Jxxp0PTktJft3v7NfqlQ2eYhw8MHHlXx4Li9gq7ysUXtRu/vXnN2+kQY6Ts8cfMGZgi8EUL8MgZSILMDIQiM4BGlgBwkvsvA8er/ToNZYvcK1C30EtFFNEef+8ybeUvewHA2vqdG/5ateRa+wrUoKLvCdP2LO7UHwDQrd06/dI/3GZ9BwUNenLu2DGIaEkAuLDbwX86scOeJyjvKAP1eqJh7PJFl9friQYA0F7+/Czty9W/ySjkwe/Fu+54sHZ4o+vVsAmIzA0Q0gBYuf8QmPknBY+cf+obE61SR+SKx55CIhkFgH/+8tW/n9363UvqG85G60hhq0cHjp5nTs3VzxpyDwZ1/070fn380bPRq1MVAPSLte89q++wm7zpaTZuWvPWXV/Wbkz1tbq2U2TWS0aik7NELTl4pwW4bYoH1gxBQHxugPvpwIyZf4AD7z8FFc4/30Z/XpbZLzt7ROYuTtvNl1a9XLapYdcv9i26x5C2vQ+7sudR5uIcenLOuWP0gkiDDpv/+nRaoZ9/7EzAmHk4cNSsttEiRyEmWXxYs/bTO9a/d7d5HJmy8Ck0JIiXWE4IhEkLcJPJyjIDzL/tZgjawfPFG5Ru9sFCGEZ/i/q1RZ+M1b5fdxAAbG6o3XLxipeu8rgDaUzvfezV+7fqNhgA0LHNFn3yidMsb4hoSX3u2DHQNB1IrT1wfLv+v/O+p8DuZGPd2OWLJiR0PQEAkac/uEj7ccN+2SVDFsj3YCcnt9EAGWQIAN6mHxCc/OMYXv+mLtqVH/2zEbn68cfQmBrJFm37YemCX770ZU+B1AKdo+YWapHUKDr60Mewb+9PuTdccsJt6JZKINqzuFN/cvUhr1G2+rVbf6zbUgkA+GVnD+3uZTcI3eiHFuAVPGzXanIQ6QeQSQVmTv5Bky9A2Qq5vqn/ysFOKsH22s7abYvmmKcmVC25fk39jvV+9OiQNj0PmNbr9xPT3Zl1ztkoLIhnhf0GdPteP+u39wBABFrkkYGj5prrD3qNN3ZUvTt/w0cPpTqoa5FJC57Rk3rqpbVL3vIDITADaLCmCCPT/heaHKTMBGBN/Q21+q989OeQ34D26ten4rOqIUBqReHzK1+Y7Oa9ksG1e/xuwqFteh4IACgprtavHX1FRoFopFGfO/YMU/Wf0vPIS37bts/hfvRtZ6K+5rxKYmXfR96ejFVbBmUUshMCyrWA8JkBTqYIi8CXBRwt4ZVDPmhTkfF+Rq596iHUN60ofO/GTxZ407lMFGiRggWDRs8rjhSktpMaesB/cOiAd9IFJo24Hp1KNgPAvq267n1L7+OuZtekHpNXvnLjynj1GgDQ1m3rpz3y1hTzmhQnffi9wxB4UI20AHA6/Vc1vEv9latM7lnwy2Zc2RVvp93wr/TagVetWnaLXysK79uq694zeh83Nd2virPGo7ioFoP3+EI/9bAFQEpQPDpo9NxYJJq9CakHeGn7T68+uPmz1CImuh7RJi1oWtnX7KdlDRLJOEE6iz0yA5yC9ANwNQDWxh/wIv7vFEHGYF2MRtp7Pwa2ovDknkdc/Lu2fVJJNa2KavVbTr9En3XuWabqf+0ev5twWJuev/ajL1sbd2+/qPLFdEREu3vZ9dhQbb20mNdagK+5KGphlQ8Ai+nBzqcD28T/vQ5f8KBC/fdk9Ceg3fSvQFYUTjn3Rs9pEylMOYiG7PUq2qcWEz2odY/9SGeh1/hL1eKy9Q01GwFAq9w0WHvy/T/zSBScFpDdVFA056UFo8kn4CgfwBcfANcB6NvT9Mqs4DfFbUbXgbqG1pGyJwJZUXhQccf+d/Ydej15rkiLFi4YNHpeOlzoMZ7e8u3zT235Jr2yr3bFY01rGdoJAV99Oz69oJxmPHGcUwjeCUjA26m/iqDqBfmsaoj2SjArCl/S/dCxQ9sPPNo8vrn3MVcd0Lrbr/xoe0NDzaa/VL2cniilzXzxDmypcbm0WG69N2HwA5gIlQAQhof2lis1UWT0J6CVL5pprm3n54rCqRTfkbPbR2PtjijpdchVPYdc6ke7AHBR5YtXbWncvQ0AtG/WHKq9wFjZ10MtwFNHdwic6LKIAAFmACoG2/73xpurBA2JosiV/wxkReHeRe163jPgxPJHB42eG9U0RzvLyuKhzZ8/+eL2n5YBABoShdrUx70Jg3oZPQrQD+AEdhmBthqAXQYg/bebCUCew+MXw7o4p8B3aw/S/pPa097vFYXP6rz/KfsUdx5kX9I9VtVXr5288pUbzWPtlv/MR/Vu/uYWTidgqUCIGW7lCGT9bZcR6IkJIJQBGMKHrEI9dFKDNmfJdGwJZkVhP6AD+nnLn5+8IxHfCQDax5VHa69/M8rJw1Lx2oQh3yULAo5ALyJrofEBhN4B6GWqaCJZEJm0IJAVhf3A3zZ8/PDrO6pSmYfxxmJt2tP3C93ocaq37wihIzA0AkAYVg6ioJ6pnfNP4F6s2LyPtvDdQFYU9hI/1W1dUbb6tfSaCNq0p+/HrnjbdAE3WkCAv7eoozfsyD0BIIUQjAgSL4R2/+tlWB/MisJewFjZd0JtsmE3AODt70bg/R/llhYLilBB5AMEgGYuAMQRCrswqUe0iY9mrCi8tHr5mwH3yjHuXP/ePe/XrPkEAFAbL9Gm//tvAXcpjVD83iFAXgCIwGo0cJU/Th/qwLpt/bT7XksnylxQ+cIVfq0orBJf1W767sY1b6V3K9Kufvwx1DW0Ahj2r8JnGAqtL4cQaS45AEGD+a45HWUWvnMZqoJZUVgFGvRkw9jliyaYK/ti8edj8NnKIxxXyHiOeW6LwyoXwFIDcJID4PkiIM0FNm+wNmlBICsKq8DNa9+a9Xnthm8AADt2d9QqXrjT5pY8oy1gtziI3d9WuQDBmAAs1ZdzLbNg831Lsp7B5h09tNnBrCjsBh/VrPusfN27aVtfm7TgyfTKviEMg3kCq/fU6hkE8EiahQ/ANgU4V9+1/3w8Ft8Fs6KwE+xONtaNq1w00VzZV3vmwwvww/oDgu6XY9j4fnL1tSLRLASAW1h6hAMOB2lX/jOQFYWd4NrVr9/+/e5fUqngv9R0w7ylNwXTEzHhn48E5AWAO1glAKl6ubbv6qzNeG6OeejnisIyeGvHyvfnbvjwAQCADk2b+MgzSCbVTTKycgTmeewYeQEQBGR9IMu+OhWfBrOisAh2Juprxlc+P8nsk/bo2xPNKEYWQmYDt3TkBUCOQLvmyYfMHXL9XFFYBFNWLbu5Kr59NQBg/ba+uP/1UPsq8mhCXgDkCmrq2mnXP52xovDyum1VAfYIALB4+8+v37/p038CAHQ9ov31kWfMSU15hB95AZBLeOeHYfjw52OB1IrC4yoX+baiMAvbGuuqL1zxYnodf+2eV68x5zLkkRvIC4Bcg7GKLwB0KmjVwdwCPAgURwpiJZGiNukTndtuCqoveThDXgDkEk45bCEG9/ocALoUtO50/4CT7wqyO60iBcXkkmL6GUfej717fBNkn/KQQ14A5Ao6t92oTzkpPUno7gEjbu9e2KZrkF0CgCNLeh06tedvLzOP9TnjzkBB1JfVjfNwj7wAyBHoc849C9FIAkit5Xd6p31HBt0nEzf2PnrKga27p5YV79B6q37VycHsCpOHNPICIBdw5pB/YGC37wGgZ2FJ97/1L70t6C6RMDYWmZ/eWGTkIU/ggD4fB9ytPASQFwBhR/f2a/XLht5iHt4/8OQ7OxW06hBgj5j4devu+97Y65j0tuP6Xeeci6KC/HTykCMvAMIMTdP1+eNOR0RLAsAFXQ8+66QOe/0h6G7xULbHb//6m5I9DgYAlMR26NefOjHgLuVhg7wACAIafaixr40/ejZ6daoCgL5F7XvN6jf0Js/75gJRTYs+OnD03OJIQQwAcPx+z+Pwgf/NKJTxVbMeRB4+Iy8A3EDL+Ie65vJt7tO5Ur/g2JlG/drDg0bNbheNtbW7LWgMbtVlz9v6HJ+OVujlZ52HVkXuVzdmPE8t6488ZJEXAAA0K7Jq3APvEIkk9PnjxkDTdAD4a4/Dzzu+Xf/f+dO4e0zs8ZsLj27b90gAQHFhrT79/y7xtwccjYou5VZINwM0CwGgpf+XdTbrz5zAZUNnoGu7dQCwV3GnAeV9Trgu6C7JIAIt8vCgUbNLokaW4JC9X8PRg5cE3C15WAl/LfdeKxaCEQCiNnDWfc3hkbORfgaDenyrn3HkfYBhUw8aPa91pLBVkH1zgoGxjv3u6jv0BvNYv/n/LkXb4vTqxln2f3OCoEYZBh+IpQCIjaioBZAEkDD+tfy7fmnZnkXDy9P3179yDV1lHiZYP3ZBtEGfc+4Zpup/Vc8hlx5V0vtQn3umDH/udsi5w9sPOhYAUFQQ18vPGs8t3IzlgVuQPCoaXo76pWV7QpCTAJIGj5mI1G2t0UhbKDaiIl1BfPHUmPJv00yhwhGoTznxWnRsswUA9m/VbfBNvY65UkHXAsWDA0fO6hAtbgcAOKjfBxh24LPSlVg5APOwhcHjJFLCIGGe1zStefgAPIeNLaik3n17fYqRh/4TAAq1SOGCQaPnxSLRIhe1hwK9itr2mN+/NL26sX7t6Mlah5SQS0PVM6RP5KWELfICwECgHuHCaH1y5jlnm4fX9zp60sFteuwfXIfU4pwuB/zx1I6DRwAACqKN+l1nnxNwl/IRAAPNXACEYDQQeNH0a0dPRtviagA4tE3PA6/Z47eXe94vn3HvgBMruha27gwA+uA9vtBPOUxsSbOgiBpE+DcA5J4A4LwQ7FCgT7BKCLLDof3f1Yce8B8AiEWiRQsGjZ5XoEUK1HWOj6e3fPv8T3VbV/jRVrfCNl3u6X9i2kOsTx5xHbq03ejkoQWeAGQVAswxzSI0AkA4FBgU3IwIvJeiuLA2SXjGb+19fNm+rbruLd03B1hXv3PjJVUvTR27/LkJ5kYeXuOPnX510tldDjgNABCNJPQ5555heYM0mXLnHQpLGNQTASAUCgzH98+ACrtQpgb95v+71EyT/V3bPr+Z3POIi113QBAXrnhxyrbGuuoPatZ+UrH+3b/71e78fqW37lHUtjsA6P27/qifNeQemftVvDahtP85XaJDgKphKwCc5AIo76UqKP3dJaMB1Eun/3bvV/Qhey8DgDaRwtaPDBw9x6/1/e7f9Ok/F2//+XXz+OY1b8/8onbjt3603bGguP0DA06eaR7rl/5hBnp0WJ1V0I6kVt5/twihfDChMgcAMARAc8kFsE0JVtKAArSJ7dBvPj2dH39n36HXDyru2F9R7Zaoim9fPWXVspvJc/V6ouHc5c9dnt7O22OM6LDn8Rd1OyQV9dA0PTlv3OnQFG4L4rGgD7F8yIJVDkDd1prgVpR1BQ9VOFfqoZ0z0Kg7efuZ5yNWUAcAQ9sPPPrS7oeOc96oOHRAP7/yhSt2JuprAAAf/XwMtu/qDABf1W767oY1b97hRz8AYFbfoTf1j3VILSHes8Mq/YLjmrYQt3L0ZvwhD0/V/zCaFjYIlQAIvSMQcB0e0k/Y/zkc3P89AGgfjbV7cODIWYp6Zov5Gz566I0dVe8CAOINrbTrnrlfm7jgKeipL3LnuvfveW/nmv/50ZeSaFGbRwaOmmMOqPrYo+eiX+efndWWW+9NWByAgE8CIHhHoI8viJUW0L71Vn3aKZPMw3n9S2/pU9RuD497BAD4sW5LZdnq19IZedo1Tz2A2ngJft64r/bEe5cAQBJ6clzlogm7kg2WdqMqHNOu31ETexxxYapD0JNzxo0xFz6l4VvoL4j4v4AD0Cs4FgCx0vJNEJwU5CdU5APIqYn8svSV5B1nnYuCaD0AjOq497CxXQ483UH3pJHQ9cS45Ysm7k421gEA3vzuJHz483HpAvcsuw4bq/cAgJ/rtlZdverVGX70CwBu63P8NfsUdx4EAOjSdoN+2bDpdBnrX0P8t3Kt/gdo/9tNAjL4KA2uACAdgURDTc7BJWWdnTSoDApsdc/uZ1zXRx6yEL/q9RmQ2tTjvgEn35ldyhvcuf69ez6oWfsJAKA2XqJN//f8jAJJPaJNePRf0PUIANy98X+PvFJd+ZYffcvaXOT0I+7HXpzNRRw8dym4mpMQrFpv8JHLV9IBSCItAOhIQFDwzg8gV5lSLaBzyUb9ihMD2dTj692bvr9xzVtpYaNd+c/HEG8oziq4Zmt/7b7XrzYPz698fvL2RN2OrHIe4IiSXoeQm4skZ51zBgoiDUCQo7830aMw2P9mBAAIgxPQg+fhS1qwxGikzzonkE09GvRkw9jliyakw3uLPx+DL1Ydwb1hwX8nYOUvewLA2vqdGy6vWuLbSkQZm4u0b71Vn3JSmZQ57sPv7UkTAcsDZQIgVlq+Gn4vDuJxqqjtqGH3hmqAfsaR/9AHBLOpx4y1/5372a4NXwMAduzuoFW8YGt2aBMXPI1EMgoAC3/56tlnt373ksfdBJC9uYh+0sFP6Psbm4swfwbx31Jo9Pci1dsF7BYBMfjmGsICwC4jML6kTJk3W4UZ4IsWwG61Cd3br0leGsymHp/sWv/lbevemZfu2RULn0BjohCa0U3e55cdPbTZi9PRgktWvDx1Y8OuzX70md5cJHnnn85FjLW5iM8/rJvR3yP13+Cb4wxAExkCILCMwKDUIOVaQMZ5PTn73DFBbOoRTybqxy5fNKFRTzYCgPbvj8fh+7W/Fq7guY/H4ru1BwHAL421Wy9e8eJV3vQ0Gxmbi7SJ7Uhee8oEyxuUj/4+wsN27TIAzWPPfQChNgM8Qap+fdwxs3RjU49+sfa9Z/cbdrPVXSpx/Zo37vh29+YfAQDbdnXV5i65RXb0iVz5+EI0JAoB4PltP77y8ObPn1Lf02zQm4vox+37gn74wLebSgTt3KGLe6/+ewnXAsAuH8Bpvb6ZAV5oAX06VybHHz3LuKQ9NHDUrLbRohL7ltzj3Z2rP565/oN7zZ5FJix4ColkQaov4v+huraTdutzaRNi0spXblhVX73Wj+8wuFWXPW/vc/y15nFyxhnG5iLUg/Zj9A+B+u9F/N+EkACIjahooBpWnw/gawzWq9ADgIiWSMw+93RzZd/Le/zmfL829ahNNuweX/n8xCT0JABoj793KVZsGuy0Pu3Vr0fjf5VHA8CORHzn+OXPT9KhcNKOBSb2OOLCY9r1OwoAUFy4O3nz//05s3NetOrj6K+o/1bxf4O3lsgSACw/QHzx1Kia7rowA8KuBRj16Jf+YQa6tlsPpDb1IEcyr3H1qldn/Fy3tQoAsLF6D+3eV123Hbnu6fsRb2gFAG/sqHp3/oaPHnJbpwg0QHt4YNPmIvoRe76u/36fJeZF2/tDNPrLQKWZHF88NWpl/wOKfQCx0vJ1UJgWLKU2+aAF2L1U+qBu3yZPPyKQTT1e27Hinbs3/u+RVEd0LTJ5wTPQ9UiGh18G5j218bbadU89YJ4uW/3arT/UbVmuqNuWGBDr0Hdm36E3msfJG067FCXFtslJzhLavBv9nar/vPRfg2dK4EgAxEZU1NCdQsoc6OGqNx75d1RpAZYoiDQk7zonkE09diTiO89f/sJkUz3XHnzzSqzeOiCroF0IkCMstA+XH6e9+d1JALA72Vjn5zJiF3c75Bxyc5HkbWeMV1Kxl6O/27ZtYPAsy+dm8FIKXAHACwcCSMQXT20t25DTaIC3U4TVaQHJSZmbetzc+xjfQmeTV75yo+mg09ZsHaAteHuS6ja0Gf+ej13xtgDwUc26z25f9858u3tUgdxcRP913w/0oQdwNxfxZfSXqE5m9Hfr/Td4ycz/5z0XpgCg7QQZ8MwA4Qo8cgbytQB5AUM/TH3fXp/oJx+csalHkRYtFKvNHV7c/tOyhzZ//iSA1KSeSQueNuf3K0W8sThy5cKF5uH0tW/PTmcZegx6c5Hk1JGT0aH1FrqcMPk17kH6lGVNPjn/VKv/LF47nw7slRlgh5CEgdMvW1FBPHnHnwLZ1GNr4+7tF1e+mJ7Ao9297AZsrO7lWYNfrzlce+GTs4HUPINzlz93eTyZqPesPQL05iLJiqZnDjglvwfwuH6V6j8glwrs2AwoGl7+s5u5AaqcgUJagCSSZSMnmY6pw9r0/LWfm3pcVrX4mvUNNRsBQKvc9Cvtqfc9X1VYm/Xybdi2qwsAfLN78w/Xr3nDt2XEMjYX2afnl/rowx51V6O3o78b9d/gi/AKSVbqvxW4AsDp9OBYafkGUBKqfmlZtkPKCm4ddk7Td0Wvmzh0wLv68fsvAoDiSEFswaBTfNvU419bv3vxyS3fLAIAJJJRbcrCx6FpnmSmZSChF0YmP5Y2M2au/+Ded3au/sjbRlPoVtimy739T6owj5MTS6ehS9sNykb/sLxXBgzeZOb4p/glBVb4z4QbE4A5OSi+pKyb1X2+aAGW9QhesWuuuLA2MWPMePPw1t7Hlf2qVZe9XHRNGBsbdm2+dMXLZeaxNuvlcmyp6Z4uYAoC8uMEvHoqNw3WnnjvL4CxjNjyRRNrEvW7XHwlYZzWafCJ53Q54I8AgIiWSM48x3pzERNZj4D9TFSJT6+cfwa/HE/+oWErANxMDmJNERbumYfSWtgUsGgjccNpGZt6TOp5xEU2PVKGP6946epfGmu3AoD23bqDtBc+PdvuHiaZ7T5W1d332jXYUN0bACrj21ZeuWpZ1lJeXmF+/9JbexW17QEAer8uPyXPHGK9sYkI+d2q/gpHfydTf60m/1jBUgDIRANipRXb4GCKcBBaAFGh6MkM6EP2ekU/aq9ANvVY8MuXzyza9sNSAEBjolC7+vGFNrd4g6QeiUxa8AySqWXE/rHp08eWbF/+hh9Nd4gWt3tgwMj05iLJi4+7Te/ZYZXY3Wzyq4TT0Z8H1tRfg29CsOKx00SgrLkB8SVT21veM7x8BWQzA73WApz0oU1sR+KGP6bz0u/qN/QGvzb1WFO/Y/3EqqXXm8eR2xbN0aprO/nRNhPrtvWL3Pd6+g2+YMULV2xrrKv2o+nSDoOOu7jbIaltxjVNT848ZwxYm4uocA/4NPqTmX8GX7gw+Cad+0/DVgA4mRvAmiEYX1rWj1feUy1AsSmQmDHmfHORiqHtBx59SbdDx8p1yDkurHxxirlOn/b5yiHaq1+fanaP/HgJui3t8Xcv06o27w2kNhy9rGqx92tZG5jZd+iNA2Id+gKA3rPDquR5x2RGJPxQ/bOqUzP6G3yRmvknkvtPw/10YIYz0GqGICskaAnFnlXm7YJCQD9+v+f0g/qlN/V4aODI2e5aF8c/Nn362NLq5W8CAOobY5HrnnqIx/gskjpsU6geDYhMWfiUuYzYE1u+fu7pLd8+77BJKZREi9o8PHDUbJPDyXN+P0/va2wuooL8IlA8+luF/lgz/5w6/0w4NQGEnYF0ZqB0SJCBLCnrNnzDrYM42b711sQ1oyaZh/P6l97Su6hdT/uK3WNFfPsq0skWmf7sPaipa5fRTRums8hs9xGqDAB+2dk9MuvltET/S9XL12xoqHE1T10UWZuLzDxnDKIaFQN3aPdLqv4qfFR06M8u84/n/BOFkAAQzQmIlVZUg1b9GZmB0olBzN9PsSlgc1U/fNAbQWzqkYSeHL980SQzzKZ98PMJ2n9/KLXsrpcqAKcu7cVPz9a+XXMoAGxp3L3twsoXr3TYqjTIzUX0ziUb9T6didmKDn93Faq/RRWiiT+szD+DZ9b9EVD/AXd5AIw04KnMVW9EtQBZISB1XeR2Xh3tW29N/GXoTYD/m3rM3fDRA2/vXPUBAKCuoVXkpmfvdfRllaoAbESmPrkADYkiAHhp+0+vPrj5syfka5FHxuYimqYnrx45GRFaCyAQsOrPe89FR3+DZ0Ibf9hB6jkUdyrRdb3J0Wo4AyPGx/w7GiutqI4vmdqROp/xd9Hw8hWm1Ktfms5pQdGw2/kdYKxFo5MnRdaq0a0L6bx62rfa2rjwsiFoE/NlswwGtMiER5/Vvlh1ZOZpXxbosUHTa6QftderyfIzfXOMZvVk+cZ9o39+YCmSetSx3S9pMqoa/VmZf+TfsdKKbSzvPxixf9EQvgonoFBIMDRagF2CC7ceDeYimUFAe+bDi7LJD6jR9aV7w21Te/+nP2gvfXaWTx3JRn2j4ZPyh/yy192M/qpCf4JdzUZxp5LUABlmLYBTJvsmfiE96w8C7VttbXzoz8ehYxtf1srXnvnw4sjfX7kp46T0oO9GS5D1tTT9mbzq5Cn6SQf7YgZo3609JHr5I4usRn6qe4wy8uQP4+gPiCfxSQ8ZPDMgNqKiwfBIpoUAKNLHSss3GFlNGddoAQD4IARETAFuPcwOSEO36YNYJe6rcA0FioejhTzsIjfUKdejv0LyA9ZLfvGm/abLjKiIxxdPLYQL9R9waAKw5gcYnckAnR5MRwQcZQcCnkcFMpqQfMnkuqAp2bI6RBaAfFVOn4Hf5M+q1t07YJX1R5OflfbLI78spAWAlXSJjaiIw8IXQE8VprMDlW4iosofwK2L8fY7JIMSQUD2QaVQUF2fWa2b75x1G6djKsnv8ntbzfijs/7oKb+06m/wjAnZ1bwcOwFFtAA6L4CeKhwbXr7SvMaaKeg6N8BzIcC44IIkSgVBRsUuPqq74pb4TPJzyvKvkh0Sazfj0J3qD2TO+DN4kAY95ZeO+6sa/QGHAoAnZeiIAJ0XQM8RiC8t62Nek04RBsIrBETb5XbHI0EQIFx/J1GVnzgdBvLTYCX9GDzg5vzTcX+e59/JWp6uwoB2k4TodQPpOQLkegFkWFDKFFDhDwBCJwSA5iEIlPk5xE56ZvOn6pT/jXmqP+n1p+f70zn/9Hp/rEk/TuFYAIhoAfS6gbHSii3grBdAOgTpOn3xBwBCQkCzrI/jF1AkCHJFGCjrL1fl55Nf6HH7tIColepPOv7o+f4GT9Ig1/tTOfoDChKBrLQAeqagkReQuibhELTvBOuUQwedwMthLQS4HVKCsAoD5f2SGfWNS0ItOyS/CtWfhJXjz+AJc8afytEfcCkAWFLHaqYgGRYkHYK8pcOUmwJeCAFZk0Ahb0nS+S0QPGub+4wsVP4Qkp+l+lst9UU6/uiwn92MPzf7eLjWAKxmClqFBUmHoDJTIAghYFkn521WLAjS1VKkVEFOL+pkNwQL4ru094HAyJ8+Z6P6k44/0bCfbNIPC56sYycSFiQdguQ8AdMU4EUFnPgDvBYCYiaBf4IgqxkOiUU+3ncO8sQ3Lgs/PpXktwEv28/0+pOqP5nvTzr+RMJ+qqBEAPC0AF5YkJchKBIVsAV3sPBOCKSrs30jrdXYFgVZ84m6T/hxqSa/Q7uf5fXnZfyJhP1UjP6ARxoAYO0QtDMFWAlCbv0BqdM+CAHbem1U2uYuCGyJb0N+6xJUeX/Jb2f3mwk/Iqq/leNPJZQJAJYWwHMIskwBMipgJgip9gekTrsQArImgVtB0FyEge33ESC+rMofIPnT5yi7n0z4Mb3+PNXfyvGnavQHFGsAbkwBMyqg1B+gWggAirUBs4D9y5+TcCMEySL2pYjyEg/LI/KL2P0sr7+fqr8JzzezEDEFyAQhWX9A2IWAmDZAFhLQCsIqEIT6KPglZEd9IDTkT1+zsfvNhJ8gVH8TygWAqClApgmbCUJO/AFC8EoIeCIIBAuGQSBI9UGwo06JHwD5acja/WTCj5nu65fqb8IzDcDOFDDThJ36A6SnDnshBACpF8+5IBAnjieCwXHd8v2X7rZsqFIh+a2cfrJ2v126r1chWU8EAC9D0DQFyAQhGX+Ar0LAI20go3q5Yc5Bx8Anr8zHcYPixR0RX3bU95H8Tux+M+GHp/qrHv0BDzUAK1PATBCS9QfQTkG6TaVCwKIsv265G7IEgSNhECYbQI70jogPuB71U6fUkD99juH0k7X7eQk/Xqj+Jjx1Aqr0B9BOQVeZgl4LAYeCQF4r4NUSGhuAWY1z5UL+2XpNft7CnrHS8tVhtftJ+LKltVN/gJVT0Esh4NokAJy9rGRTyjjsuw3Abd65bHNIfIbK7zX5eU6/MNn9JDwXAG78ATynICkEzDpVCoHUJQXaAOBICJhNMYVBUNq+KKi+uu62k+cnM+pzytMQCffFhpevtHL6hcXuJ+Hb60QvJw5k7ilgLHPcGpx9BQwp2iN9PLx8tWFrpZcWBwCp5cVJcJbXzlpu3KKsfRtq1vDOqiXIpcEZypKaeh3WpFjlB/jkp8N9NPlppx9t9wep+qfb8boBEnZCAEDUeDAlSO8lULEtvmRqZzD2FvBLCKQuKRQEgDJhYNsNFc24Gzwl2nFRmwejPiBPfnpN/1hpxRba7idVfwRIfsAnHwAJEX8A7RSkIwNmeJA0B2CRKCQ8hdiJSeD0Z3LoI2BWZfFR4QLwyDtAfAEXz4LTkVwgf1B2f0Z7vrYGvhZg+AUKoUATANKhwqz2PTEJLMoLQ6FGkDPwZLFQ9So/kLGRB6CI/Cy738/RHwhAA+CFBmmnIB0ZkNEEyOiAam2A60l2OySao2DI1vpTDhXf02LU98Lepyb3SJGf9vhbOf38Jj8QoE/Zyh9A7zMYK62oMRwowpoAufEo4I1fIHXZI40gXU8z0Aw8XSjURt23uI+GlcpPh/pEyU97/INI9rFCoMNNzggBQN5BKHCfI+SCQFCtxcj6ZgTuo9ESyQ+EQAAA2bvkqhQCRpXcCAHggzYgcK8rBCkUvDRZnBLf5l4SPHsfyHD2AR6SH/A+3s9D4AannRAAlSNgJQSMW9OOQAAR40cbAFVCAAivIMhqS2FjfvomfCA+IEZ+amIP0BS+A2zILxLrB4IjPxACAQCoEwJkspAhofuAEgJAKkIAuDQJAHeCQOD+FgVbXqsjPmAb4gMo8pO5/WSSTy6THwiJAADY/gBAnRAwqrP1CwBqtYFUkbwg4MIt8QXqIGE36lOTegAPyA8Ea/dn9CPoDpAQEQLGKTufAOjynvkFTAiSOC8MoIb0AvXQcGrvm+dAmAFWNj9ZPszkB0ImAAB7IUA7Bo3LGT6AWGn5FkNKZzgH09cFTQIgQEEgUVdOQGggD4z4AMfeJ5191Kw+IJvwlg4/IFzkBwJIBLKDxcrC6cVEyBmEZNowOYvQnEqc6anNWFgkI2kIYK81KL0TkWBCkEb8Z1uX0rxbnyDYd6HnQNcpARGVH5mrUJsLeZCL0mSQn1y9ynj/cpL8QIhfKxlNgEwbpmYRAtkzCVPnLEwCQJE2AEiP4kKagYv6PYHkWyS95ZaDt9SK+ICYyk/N6DPONc3qI9N7c5H8QIgFAOBcCBjFmH4BtyYB4FAQAN4LA5ftWcJ12r73pAf4GpsTlb/pXEZef+pcMyA/EHIBAAg5BgE69k84B5vONfkFiHNZUQLj31AJgqbbwjDci8HJxprGjY4gQ3zjX6aXnziXZe9Tzj6zrqbrOUZ+IIQ+ABqmT4C3tiA5ldhcZNT4kbL8Ak3nUisMGT96el42UqrgCgj4BgBnOxUDcGzXa4z/wgDX/XLp5xAhv2nrG79vkvgkyBAfcS7L3ifDfMic0suM84ed/EAOaAAmrJKFqKnEgAOTwK02ALjQCEwoHuBVagzKhY3L6qyEr8yo70TlT9dhMaUXCD7JRwSh7yAJm4xBIDtMmDonaBIY/0apY/8FARAO555qKHjb3BKfd15U5SftfSCtiaaRS+QHckwAAHwhAGT7Bah1BgFOlMAsn77P0AbMSIHpJDSzCAEfBYGJXBQICt8uGeKb2Xymk8/08LNsfeNfppc/fS4zs888x7T3gdwhP5CDAsCElXNQ1CQw/zW1AVa4kC4LAIEKAhJhEgoevUlOiG9ctiB5KrzHSewBJFV+IPzOPh5yrsMkbCIEgI1JIKINWJ2XFQSAh8KAhRCFAWVg51x1SnzeeXPUd6LyA7lLfiDHBQDg3iQwr1H/uhYEQMiEQcghSnpAHfF555uzyk8j9GFAO5gP3yp92AzVGD8qGfZLmGsOmuEec91BM5XYDA0RG5VmhA2B9AYlCRgrE5PhQ6utzOtfuSb9aYkQ+f7kMySerfmszVl7GWE9IL0hJ/n7bULT3nzk710N6p0wyc8L8QHNg/xAM9AASIiYBOa/TrUBIpMw+1pTRiF5TUorAJq3ZiAi7FijvYEEkNoq3twoFtQIToT1sq5BctQHmp/KT6NZfAkSdiYBy0Fo/KtMEJB/OzUPaOSiUJDVbCTUfPJvV8Snj+0cfUDuj/okms0XISHgFwDs7Xs3goB1X8Z1UhgA8gIBCJdQcGLGZC3ZzhjtDdAETl9XRXzy35ZCfqCZCgATPJMAyNQGzEiBaRaYIUNGtADgC4j030RWIfM6db8SYUDDC+GgwlfhgPTpv4k4PvM6KELT3n0ztGeq+6aH32rUB5qXyk+jWX4pEiq1ARtBwKqHd92qjCcCISjYEB6wIb1FGdb1DOKzrjGOW9yoT6LZfjESVkIAUCMIiNRisjz9t4gwoMtlCQQTYRIM3AlT1oQH5Eif/ptI4iHOqSE+0DLID7QQAWBCRBAQTkLA3j9AnssiOpFZSPsKeHXwjqPUMVcomPBCOFiFNI02abID1oSnj9NlSdueWJiDrs9WG6CPRdR9oPkT30SL+JI07HwDQHq/wkIikxDIcgCmJxmlz1F/M0luIwzouljHrHsyYCcgnIBDcBIsUlkRPuMeyqFHl6WJnf6byOAjr6echJSdb5xrcbY+Dy3qy5KQNQusBAF5juMnIO+hz2ccUw5EXnneORKWAsIhmMQhQJM76xzlyGPdY2kGcNR88r4M4mfcmx/1s9DivjANB/4B8m8WqaWdfhbleOV55WSuOwGL4HbX7bQCrkZgUY6lDfA1hDzxucj5VGC3qNtao/FWHQJSL4+ZUgwiPRRk2qmxEhF5DoyUYVYZM+XY5pNgfOzuCeIj3U8zRVfmmRG/RS3jXAPxd4Ln3TfV/ZZMfiCvAWTA1AYAIY0AkAv7OYoAcMrwztnV4xauTQBOPbKRAEtHoN2ID7TsUZ9Ei9cASJAjgp1GQGoFYIxUpFZA7F0gMipmjKCCGoLoaOz2I90Pxggv/P2JNfeZo31GO5m/SwbI3zI/6mci/yAsIKIRANmRA+M0c/QnFibJusa4j3XMu49GED4AnoZA30cfN0UCmhbiYNWZNMrYevSB/IgvgvxDEYCsIDDgxAEoct3uPK8eFXBiArDO2+UG2DoC88RXg/zDkYCoIACEhQEgLxB45WSvO4GdBsC7LkN4+roQ6YE88Z0g/5Acwi58SMJCGGQcE2sUMK9TyFkTgJh7z6tXmPRAPpznBvkH5hIyWgGQKQwonwEgl/GXSyaAZS4AadMbx8KkB/LEd4P8g1MIN8LAgFC4j6Mp2N6nAJYaAGNkt7qP1grypA8A+YfoAWQFgQmGQAAc5AAICghpWBCchFAugAjhTeSJ7x3yD9NjkMIAkBMIgJRQkLnuBtKOQBmyA9kLvOZJ7x3yD9ZHuBUGJjhCgURgAkCW7CbypA8G+YccIFQJBBoCAsIxnBKcRp7w4U",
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
          <span className="v">{ethXof.toLocaleString("en", { maximumFractionDigits: 0 })} XOF</span>
        </div>
        <div className="pdiv" />
        <div className="pi">
          <span className="l">1 sXOF</span>
          <span className="v">${sxofPriceUsd.toFixed(6)}</span>
        </div>
        <div className="pdiv" />
        <div className="pi">
          <span className="l">Fixed parity</span>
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
            <span>ETH/XOF Price — Live</span>
            <span style={{ color: "var(--green)", fontSize: ".6rem" }}>● {priceHistory.length} pts</span>
          </div>
          <div className="dash-value">
            {ethXof.toLocaleString("en", { maximumFractionDigits: 0 })}
            <span style={{ fontSize: ".9rem", color: "var(--text-dim)", marginLeft: 6 }}>XOF</span>
          </div>
          <div className="dash-sub">= 1 ETH via Chainlink EUR/USD × {XOF_EUR_RATE}</div>
          <div className="dash-chart">
            <LiveChart data={priceHistory} color="#00c882" unit="XOF" height={200} />
          </div>
        </div>

        <div className="dash-card">
          <div className="dash-label">
            <span>sXOF Total Supply — Live</span>
            <span style={{ color: "#a78bfa", fontSize: ".6rem" }}>● {supplyHistory.length} pts</span>
          </div>
          <div className="dash-value">
            {totalSupply.toLocaleString("en", { maximumFractionDigits: 0 })}
            <span style={{ fontSize: ".9rem", color: "var(--text-dim)", marginLeft: 6 }}>sXOF</span>
          </div>
          <div className="dash-sub">Tokens in circulation on Sepolia</div>
          <div className="dash-chart">
            <LiveChart data={supplyHistory} color="#a78bfa" unit="sXOF" height={200} />
          </div>
        </div>
      </div>

      <div className="stats-row anim anim-3">
        <div className="stat-card">
          <div className="stat-val">{myBalanceNum.toLocaleString("en", { maximumFractionDigits: 0 })}</div>
          <div className="stat-lbl">My sXOF balance</div>
        </div>
        <div className="stat-card">
          <div className="stat-val">${myBalanceUsd.toFixed(2)}</div>
          <div className="stat-lbl">USD value</div>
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
            {lastUpdate ? new Date(lastUpdate).toLocaleTimeString("en") : "—"}
          </div>
          <div className="stat-lbl">Last refresh</div>
        </div>
      </div>

      <div className="anim anim-4" style={{ display: "flex", alignItems: "center", gap: "1rem", fontSize: ".7rem", fontFamily: "var(--mono)", marginBottom: "1.5rem", flexWrap: "wrap" }}>
        <a href={addrUrl(account)} target="_blank" rel="noopener noreferrer">My wallet ↗</a>
        <a href={addrUrl(ADDRESSES.xof)} target="_blank" rel="noopener noreferrer">sXOF contract ↗</a>
        <a href={addrUrl(ADDRESSES.oracle)} target="_blank" rel="noopener noreferrer">Oracle ↗</a>
        <button onClick={addToMetaMask} className="btn btn-secondary" style={{ fontSize: ".7rem", padding: ".3rem .7rem" }}>
          🦊 Add sXOF to MetaMask
        </button>
      </div>
    </div>
  );
}
