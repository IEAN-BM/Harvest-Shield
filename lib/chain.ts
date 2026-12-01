import { BrowserProvider, Contract, Interface, keccak256, toUtf8Bytes } from "ethers";

declare global {
  interface Window { ethereum?: { request: (args: { method: string }) => Promise<string[]> }; }
}

export const settlementAbi = [
  "function admin() view returns (address)",
  "function oracle() view returns (address)",
  "function nextPolicyId() view returns (uint256)",
  "function createPolicy(bytes32,uint64,uint64,uint256,uint256,uint256,uint256,uint256) returns (uint256)",
  "function settleSeason(uint256,uint256,uint256)",
  "function getSettlement(uint256) view returns (bool,uint256,uint256,uint256)",
  "event PolicyCreated(uint256 indexed policyId,bytes32 indexed seasonRef,uint64 seasonStart,uint64 seasonEnd)",
  "event SeasonSettled(uint256 indexed policyId,uint256 cumulativeWeatherStress,uint256 cumulativePriceShortfallPerUnit,uint256 weatherPayout,uint256 pricePayout,uint256 amountDue)"
];

export async function connectDemoWallet() {
  if (!window.ethereum) throw new Error("MetaMask was not detected. Install it or use the simulation-only demo.");
  const provider = new BrowserProvider(window.ethereum as never);
  await provider.send("eth_requestAccounts", []);
  const signer = await provider.getSigner();
  return { provider, signer, address: await signer.getAddress() };
}

export async function recordSettlement(params: {
  address: string; signer: Awaited<ReturnType<typeof connectDemoWallet>>["signer"];
  season: "2024" | "2025"; start: number; end: number; priceFloor: number; quantity: number;
  weatherTrigger: number; weatherBenefit: number; maxPayout: number;
  weatherStress: number; priceShortfallPerUnit: number;
}) {
  const contract = new Contract(params.address, settlementAbi, params.signer);
  const admin = (await contract.admin()) as string;
  const oracle = (await contract.oracle()) as string;
  const signerAddress = await params.signer.getAddress();
  if (admin.toLowerCase() !== signerAddress.toLowerCase()) {
    throw new Error("Connected wallet is not the contract admin. Use the dedicated deployment wallet for this demo.");
  }
  if (oracle.toLowerCase() !== signerAddress.toLowerCase()) {
    throw new Error("Connected wallet is not the configured oracle. The MVP uses the deployment wallet for both roles.");
  }
  const policyId = await contract.nextPolicyId();
  const ref = keccak256(toUtf8Bytes(`KOLAR_TOMATO_${params.season}_DEMO`));
  const created = await contract.createPolicy(
    ref, params.start, params.end, params.priceFloor, params.quantity,
    params.weatherTrigger, params.weatherBenefit, params.maxPayout
  );
  await created.wait();
  const settled = await contract.settleSeason(
    policyId, params.weatherStress, params.priceShortfallPerUnit
  );
  const receipt = await settled.wait();
  const record = await contract.getSettlement(policyId);
  return {
    policyId: policyId.toString(),
    txHash: receipt?.hash ?? settled.hash,
    amountDue: record[3].toString()
  };
}

export function contractAddress() {
  return process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "";
}
