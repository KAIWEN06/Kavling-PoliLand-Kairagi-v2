// Disalin dari mobile: services/payment/paymentCalculator.ts dan Finance/paymentService.ts.
export const NOTARY_FEE = 250_000
export const DEFAULT_SPK_BOOKING_FEE = 1_000_000

export function estimateInstallment(price: number, downPayment: number, months: number, marginPercent: number) {
  const principal = price - downPayment
  const margin = Math.round((principal * Math.max(0, marginPercent || 0)) / 100)
  const total = principal + margin
  return { principal, margin, total, monthly: Math.floor(total / months) }
}
