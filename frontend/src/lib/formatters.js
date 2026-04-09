const INR_RATE = 83;

export function formatPriceInINR(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value * INR_RATE);
}
