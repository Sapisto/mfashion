export const NIGERIAN_STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa",
  "Benue", "Borno", "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti",
  "Enugu", "FCT - Abuja", "Gombe", "Imo", "Jigawa", "Kaduna", "Kano",
  "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos", "Nasarawa", "Niger",
  "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto",
  "Taraba", "Yobe", "Zamfara",
];

/**
 * Delivery fees. Change the numbers here: checkout and the server both use them.
 * Benchmarks (Dec 2026): Nigerian fashion stores charge about ₦1,500–5,000 in
 * Lagos and ₦2,500–10,000 elsewhere; GIG charges roughly ₦6,000–10,000 for a
 * 1–2kg parcel from Lagos to Abuja or Port Harcourt.
 */
export const SHIPPING = {
  lagos: 3000,
  otherStates: 6000,
  /** Orders at or above this subtotal ship free. Set to 0 to turn off. */
  freeOver: 150000,
};

export function getShippingFee(state: string, subtotal = 0): number {
  if (!state) return 0;
  if (SHIPPING.freeOver > 0 && subtotal >= SHIPPING.freeOver) return 0;
  return state.toLowerCase() === "lagos" ? SHIPPING.lagos : SHIPPING.otherStates;
}

/** How much more the customer needs to add for free delivery (0 if already free or off). */
export function amountToFreeShipping(subtotal: number): number {
  if (SHIPPING.freeOver <= 0) return 0;
  return Math.max(0, SHIPPING.freeOver - subtotal);
}
