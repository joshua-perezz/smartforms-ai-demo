// TypeScript interfaces for tax form data structure

export type FilingStatus = "single" | "married_jointly" | "married_separately" | "head_of_household" | "qualifying_widow";

export interface PersonalInfo {
  firstName: string;
  lastName: string;
  ssn: string;
  dateOfBirth: string;
  filingStatus: FilingStatus;
  dependents: Dependent[];
}

export interface Dependent {
  name: string;
  ssn: string;
  relationship: string;
  dateOfBirth: string;
}

export interface W2Income {
  employerName: string;
  employerEIN: string;
  wages: number;
  federalTaxWithheld: number;
  stateTaxWithheld?: number;
  socialSecurityWages?: number;
  medicareWages?: number;
}

export interface Income1099 {
  type: "1099-MISC" | "1099-INT" | "1099-DIV" | "1099-NEC";
  payerName: string;
  payerTIN: string;
  amount: number;
  description?: string;
}

export interface Income {
  w2Income: W2Income[];
  income1099: Income1099[];
  interestIncome: number;
  dividendIncome: number;
  otherIncome: number;
  totalIncome: number;
}

export interface Deduction {
  type: "standard" | "itemized";
  amount: number;
  itemizedDetails?: ItemizedDeduction;
}

export interface ItemizedDeduction {
  medicalExpenses: number;
  stateLocalTaxes: number;
  realEstateTaxes: number;
  mortgageInterest: number;
  charitableContributions: number;
  otherDeductions: number;
  total: number;
}

export interface TaxCredits {
  earnedIncomeCredit: number;
  childTaxCredit: number;
  educationCredits: number;
  otherCredits: number;
  total: number;
}

export interface TaxFormData {
  personalInfo: PersonalInfo;
  income: Income;
  deductions: Deduction;
  credits: TaxCredits;
  estimatedTax: number;
  estimatedRefund: number;
}

export const DEFAULT_FORM_DATA: Partial<TaxFormData> = {
  personalInfo: {
    firstName: "",
    lastName: "",
    ssn: "",
    dateOfBirth: "",
    filingStatus: "single",
    dependents: [],
  },
  income: {
    w2Income: [],
    income1099: [],
    interestIncome: 0,
    dividendIncome: 0,
    otherIncome: 0,
    totalIncome: 0,
  },
  deductions: {
    type: "standard",
    amount: 14600, // 2024 standard deduction for single filer
    itemizedDetails: undefined,
  },
  credits: {
    earnedIncomeCredit: 0,
    childTaxCredit: 0,
    educationCredits: 0,
    otherCredits: 0,
    total: 0,
  },
  estimatedTax: 0,
  estimatedRefund: 0,
};
