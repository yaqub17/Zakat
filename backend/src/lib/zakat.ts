// zakat.ts
// Core Zakat calculation engine with Nisab logic

export type ZakatInputs = {
  assets: Array<{
    type: string;
    value: number;
    isZakatable: boolean;
  }>;
  liabilitiesNow: number; // Immediate debts due now
  nisabType: "Gold" | "Silver";
  nisabGoldPricePerGram: number;
  nisabSilverPricePerGram: number;
};

/**
 * Compute the Nisab threshold based on benchmark type
 * Gold: 87.48 grams (standard minimum for most scholars)
 * Silver: 612.36 grams (standard minimum for most scholars)
 */
export function computeNisab(
  nisabType: "Gold" | "Silver",
  goldPricePerGram: number,
  silverPricePerGram: number
): number {
  const GOLD_NISAB_GRAMS = 87.48;
  const SILVER_NISAB_GRAMS = 612.36;

  if (nisabType === "Gold") {
    return GOLD_NISAB_GRAMS * goldPricePerGram;
  } else {
    return SILVER_NISAB_GRAMS * silverPricePerGram;
  }
}

/**
 * Calculate Zakat obligation
 * Returns zakatable base, nisab threshold, eligibility, and zakat due
 */
export function calculateZakat(inputs: ZakatInputs) {
  // Sum all zakatable assets
  const zakatableTotal = inputs.assets
    .filter((a) => a.isZakatable)
    .reduce((sum, asset) => sum + asset.value, 0);

  // Subtract immediate liabilities (debts due now)
  const zakatableBase = Math.max(zakatableTotal - inputs.liabilitiesNow, 0);

  // Calculate nisab threshold
  const nisabThreshold = computeNisab(
    inputs.nisabType,
    inputs.nisabGoldPricePerGram,
    inputs.nisabSilverPricePerGram
  );

  // Check if wealth meets nisab
  const isEligible = zakatableBase >= nisabThreshold;

  // Calculate zakat at 2.5% if eligible
  const zakatDue = isEligible ? parseFloat((zakatableBase * 0.025).toFixed(2)) : 0;

  return {
    zakatableBase: parseFloat(zakatableBase.toFixed(2)),
    nisabThreshold: parseFloat(nisabThreshold.toFixed(2)),
    isEligible,
    zakatDue,
  };
}
