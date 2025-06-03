import { z } from "zod";

// SSN validation (XXX-XX-XXXX format)
const ssnSchema = z
  .string()
  .regex(/^\d{3}-\d{2}-\d{4}$/, "SSN must be in format XXX-XX-XXXX");

// Date validation (YYYY-MM-DD format)
const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in format YYYY-MM-DD");

// Personal Information Schema
export const personalInfoSchema = z.object({
  firstName: z.string().min(1, "First name is required").max(50),
  lastName: z.string().min(1, "Last name is required").max(50),
  ssn: ssnSchema,
  dateOfBirth: dateSchema,
  filingStatus: z.enum(["single", "married_jointly", "married_separately", "head_of_household", "qualifying_widow"]),
  dependents: z.array(
    z.object({
      name: z.string().min(1, "Dependent name is required"),
      ssn: ssnSchema,
      relationship: z.string().min(1, "Relationship is required"),
      dateOfBirth: dateSchema,
    })
  ).optional().default([]),
});

// W-2 Income Schema
export const w2IncomeSchema = z.object({
  employerName: z.string().min(1, "Employer name is required"),
  employerEIN: z.string().regex(/^\d{2}-\d{7}$/, "EIN must be in format XX-XXXXXXX"),
  wages: z.number().min(0, "Wages must be non-negative"),
  federalTaxWithheld: z.number().min(0, "Federal tax withheld must be non-negative"),
  stateTaxWithheld: z.number().min(0).optional(),
  socialSecurityWages: z.number().min(0).optional(),
  medicareWages: z.number().min(0).optional(),
});

// 1099 Income Schema
export const income1099Schema = z.object({
  type: z.enum(["1099-MISC", "1099-INT", "1099-DIV", "1099-NEC"]),
  payerName: z.string().min(1, "Payer name is required"),
  payerTIN: z.string().min(1, "Payer TIN is required"),
  amount: z.number().min(0, "Amount must be non-negative"),
  description: z.string().optional(),
});

// Income Schema
export const incomeSchema = z.object({
  w2Income: z.array(w2IncomeSchema).default([]),
  income1099: z.array(income1099Schema).default([]),
  interestIncome: z.number().min(0, "Interest income must be non-negative").default(0),
  dividendIncome: z.number().min(0, "Dividend income must be non-negative").default(0),
  otherIncome: z.number().min(0, "Other income must be non-negative").default(0),
  totalIncome: z.number().min(0).default(0),
});

// Itemized Deduction Schema
export const itemizedDeductionSchema = z.object({
  medicalExpenses: z.number().min(0).default(0),
  stateLocalTaxes: z.number().min(0).default(0),
  realEstateTaxes: z.number().min(0).default(0),
  mortgageInterest: z.number().min(0).default(0),
  charitableContributions: z.number().min(0).default(0),
  otherDeductions: z.number().min(0).default(0),
  total: z.number().min(0).default(0),
});

// Deduction Schema
export const deductionSchema = z.object({
  type: z.enum(["standard", "itemized"]),
  amount: z.number().min(0),
  itemizedDetails: itemizedDeductionSchema.optional(),
});

// Tax Credits Schema
export const taxCreditsSchema = z.object({
  earnedIncomeCredit: z.number().min(0).default(0),
  childTaxCredit: z.number().min(0).default(0),
  educationCredits: z.number().min(0).default(0),
  otherCredits: z.number().min(0).default(0),
  total: z.number().min(0).default(0),
});

// Complete Tax Form Schema
export const taxFormSchema = z.object({
  personalInfo: personalInfoSchema,
  income: incomeSchema,
  deductions: deductionSchema,
  credits: taxCreditsSchema,
  estimatedTax: z.number().default(0),
  estimatedRefund: z.number().default(0),
});

export type TaxFormSchema = z.infer<typeof taxFormSchema>;
