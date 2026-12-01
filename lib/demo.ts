export type DemoSeason = "2024" | "2025";

export const demoSeries = {
  "2024": {
    label: "2024 historical-season replay",
    rainExpected: [650, 650, 650, 650],
    rainObserved: [510, 460, 380, 690],
    modalPrices: [1200, 1000, 1400, 900]
  },
  "2025": {
    label: "2025 historical-season replay",
    rainExpected: [650, 650, 650, 650],
    rainObserved: [620, 600, 500, 640],
    modalPrices: [1300, 900, 1450, 1200]
  }
} as const;

export type ScenarioInput = {
  season: DemoSeason;
  priceFloor: number;
  coveredQuantity: number;
  weatherTrigger: number;
  weatherBenefit: number;
  maxPayout: number;
};

export function calculateSettlement(input: ScenarioInput) {
  const s = demoSeries[input.season];
  const rainfallDeficit = s.rainExpected.reduce((sum, expected, i) =>
    sum + Math.max(expected - s.rainObserved[i], 0), 0);
  const expectedTotal = s.rainExpected.reduce((sum, value) => sum + value, 0);
  const weatherStress = Math.round((rainfallDeficit / expectedTotal) * 10_000);
  const priceShortfallPerUnit = Math.round(
    s.modalPrices.reduce((sum, price) => sum + Math.max(input.priceFloor - price, 0), 0) / s.modalPrices.length
  );
  const weatherPayout = weatherStress >= input.weatherTrigger ? input.weatherBenefit : 0;
  const pricePayout = priceShortfallPerUnit * input.coveredQuantity;
  const gross = weatherPayout + pricePayout;
  const amountDue = Math.min(gross, input.maxPayout);
  return { weatherStress, priceShortfallPerUnit, weatherPayout, pricePayout, gross, amountDue, rainfallDeficit, expectedTotal };
}

export const seasonTimestamps: Record<DemoSeason, { start: number; end: number }> = {
  "2024": { start: 1704067200, end: 1735689600 },
  "2025": { start: 1735689600, end: 1767225600 }
};
