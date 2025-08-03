export function formatCurrency(amount: string | number): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return `₹${num.toLocaleString('en-IN', { 
    minimumFractionDigits: 2,
    maximumFractionDigits: 2 
  })}`;
}

export function parseCurrencyInput(value: string): string {
  // Remove currency symbols and parse as float
  const cleaned = value.replace(/[₹,]/g, '');
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? '0' : parsed.toString();
}
