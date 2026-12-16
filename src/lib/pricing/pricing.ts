export interface PricingRule {
  baseFare: number;
  pricePerKm: number;
  minimumPrice: number;
  nightSurchargePercent: number;
}

export const defaultPricingRule: PricingRule = {
  baseFare: 1500,
  pricePerKm: 800,
  minimumPrice: 3000,
  nightSurchargePercent: 20,
};

export function calculateRidePrice(
  distanceKm: number,
  rule: PricingRule = defaultPricingRule,
  isNight = false,
) {
  const subtotal = rule.baseFare + distanceKm * rule.pricePerKm;
  const surcharge = isNight ? subtotal * (rule.nightSurchargePercent / 100) : 0;
  return Math.max(rule.minimumPrice, Math.round(subtotal + surcharge));
}

export function formatCurrency(amount: number) {
  return `${amount.toLocaleString("fr-CD")} FC`;
}
