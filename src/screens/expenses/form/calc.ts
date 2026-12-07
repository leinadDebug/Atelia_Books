import { MILEAGE_RATE, TAX_RATES, type ExpenseForm } from "../../../data/expenses";
import { num, round2 } from "./ui";

export function singleTotals(f: ExpenseForm) {
  const amount = num(f.amount);
  const rate = f.taxMethod === "exempt" ? 0 : (TAX_RATES.find((r) => r.id === f.taxRate)?.rate ?? 0);
  let net = amount;
  let tax = 0;
  let total = amount;
  if (f.taxMethod === "exclusive") {
    tax = round2(amount * rate);
    total = round2(amount + tax);
  } else if (f.taxMethod === "inclusive") {
    net = round2(amount / (1 + rate));
    tax = round2(amount - net);
  }
  const markup = num(f.markup);
  const clientAmount = f.billable ? round2(net * (1 + markup / 100)) : 0;
  const margin = f.billable && clientAmount > 0 ? ((clientAmount - net) / clientAmount) * 100 : 0;
  return { amount, rate, net, tax, total, clientAmount, margin };
}

export function mileageTotals(f: ExpenseForm) {
  const miles = Math.max(0, num(f.odoEnd) - num(f.odoStart));
  return { miles, payout: round2(miles * MILEAGE_RATE) };
}
