# RupeeWise EMI Calculator

A responsive, single-page loan EMI calculator built with Next.js, React, TypeScript, and modern CSS. It offers three views of the same calculator: a classic card layout, an interactive slider and amortization view, and a compact preset-driven widget.

## Live Demo

- **Live URL:** [RupeeWise EMI Calculator](https://credit-samadhaan-emi-calculator.netlify.app/)

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Create a production build with `npm run build`, then serve it with `npm start`.

## Calculator formula

For principal `P`, monthly interest rate `r = annual rate / 12 / 100`, and number of monthly payments `n`:

```text
EMI = P × r × (1 + r)^n / ((1 + r)^n - 1)
```

When the interest rate is 0%, the calculator uses `EMI = P / n`. Total payable is `EMI × n`; total interest is total payable minus the principal. The amortization schedule applies the monthly reducing-balance method and shows each payment split into principal and interest.

## Validation

- Loan amount must be a finite number greater than zero.
- Annual interest rate must be a finite number from 0% to 100%, inclusive.
- Tenure must be a positive whole number. Month/year switching converts the entered duration; month-based tenure is capped at 600 months (50 years).
- Invalid fields show an inline message, and the EMI/result values remain unavailable until all inputs are valid.

## Views

- **Classic card:** loan inputs alongside an EMI summary and total-interest / total-payable cards.
- **Interactive:** inputs synced with range sliders, a principal-vs-interest bar, and a monthly or yearly amortization table.
- **Kendra widget:** compact advisor-style calculator with ₹2L, ₹5L, and ₹10L presets.

All calculations run in the browser. Results are estimates; actual lender terms may vary.
