export function money(currency: string, amount: number) {
  return currency + amount.toFixed(2);
}
