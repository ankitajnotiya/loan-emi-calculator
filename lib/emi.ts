export type LoanInputs = {
  amount: string;
  rate: string;
  tenure: string;
  unit: "months" | "years";
};

export type LoanErrors = Partial<Record<"amount" | "rate" | "tenure", string>>;

export const DEFAULT_INPUTS: LoanInputs = {
  amount: "2500000",
  rate: "8.5",
  tenure: "20",
  unit: "years",
};

export const MAX_RATE = 100;
export const MAX_TENURE_MONTHS = 600;

export function validateLoanInputs(inputs: LoanInputs): LoanErrors {
  const errors: LoanErrors = {};
  const amount = inputs.amount.trim();
  const rate = inputs.rate.trim();
  const tenure = inputs.tenure.trim();

  if (!amount) {
    errors.amount = "Enter a loan amount.";
  } else if (!Number.isFinite(Number(amount))) {
    errors.amount = "Enter a valid number.";
  } else if (Number(amount) <= 0) {
    errors.amount = "Loan amount must be greater than ₹0.";
  }

  if (!rate) {
    errors.rate = "Enter an annual interest rate.";
  } else if (!Number.isFinite(Number(rate))) {
    errors.rate = "Enter a valid number.";
  } else if (Number(rate) < 0 || Number(rate) > MAX_RATE) {
    errors.rate = `Rate must be between 0% and ${MAX_RATE}%.`;
  }

  if (!tenure) {
    errors.tenure = "Enter a loan tenure.";
  } else if (!Number.isFinite(Number(tenure))) {
    errors.tenure = "Enter a valid number.";
  } else if (!Number.isInteger(Number(tenure))) {
    errors.tenure = "Tenure must be a whole number.";
  } else if (Number(tenure) <= 0) {
    errors.tenure = "Tenure must be at least 1.";
  } else if (
    Number(tenure) * (inputs.unit === "years" ? 12 : 1) >
    MAX_TENURE_MONTHS
  ) {
    errors.tenure = "Tenure can be up to 600 months (50 years).";
  }

  return errors;
}

export function calculateEmi(
  principal: number,
  annualRate: number,
  months: number,
): number {
  const monthlyRate = annualRate / 12 / 100;
  if (monthlyRate === 0) return principal / months;

  const growth = (1 + monthlyRate) ** months;
  return (principal * monthlyRate * growth) / (growth - 1);
}

export type AmortizationMonth = {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  balance: number;
};

export function createAmortizationSchedule(
  principal: number,
  annualRate: number,
  months: number,
  emi: number,
): AmortizationMonth[] {
  const monthlyRate = annualRate / 12 / 100;
  let balance = principal;

  return Array.from({ length: months }, (_, index) => {
    const interest = balance * monthlyRate;
    const principalPaid =
      index === months - 1 ? balance : Math.min(balance, emi - interest);
    balance = Math.max(0, balance - principalPaid);

    return {
      month: index + 1,
      payment: principalPaid + interest,
      principal: principalPaid,
      interest,
      balance,
    };
  });
}
