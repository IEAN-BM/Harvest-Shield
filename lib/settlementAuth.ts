import type { DemoSeason } from "@/lib/demo";

export type SettlementAuthorization = {
  season: DemoSeason;
  farmerWallet: string;
  email: string;
  priceFloor: number;
  quantity: number;
  weatherTrigger: number;
  weatherBenefit: number;
  maxPayout: number;
  issuedAt: number;
};

export function settlementAuthorizationMessage(input: SettlementAuthorization) {
  return `HarvestShield demo settlement authorization\n${JSON.stringify(input)}`;
}
