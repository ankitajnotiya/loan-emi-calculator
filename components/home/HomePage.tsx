"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowDownRight,
  ArrowUpRight,
  Calculator,
  Check,
  ChevronDown,
  CircleHelp,
  Clock3,
  Coins,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Wallet,
} from "lucide-react";
import {
  calculateEmi,
  createAmortizationSchedule,
  DEFAULT_INPUTS,
  MAX_TENURE_MONTHS,
  validateLoanInputs,
  type LoanInputs,
} from "@/lib/emi";

type ViewMode = "classic" | "interactive" | "widget";
type Unit = LoanInputs["unit"];
type FieldName = "amount" | "rate" | "tenure";

const modes: { id: ViewMode; label: string; icon: typeof Calculator }[] = [
  { id: "classic", label: "Classic card", icon: Wallet },
  { id: "interactive", label: "Interactive", icon: SlidersHorizontal },
  { id: "widget", label: "Kendra widget", icon: Sparkles },
];

const planningSteps = [
  {
    icon: Calculator,
    title: "Set your loan details",
    description:
      "Enter the amount, annual rate, and repayment period that fit your plan.",
  },
  {
    icon: SlidersHorizontal,
    title: "Explore what changes",
    description:
      "Adjust your numbers and instantly compare the monthly commitment.",
  },
  {
    icon: Coins,
    title: "See the full picture",
    description:
      "Understand interest, total repayment, and how the balance comes down.",
  },
];

const benefits = [
  {
    icon: Clock3,
    title: "Instant, clear estimates",
    description:
      "See monthly EMI, total interest, and total payable together—no waiting, no sign-up.",
  },
  {
    icon: SlidersHorizontal,
    title: "Easy to compare",
    description:
      "Try a different amount, rate, or tenure and see how your monthly plan shifts.",
  },
  {
    icon: ShieldCheck,
    title: "Private by design",
    description:
      "Your calculations stay in this browser. Your loan details are never sent anywhere.",
  },
];

const faqs = [
  {
    question: "How is my monthly EMI calculated?",
    answer:
      "We use the standard reducing-balance formula with your principal, monthly interest rate, and number of monthly payments. At 0% interest, the principal is divided evenly across the tenure.",
  },
  {
    question: "Does this estimate include lender fees or insurance?",
    answer:
      "No. This estimate covers principal and interest only. Processing fees, insurance, taxes, and lender-specific charges can change your actual repayment.",
  },
  {
    question: "Can I compare monthly and yearly repayment details?",
    answer:
      "Yes. Switch to the Interactive view and choose a monthly or yearly amortization schedule to see principal, interest, and remaining balance over time.",
  },
  {
    question: "Are my loan details stored?",
    answer:
      "No. The calculator runs locally in your browser and does not send or save the values you enter.",
  },
];

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

function formatCurrency(value: number) {
  return currency.format(Number.isFinite(value) ? value : 0);
}

function asNumber(value: string) {
  return Number(value);
}

type FieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  prefix?: string;
  suffix?: string;
  slider?: { min: number; max: number; step: number | "any"; value: number };
  onSliderChange?: (value: string) => void;
  hint?: string;
};

function LoanField({
  id,
  label,
  value,
  onChange,
  error,
  prefix,
  suffix,
  slider,
  onSliderChange,
  hint,
}: FieldProps) {
  const sliderValue = slider
    ? Math.min(slider.max, Math.max(slider.min, slider.value))
    : 0;

  return (
    <div className="field">
      <div className="field-heading">
        <label htmlFor={id} className="field-label">
          {label}
        </label>
        {hint && <span className="field-hint">{hint}</span>}
      </div>
      <div className={`number-input ${error ? "has-error" : ""}`}>
        {prefix && <span className="input-affix">{prefix}</span>}
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          placeholder="0"
        />
        {suffix && <span className="input-suffix">{suffix}</span>}
      </div>
      {error ? (
        <p className="field-error" id={`${id}-error`} role="alert">
          {error}
        </p>
      ) : (
        slider &&
        onSliderChange && (
          <input
            className="range-slider"
            type="range"
            min={slider.min}
            max={slider.max}
            step={slider.step}
            value={sliderValue}
            onChange={(event) => onSliderChange(event.target.value)}
            aria-label={`${label} slider`}
          />
        )
      )}
    </div>
  );
}

type LoanFormProps = {
  inputs: LoanInputs;
  errors: ReturnType<typeof validateLoanInputs>;
  showSliders?: boolean;
  compact?: boolean;
  onFieldChange: (field: FieldName, value: string) => void;
  onUnitChange: (unit: Unit) => void;
};

function LoanForm({
  inputs,
  errors,
  showSliders = false,
  compact = false,
  onFieldChange,
  onUnitChange,
}: LoanFormProps) {
  const amountNumber = asNumber(inputs.amount);
  const rateNumber = asNumber(inputs.rate);
  const tenureNumber = asNumber(inputs.tenure);

  return (
    <div className={`loan-form ${compact ? "loan-form-compact" : ""}`}>
      {compact && (
        <div className="preset-row" aria-label="Quick loan amount presets">
          {[200000, 500000, 1000000].map((amount) => (
            <button
              className={`preset-button ${amountNumber === amount ? "selected" : ""}`}
              type="button"
              key={amount}
              onClick={() => onFieldChange("amount", String(amount))}
            >
              ₹{amount / 100000}L
            </button>
          ))}
        </div>
      )}
      <LoanField
        id={compact ? "widget-amount" : "loan-amount"}
        label="Loan amount"
        value={inputs.amount}
        onChange={(value) => onFieldChange("amount", value)}
        error={errors.amount}
        prefix="₹"
        slider={
          showSliders
            ? {
                min: 0,
                max: Math.max(20000000, Number.isFinite(amountNumber) ? amountNumber : 0),
                step: "any",
                value: amountNumber,
              }
            : undefined
        }
        onSliderChange={(value) => onFieldChange("amount", value)}
        hint={showSliders ? "Slider scales to your amount" : undefined}
      />
      <LoanField
        id={compact ? "widget-rate" : "annual-rate"}
        label="Interest rate"
        value={inputs.rate}
        onChange={(value) => onFieldChange("rate", value)}
        error={errors.rate}
        suffix="% p.a."
        slider={
          showSliders
            ? { min: 0, max: 100, step: "any", value: rateNumber }
            : undefined
        }
        onSliderChange={(value) => onFieldChange("rate", value)}
        hint={showSliders ? "0% – 100%" : undefined}
      />
      <div className="field">
        <div className="field-heading">
          <label htmlFor={compact ? "widget-tenure" : "tenure"} className="field-label">
            Loan tenure
          </label>
          {showSliders && (
            <span className="field-hint">
              Up to {inputs.unit === "years" ? "50 years" : "600 months"}
            </span>
          )}
        </div>
        <div className="tenure-controls">
          <div className={`number-input tenure-input ${errors.tenure ? "has-error" : ""}`}>
            <input
              id={compact ? "widget-tenure" : "tenure"}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={inputs.tenure}
              onChange={(event) => onFieldChange("tenure", event.target.value)}
              aria-invalid={Boolean(errors.tenure)}
              aria-describedby={errors.tenure ? "tenure-error" : undefined}
              placeholder="0"
            />
            <span className="input-suffix">{inputs.unit === "years" ? "years" : "months"}</span>
          </div>
          <div className="unit-toggle" aria-label="Tenure unit">
            <button
              type="button"
              aria-pressed={inputs.unit === "years"}
              className={inputs.unit === "years" ? "active" : ""}
              onClick={() => onUnitChange("years")}
            >
              Yr
            </button>
            <button
              type="button"
              aria-pressed={inputs.unit === "months"}
              className={inputs.unit === "months" ? "active" : ""}
              onClick={() => onUnitChange("months")}
            >
              Mo
            </button>
          </div>
        </div>
        {errors.tenure ? (
          <p className="field-error" id="tenure-error" role="alert">
            {errors.tenure}
          </p>
        ) : (
          showSliders && (
            <input
              className="range-slider"
              type="range"
              min={1}
              max={inputs.unit === "years" ? 50 : MAX_TENURE_MONTHS}
              step={1}
              value={Math.min(
                inputs.unit === "years" ? 50 : MAX_TENURE_MONTHS,
                Math.max(1, tenureNumber || 1),
              )}
              onChange={(event) => onFieldChange("tenure", event.target.value)}
              aria-label="Loan tenure slider"
            />
          )
        )}
      </div>
      {showSliders && (
        <p className="form-note">
          <CircleHelp size={14} />
          Drag a slider or type a value. Both stay in sync.
        </p>
      )}
    </div>
  );
}

function MetricCard({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  icon: typeof Wallet;
  tone: "mint" | "violet";
}) {
  return (
    <article className="metric-card">
      <span className={`metric-icon ${tone}`}>
        <Icon size={17} />
      </span>
      <span className="metric-label">{label}</span>
      <strong className="metric-value">{value}</strong>
    </article>
  );
}

function ModeSwitcher({
  mode,
  onChange,
}: {
  mode: ViewMode;
  onChange: (mode: ViewMode) => void;
}) {
  return (
    <div className="mode-switcher" role="tablist" aria-label="Calculator view">
      {modes.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={mode === id}
          className={`mode-option ${mode === id ? "active" : ""}`}
          onClick={() => onChange(id)}
        >
          <Icon size={16} />
          <span>{label}</span>
        </button>
      ))}
    </div>
  );
}

export default function HomePage() {
  const [mode, setMode] = useState<ViewMode>("classic");
  const [inputs, setInputs] = useState<LoanInputs>(DEFAULT_INPUTS);
  const [scheduleView, setScheduleView] = useState<"yearly" | "monthly">("yearly");
  const errors = useMemo(() => validateLoanInputs(inputs), [inputs]);
  const isValid = Object.keys(errors).length === 0;
  const amount = asNumber(inputs.amount);
  const rate = asNumber(inputs.rate);
  const tenure = asNumber(inputs.tenure);
  const months = tenure * (inputs.unit === "years" ? 12 : 1);
  const emi = isValid ? calculateEmi(amount, rate, months) : 0;
  const totalPayable = isValid ? emi * months : 0;
  const totalInterest = isValid ? Math.max(0, totalPayable - amount) : 0;
  const principalShare = totalPayable > 0 ? (amount / totalPayable) * 100 : 0;
  const schedule = useMemo(
    () =>
      isValid
        ? createAmortizationSchedule(
            amount,
            rate,
            months,
            emi,
          )
        : [],
    [amount, emi, isValid, months, rate],
  );

  const onFieldChange = (field: FieldName, value: string) => {
    setInputs((previous) => ({ ...previous, [field]: value }));
  };

  const onUnitChange = (unit: Unit) => {
    if (unit === inputs.unit) return;
    const current = Number(inputs.tenure);
    if (Number.isInteger(current) && current > 0) {
      const converted =
        unit === "months"
          ? current * 12
          : Math.max(1, Math.round(current / 12));
      setInputs((previous) => ({
        ...previous,
        tenure: String(converted),
        unit,
      }));
      return;
    }
    setInputs((previous) => ({ ...previous, unit }));
  };

  const reset = () => setInputs(DEFAULT_INPUTS);

  const intro = (
    <div className="page-intro">
      <div className="intro-copy">
        <div className="eyebrow">
          <span className="eyebrow-dot" />
          A smarter way to plan
        </div>
        <h1>
          Your next big move,
          <br />
          <span>made clearer.</span>
        </h1>
        <p>
          Know your numbers before you commit. Estimate your monthly EMI and see
          exactly where every rupee goes.
        </p>
        <div className="hero-actions">
          <a className="hero-cta primary" href="#calculator">
            Calculate my EMI
            <ArrowRight size={16} />
          </a>
          <a className="hero-cta secondary" href="#formula">
            How it works
          </a>
        </div>
      </div>
      <div className="intro-visual" aria-hidden="true">
        <div className="visual-grid" />
        <div className="visual-orbit visual-orbit-one" />
        <div className="visual-orbit visual-orbit-two" />
        <div className="visual-coin">
          <span>₹</span>
          <small>RUPEEWISE</small>
        </div>
        <div className="visual-stack">
          <span />
          <span />
          <span />
        </div>
        <div className="visual-floating-card">
          <span className="visual-card-label">
            <span className="visual-live-dot" />
            LIVE ESTIMATE
          </span>
          <strong>{isValid ? formatCurrency(emi) : "—"}</strong>
          <small>monthly EMI · {isValid ? months : "—"} payments</small>
          <div className="visual-bars">
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
        </div>
        <div className="visual-chip">
          <ShieldCheck size={14} />
          Clear numbers. No surprises.
        </div>
      </div>
    </div>
  );

  const inputCard = (showSliders = false) => (
    <section className="panel input-panel">
      <div className="panel-heading">
        <div>
          <span className="section-index">01 / YOUR DETAILS</span>
          <h2>Let&apos;s run the numbers</h2>
        </div>
        <span className="heading-icon">
          <Calculator size={19} />
        </span>
      </div>
      <LoanForm
        inputs={inputs}
        errors={errors}
        showSliders={showSliders}
        onFieldChange={onFieldChange}
        onUnitChange={onUnitChange}
      />
      <button className="reset-button" type="button" onClick={reset}>
        <RotateCcw size={14} />
        Reset to example
      </button>
    </section>
  );

  const emiHero = (compact = false) => (
    <section className={`emi-hero ${compact ? "emi-hero-compact" : ""}`}>
      <div className="emi-glow" />
      <div className="emi-topline">
        <span className="result-label">YOUR MONTHLY EMI</span>
        <span className="result-status">
          <span />
          {isValid ? "Estimate ready" : "Needs your inputs"}
        </span>
      </div>
      <div className="emi-value" aria-live="polite">
        {isValid ? formatCurrency(emi) : "—"}
      </div>
      <p className="emi-caption">
        {isValid
          ? `for ${months.toLocaleString("en-IN")} monthly payments`
          : "Update the highlighted fields to see your estimate."}
      </p>
      {!isValid && (
        <p className="invalid-prompt" role="status">
          Please fix the input errors to calculate your EMI.
        </p>
      )}
      <div className="emi-divider" />
      <div className="emi-quick-stats">
        <div>
          <span>Total interest</span>
          <strong>{isValid ? formatCurrency(totalInterest) : "—"}</strong>
        </div>
        <div>
          <span>Total payable</span>
          <strong>{isValid ? formatCurrency(totalPayable) : "—"}</strong>
        </div>
      </div>
      <div className="result-watermark">
        <Coins size={86} strokeWidth={0.75} />
      </div>
    </section>
  );

  const metrics = (
    <div className="metric-grid">
      <MetricCard
        label="Total interest"
        value={isValid ? formatCurrency(totalInterest) : "—"}
        icon={ArrowUpRight}
        tone="violet"
      />
      <MetricCard
        label="Total payable"
        value={isValid ? formatCurrency(totalPayable) : "—"}
        icon={ArrowDownRight}
        tone="mint"
      />
    </div>
  );

  const breakdown = (
    <section className="panel breakdown-panel">
      <div className="panel-heading">
        <div>
          <span className="section-index">02 / THE BREAKDOWN</span>
          <h2>Where your money goes</h2>
        </div>
        <span className="heading-icon">
          <Coins size={18} />
        </span>
      </div>
      <div className="breakdown-summary">
        <div>
          <span className="legend-dot principal-dot" />
          <span>Principal</span>
          <strong>{isValid ? formatCurrency(amount) : "—"}</strong>
        </div>
        <div>
          <span className="legend-dot interest-dot" />
          <span>Interest</span>
          <strong>{isValid ? formatCurrency(totalInterest) : "—"}</strong>
        </div>
      </div>
      <div
        className="split-bar"
        role="img"
        aria-label={
          isValid
            ? `Principal ${principalShare.toFixed(1)}%, interest ${(100 - principalShare).toFixed(1)}%`
            : "Enter valid loan details to see the breakdown"
        }
      >
        <span style={{ width: `${isValid ? principalShare : 0}%` }} />
      </div>
      <div className="breakdown-footer">
        <span>
          <strong>{isValid ? principalShare.toFixed(0) : "0"}%</strong> goes to
          principal
        </span>
        <span>
          <strong>{isValid ? (100 - principalShare).toFixed(0) : "0"}%</strong>{" "}
          goes to interest
        </span>
      </div>
    </section>
  );

  const yearlySchedule = useMemo(() => {
    const yearly = [];
    for (let index = 0; index < schedule.length; index += 12) {
      const payments = schedule.slice(index, index + 12);
      yearly.push({
        label: `Year ${Math.floor(index / 12) + 1}`,
        payment: payments.reduce((sum, item) => sum + item.payment, 0),
        principal: payments.reduce((sum, item) => sum + item.principal, 0),
        interest: payments.reduce((sum, item) => sum + item.interest, 0),
        balance: payments[payments.length - 1]?.balance ?? 0,
      });
    }
    return yearly;
  }, [schedule]);

  const scheduleRows =
    scheduleView === "monthly"
      ? schedule.map((item) => ({
          label: `Month ${item.month}`,
          payment: item.payment,
          principal: item.principal,
          interest: item.interest,
          balance: item.balance,
        }))
      : yearlySchedule;

  const amortization = (
    <section className="panel schedule-panel">
      <div className="schedule-heading">
        <div>
          <span className="section-index">03 / REPAYMENT PLAN</span>
          <h2>Amortization schedule</h2>
          <p>See how your outstanding balance reduces over time.</p>
        </div>
        <div className="schedule-toggle" aria-label="Schedule view">
          <button
            type="button"
            className={scheduleView === "yearly" ? "active" : ""}
            aria-pressed={scheduleView === "yearly"}
            onClick={() => setScheduleView("yearly")}
          >
            Yearly
          </button>
          <button
            type="button"
            className={scheduleView === "monthly" ? "active" : ""}
            aria-pressed={scheduleView === "monthly"}
            onClick={() => setScheduleView("monthly")}
          >
            Monthly
          </button>
        </div>
      </div>
      <div className="table-scroll">
        <table className="amortization-table">
          <thead>
            <tr>
              <th>{scheduleView === "yearly" ? "Period" : "Payment"}</th>
              <th>{scheduleView === "yearly" ? "Total paid" : "EMI"}</th>
              <th>Principal</th>
              <th>Interest</th>
              <th>Balance</th>
            </tr>
          </thead>
          <tbody>
            {scheduleRows.map((row) => (
              <tr key={row.label}>
                <td>{row.label}</td>
                <td>{formatCurrency(row.payment)}</td>
                <td>{formatCurrency(row.principal)}</td>
                <td>{formatCurrency(row.interest)}</td>
                <td>{formatCurrency(row.balance)}</td>
              </tr>
            ))}
            {!isValid && (
              <tr>
                <td className="empty-schedule" colSpan={5}>
                  Enter valid loan details to preview your schedule.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );

  return (
    <main className="app-shell" id="top">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <header className="topbar">
        <a className="brand" href="/" aria-label="RupeeWise home">
          <span className="brand-mark">
            <span>₹</span>
          </span>
          <span className="brand-name">rupee<span>wise</span></span>
        </a>
        <div className="topbar-meta">
          <span className="live-indicator" />
          <span>Made for smarter money moves</span>
        </div>
        <a className="topbar-link" href="#calculator">
          Calculator <ChevronDown size={14} />
        </a>
      </header>

      <div className="content-wrap">
        {intro}
        <section className="calculator-section" id="calculator" aria-label="Loan EMI calculator">
          <div className="view-toolbar">
            <div className="toolbar-copy">
              <span className="toolbar-title">Choose your view</span>
              <span className="toolbar-subtitle">Same smart calculator, three ways to explore</span>
            </div>
            <ModeSwitcher mode={mode} onChange={setMode} />
          </div>

          {mode === "classic" && (
            <div className="classic-layout">
              {inputCard()}
              <div className="classic-results">
                {emiHero()}
                {metrics}
              </div>
            </div>
          )}

          {mode === "interactive" && (
            <>
              <div className="interactive-layout">
                <section className="panel input-panel interactive-input">
                  <div className="panel-heading">
                    <div>
                      <span className="section-index">01 / TUNE YOUR LOAN</span>
                      <h2>Make it yours</h2>
                    </div>
                    <span className="heading-icon">
                      <SlidersHorizontal size={18} />
                    </span>
                  </div>
                  <LoanForm
                    inputs={inputs}
                    errors={errors}
                    showSliders
                    onFieldChange={onFieldChange}
                    onUnitChange={onUnitChange}
                  />
                  <button className="reset-button" type="button" onClick={reset}>
                    <RotateCcw size={14} />
                    Reset to example
                  </button>
                </section>
                <div className="interactive-results">
                  {emiHero()}
                  {breakdown}
                </div>
              </div>
              {amortization}
            </>
          )}

          {mode === "widget" && (
            <div className="widget-layout">
              <section className="widget-card">
                <div className="widget-heading">
                  <div>
                    <span className="widget-kicker">QUICK EMI ESTIMATE</span>
                    <h2>Your loan, at a glance.</h2>
                  </div>
                  <span className="widget-icon">
                    <Calculator size={18} />
                  </span>
                </div>
                <LoanForm
                  inputs={inputs}
                  errors={errors}
                  compact
                  onFieldChange={onFieldChange}
                  onUnitChange={onUnitChange}
                />
                <div className="widget-result">
                  <span>Monthly EMI</span>
                  <strong aria-live="polite">{isValid ? formatCurrency(emi) : "—"}</strong>
                  <small>
                    {isValid
                      ? `${formatCurrency(totalPayable)} total repayment`
                      : "Fix the highlighted inputs to calculate."}
                  </small>
                </div>
                <div className="widget-bottom">
                  <span>
                    <Check size={14} />
                    No hidden fees
                  </span>
                  <button type="button" onClick={reset} aria-label="Reset to example values">
                    <RotateCcw size={14} />
                    Reset
                  </button>
                </div>
              </section>
              <aside className="widget-aside">
                <span className="aside-orbit">
                  <Wallet size={29} />
                </span>
                <span className="section-index">SMALL WIDGET. BIG CLARITY.</span>
                <h2>Built to fit right into your next conversation.</h2>
                <p>
                  A quick, focused estimate for advisor screens, partner pages,
                  or a first look at what feels comfortable.
                </p>
                <div className="aside-trust">
                  <ShieldCheck size={17} />
                  <span>
                    <strong>Your numbers stay yours.</strong>
                    <small>Calculated instantly in your browser.</small>
                  </span>
                </div>
              </aside>
            </div>
          )}
        </section>

        {mode !== "interactive" && (
          <section className="below-fold">
            <div className="below-copy">
              <span className="section-index">A LITTLE MORE CLARITY</span>
              <h2>Understand the full picture.</h2>
              <p>
                Your EMI is made up of principal and interest. Adjust your loan
                details to see how each part changes.
              </p>
            </div>
            {breakdown}
            <div className="mini-facts">
              <div className="mini-fact">
                <span className="fact-icon">
                  <Clock3 size={17} />
                </span>
                <span>
                  <strong>{isValid ? `${months} months` : "Flexible tenure"}</strong>
                  <small>Repayment period</small>
                </span>
              </div>
              <div className="mini-fact">
                <span className="fact-icon">
                  <Coins size={17} />
                </span>
                <span>
                  <strong>{isValid ? formatCurrency(amount) : "Your loan amount"}</strong>
                  <small>Principal borrowed</small>
                </span>
              </div>
            </div>
          </section>
        )}

        <section className="formula-note" id="formula">
          <span className="formula-icon">
            <Sparkles size={16} />
          </span>
          <p>
            <strong>How we calculate:</strong> EMI = P × r × (1 + r)<sup>n</sup> ÷
            [(1 + r)<sup>n</sup> − 1]. For 0% interest, EMI = P ÷ n.
            <span> Estimates are indicative and actual lender terms may vary.</span>
          </p>
        </section>

        <section className="steps-section" id="how-it-works">
          <div className="section-lead">
            <span className="section-index">A CLEARER WAY TO PLAN</span>
            <h2>
              From “what if?” to <span>what&apos;s next.</span>
            </h2>
            <p>Three simple steps to understand your loan before you commit.</p>
          </div>
          <div className="steps-grid">
            {planningSteps.map(({ icon: Icon, title, description }, index) => (
              <article className="step-card" key={title}>
                <div className="step-card-top">
                  <span className="step-number">0{index + 1}</span>
                  <span className="step-icon">
                    <Icon size={19} />
                  </span>
                </div>
                <h3>{title}</h3>
                <p>{description}</p>
                <span className="step-decoration" aria-hidden="true">
                  {index === 0 ? "01" : index === 1 ? "02" : "03"}
                </span>
              </article>
            ))}
          </div>
        </section>

        <section className="benefits-section" id="benefits">
          <div className="benefits-heading">
            <div className="section-lead">
              <span className="section-index">MADE FOR REAL-LIFE DECISIONS</span>
              <h2>More than just a monthly number.</h2>
              <p>
                A useful estimate should make your next decision feel simpler.
              </p>
            </div>
            <a className="text-link" href="#calculator">
              Try the calculator <ArrowRight size={15} />
            </a>
          </div>
          <div className="benefits-grid">
            {benefits.map(({ icon: Icon, title, description }, index) => (
              <article className="benefit-card" key={title}>
                <span className={`benefit-icon benefit-icon-${index + 1}`}>
                  <Icon size={19} />
                </span>
                <h3>{title}</h3>
                <p>{description}</p>
                <span className="benefit-index">0{index + 1} / 03</span>
              </article>
            ))}
          </div>
        </section>

        <section className="faq-section" id="faq">
          <div className="faq-intro">
            <span className="section-index">GOOD TO KNOW</span>
            <h2>Questions, answered.</h2>
            <p>
              A few details to help you use your estimate with confidence.
            </p>
            <a className="text-link" href="#formula">
              See the EMI formula <ArrowRight size={15} />
            </a>
          </div>
          <div className="faq-list">
            {faqs.map(({ question, answer }) => (
              <details className="faq-item" key={question}>
                <summary>
                  {question}
                  <span aria-hidden="true">+</span>
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="footer-cta">
          <div className="footer-cta-orb" aria-hidden="true" />
          <div>
            <span className="section-index">YOUR NEXT STEP STARTS HERE</span>
            <h2>Make your next move with clarity.</h2>
            <p>Adjust your numbers. Find a monthly plan that feels right.</p>
          </div>
          <a className="hero-cta primary" href="#calculator">
            Calculate your EMI <ArrowRight size={16} />
          </a>
        </section>
      </div>

      <footer className="footer">
        <div className="footer-main">
          <div className="footer-brand-block">
            <a className="brand footer-brand" href="/" aria-label="RupeeWise home">
              <span className="brand-mark">
                <span>₹</span>
              </span>
              <span className="brand-name">rupee<span>wise</span></span>
            </a>
            <p>Make every rupee move with purpose.</p>
            <span className="footer-privacy">
              <ShieldCheck size={14} />
              Private, instant, and always free
            </span>
          </div>
          <nav className="footer-column" aria-label="Explore">
            <h3>Explore</h3>
            <a href="#calculator">EMI calculator</a>
            <a href="#how-it-works">How it works</a>
            <a href="#benefits">Why RupeeWise</a>
          </nav>
          <nav className="footer-column" aria-label="Learn">
            <h3>Learn</h3>
            <a href="#formula">EMI formula</a>
            <a href="#faq">Common questions</a>
            <a href="#calculator">Try a new estimate</a>
          </nav>
          <div className="footer-disclaimer">
            <span>PLEASE NOTE</span>
            <p>
              Estimates are for guidance only. Actual loan terms and charges
              vary by lender.
            </p>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 RupeeWise. Built for confident planning.</span>
          <a href="#top">Back to top ↑</a>
        </div>
      </footer>
    </main>
  );
}
