import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RupeeWise — Loan EMI Calculator",
  description:
    "Estimate your monthly loan EMI, understand total interest, and explore your repayment schedule.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
