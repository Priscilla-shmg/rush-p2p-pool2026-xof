import { ethers } from "ethers";

export const ADDRESSES = {
  oracle: "0xC326014DaB5BAD937F4B2Ed60B37c3919dD306f9",
  xof: "0x0fF40E4E9BF9E4C39Da4445352C569Bf24D3F0C9",
};

export const ORACLE_ABI = [
  "function getRawPrice() view returns (int256)",
  "function getFeedDecimals() view returns (uint8)",
  "function getAssetPriceInXof() view returns (uint256)",
  "function getAssetPriceInXofNormalized() view returns (uint256)",
  "function EUR_TO_XOF() view returns (uint256)",
  "function EUR_TO_XOF_DECIMALS() view returns (uint256)",
  "function priceFeed() view returns (address)",
];

export const XOF_ABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address) view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function mint(address to, uint256 amount)",
  "function burn(address from, uint256 amount)",
  "function oracle() view returns (address)",
  "function PRICE_DECIMAL() view returns (uint256)",
];

export function getOracle(p) {
  return new ethers.Contract(ADDRESSES.oracle, ORACLE_ABI, p);
}

export function getXof(p) {
  return new ethers.Contract(ADDRESSES.xof, XOF_ABI, p);
}
