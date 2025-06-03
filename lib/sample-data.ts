import { TaxFormData } from "./form-data";

export const SAMPLE_TAX_FORM_1040: TaxFormData = {
  personalInfo: {
    firstName: "Jordan",
    lastName: "Reed",
    ssn: "123-45-6789",
    dateOfBirth: "1990-06-14",
    filingStatus: "single",
    dependents: [],
  },
  income: {
    w2Income: [
      {
        employerName: "Northwind Analytics LLC",
        employerEIN: "12-3456789",
        wages: 75000,
        federalTaxWithheld: 10250,
      },
    ],
    income1099: [
      {
        type: "1099-NEC",
        payerName: "BlueSky Design Co.",
        payerTIN: "98-7654321",
        amount: 8200,
        description: "Freelance product design contract work",
      },
    ],
    interestIncome: 145.5,
    dividendIncome: 220.75,
    otherIncome: 0,
    totalIncome: 83566.25,
  },
  deductions: {
    type: "standard",
    amount: 14600,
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

