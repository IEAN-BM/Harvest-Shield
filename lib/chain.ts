import { BrowserProvider } from "ethers";
import { SettlementAuthorization, settlementAuthorizationMessage } from "@/lib/settlementAuth";

declare global {
  interface Window { ethereum?: { request: (args: { method: string }) => Promise<string[]> }; }
}

export async function connectDemoWallet() {
  if (!window.ethereum) throw new Error("MetaMask was not detected. Install it or use the simulation-only demo.");
  const provider = new BrowserProvider(window.ethereum as never);
  await provider.send("eth_requestAccounts", []);
  const network = await provider.getNetwork();
  if (network.chainId !== 11155111n) throw new Error("Switch MetaMask to Sepolia to authorize this demo payout.");
  const signer = await provider.getSigner();
  return { provider, signer, address: await signer.getAddress() };
}

export async function authorizeSettlement(
  signer: Awaited<ReturnType<typeof connectDemoWallet>>["signer"],
  input: SettlementAuthorization
) {
  return signer.signMessage(settlementAuthorizationMessage(input));
}
