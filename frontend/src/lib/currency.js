// Indian Rupee currency formatter (uses Indian numbering: lakhs/crores)
const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const inrFormatter2 = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const formatINR = (n) => {
  if (n == null || isNaN(n)) return "₹0";
  return inrFormatter.format(Math.round(n));
};

export const formatINR2 = (n) => {
  if (n == null || isNaN(n)) return "₹0.00";
  return inrFormatter2.format(n);
};

export const CURRENCY = "INR";
export const CURRENCY_SYMBOL = "₹";
