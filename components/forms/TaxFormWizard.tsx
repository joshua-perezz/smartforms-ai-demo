"use client";

import { useMemo, useState, useCallback, useEffect, useRef } from "react";
import { TaxFormData, DEFAULT_FORM_DATA } from "@/lib/form-data";
import { FormStepper } from "./FormStepper";
import { PersonalInfoStep } from "./steps/PersonalInfoStep";
import { IncomeStep } from "./steps/IncomeStep";
import { DeductionsStep } from "./steps/DeductionsStep";
import { ReviewStep } from "./steps/ReviewStep";
import { ExportStep } from "./steps/ExportStep";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CopilotPopup } from "@copilotkit/react-ui";
import { useCopilotAction, useCopilotReadable } from "@copilotkit/react-core";
import { getSystemPrompt } from "@/lib/prompts";
import { SAMPLE_TAX_FORM_1040 } from "@/lib/sample-data";

const STEP_NAMES = [
  "Personal Info",
  "Income",
  "Deductions",
  "Review",
  "Export",
];

export function TaxFormWizard() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<Partial<TaxFormData>>(DEFAULT_FORM_DATA);

  const updateFormData = useCallback((section: keyof TaxFormData, data: any) => {
    setFormData((prev) => ({
      ...prev,
      [section]: { ...prev[section], ...data },
    }));
  }, []);

  const goToStep = useCallback((step: number) => {
    if (step >= 1 && step <= 5) {
      setCurrentStep(step);
    }
  }, []);

  const nextStep = useCallback(() => {
    if (currentStep < 5) {
      setCurrentStep(currentStep + 1);
    }
  }, [currentStep]);

  const prevStep = useCallback(() => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  }, [currentStep]);

  const calculateTotals = useCallback(() => {
    // Calculate total income
    const w2Total = (formData.income?.w2Income || []).reduce(
      (sum, w2) => sum + (w2.wages || 0),
      0
    );
    const income1099Total = (formData.income?.income1099 || []).reduce(
      (sum, income) => sum + (income.amount || 0),
      0
    );
    const totalIncome =
      w2Total +
      income1099Total +
      (formData.income?.interestIncome || 0) +
      (formData.income?.dividendIncome || 0) +
      (formData.income?.otherIncome || 0);

    // Calculate estimated tax (simplified - 22% bracket for demo)
    const taxableIncome = Math.max(0, totalIncome - (formData.deductions?.amount || 0));
    const estimatedTax = taxableIncome * 0.22;
    const totalWithheld = (formData.income?.w2Income || []).reduce(
      (sum, w2) => sum + (w2.federalTaxWithheld || 0),
      0
    );
    const estimatedRefund = Math.max(0, totalWithheld - estimatedTax + (formData.credits?.total || 0));

    updateFormData("income", { totalIncome });
    setFormData((prev) => ({
      ...prev,
      estimatedTax,
      estimatedRefund,
    }));
  }, [formData, updateFormData]);

  const systemPrompt = useMemo(() => getSystemPrompt(formData, currentStep), [formData, currentStep]);

  // Debounce formData updates to prevent excessive CopilotKit API calls
  const [debouncedFormData, setDebouncedFormData] = useState(formData);
  const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastFormDataStringRef = useRef<string>("");

  useEffect(() => {
    // Serialize formData to check if it actually changed
    const formDataString = JSON.stringify(formData);
    
    // Skip if data hasn't actually changed
    if (formDataString === lastFormDataStringRef.current) {
      return;
    }
    
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }
    
    debounceTimeoutRef.current = setTimeout(() => {
      // Double-check the data is still different before updating
      const currentString = JSON.stringify(formData);
      if (currentString !== lastFormDataStringRef.current) {
        setDebouncedFormData(formData);
        lastFormDataStringRef.current = currentString;
      }
    }, 3000); // Increased to 3000ms (3 seconds) debounce to reduce API calls

    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, [formData]);

  useCopilotReadable(
    {
      description: "SmartForms AI tax form state (all sections)",
      value: { currentStep, formData: debouncedFormData },
    },
    [currentStep, debouncedFormData],
  );

  useCopilotAction(
    {
      name: "setCurrentStep",
      description: "Navigate to a specific step in the tax form wizard (1-5)",
      parameters: [
        { name: "step", type: "number", required: true, description: "Step number 1-5" },
      ],
      handler: async ({ step }) => {
        if (typeof step === "number" && step >= 1 && step <= 5) {
          setCurrentStep(step);
        }
      },
    },
    [],
  );

  useCopilotAction(
    {
      name: "updatePersonalInfo",
      description: "Fill in personal information when the user provides their name, SSN, date of birth, or filing status",
      parameters: [
        { name: "firstName", type: "string", required: false, description: "First name" },
        { name: "lastName", type: "string", required: false, description: "Last name" },
        { name: "ssn", type: "string", required: false, description: "Social Security Number in format XXX-XX-XXXX" },
        { name: "dateOfBirth", type: "string", required: false, description: "Date of birth in format YYYY-MM-DD" },
        {
          name: "filingStatus",
          type: "string",
          required: false,
          description:
            "Filing status: single, married_jointly, married_separately, head_of_household, or qualifying_widow",
        },
      ],
      handler: async (args) => {
        updateFormData("personalInfo", args);
      },
    },
    [updateFormData],
  );

  useCopilotAction(
    {
      name: "addW2Income",
      description: "Add a W-2 income entry",
      parameters: [
        { name: "employerName", type: "string", required: true },
        { name: "employerEIN", type: "string", required: true, description: "Format: XX-XXXXXXX" },
        { name: "wages", type: "number", required: true },
        { name: "federalTaxWithheld", type: "number", required: true },
      ],
      handler: async (entry) => {
        setFormData((prev) => {
          const current = prev.income?.w2Income || [];
          const next = [...current, entry];
          return {
            ...prev,
            income: {
              ...(prev.income || {}),
              w2Income: next,
            },
          };
        });
      },
    },
    [],
  );

  useCopilotAction(
    {
      name: "add1099Income",
      description: "Add a 1099 income entry",
      parameters: [
        { name: "type", type: "string", required: true, description: "1099-MISC, 1099-INT, 1099-DIV, 1099-NEC" },
        { name: "payerName", type: "string", required: true },
        { name: "payerTIN", type: "string", required: true },
        { name: "amount", type: "number", required: true },
        { name: "description", type: "string", required: false },
      ],
      handler: async (entry) => {
        setFormData((prev) => {
          const current = prev.income?.income1099 || [];
          const next = [...current, entry];
          return {
            ...prev,
            income: {
              ...(prev.income || {}),
              income1099: next,
            },
          };
        });
      },
    },
    [],
  );

  useCopilotAction(
    {
      name: "setOtherIncomeTotals",
      description: "Set interest, dividend, and other income values",
      parameters: [
        { name: "interestIncome", type: "number", required: false },
        { name: "dividendIncome", type: "number", required: false },
        { name: "otherIncome", type: "number", required: false },
      ],
      handler: async (values) => {
        updateFormData("income", values);
        calculateTotals();
      },
    },
    [updateFormData, calculateTotals],
  );

  useCopilotAction(
    {
      name: "setDeductions",
      description: "Set deduction type and amount (standard or itemized total)",
      parameters: [
        { name: "type", type: "string", required: true, description: "standard or itemized" },
        { name: "amount", type: "number", required: true },
      ],
      handler: async (values) => {
        updateFormData("deductions", values);
        calculateTotals();
      },
    },
    [updateFormData, calculateTotals],
  );

  useCopilotAction(
    {
      name: "setCredits",
      description: "Set credit values (earned income, child, education, other)",
      parameters: [
        { name: "earnedIncomeCredit", type: "number", required: false },
        { name: "childTaxCredit", type: "number", required: false },
        { name: "educationCredits", type: "number", required: false },
        { name: "otherCredits", type: "number", required: false },
      ],
      handler: async (values) => {
        setFormData((prev) => {
          const nextCredits = {
            ...(prev.credits || { earnedIncomeCredit: 0, childTaxCredit: 0, educationCredits: 0, otherCredits: 0, total: 0 }),
            ...values,
          };
          const total =
            (nextCredits.earnedIncomeCredit || 0) +
            (nextCredits.childTaxCredit || 0) +
            (nextCredits.educationCredits || 0) +
            (nextCredits.otherCredits || 0);
          return {
            ...prev,
            credits: { ...nextCredits, total },
          };
        });
        calculateTotals();
      },
    },
    [calculateTotals],
  );

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <PersonalInfoStep
            data={formData.personalInfo}
            onUpdate={(data) => updateFormData("personalInfo", data)}
          />
        );
      case 2:
        return (
          <IncomeStep
            data={formData.income}
            onUpdate={(data) => {
              updateFormData("income", data);
              calculateTotals();
            }}
          />
        );
      case 3:
        return (
          <DeductionsStep
            data={formData.deductions}
            credits={formData.credits}
            onUpdateDeductions={(data) => updateFormData("deductions", data)}
            onUpdateCredits={(data) => updateFormData("credits", data)}
          />
        );
      case 4:
        return (
          <ReviewStep
            formData={formData as TaxFormData}
            onEditStep={goToStep}
          />
        );
      case 5:
        return <ExportStep formData={formData as TaxFormData} />;
      default:
        return null;
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <CopilotPopup
        instructions={systemPrompt}
        defaultOpen
        labels={{
          title: "SmartForms AI Assistant",
          initial: [
            "Hi! I can help you fill out this tax form faster. Tell me about your situation (W-2, 1099, dependents, deductions), and I’ll populate the fields.",
          ],
        }}
      />
      <Card className="p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-2">
          <div>
            <div className="text-sm text-muted-foreground">Form 1040 Demo</div>
            <div className="text-xl font-semibold">Guided Tax Filing Workflow</div>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setFormData(SAMPLE_TAX_FORM_1040);
              setCurrentStep(4);
            }}
          >
            Load sample scenario
          </Button>
        </div>
        <FormStepper
          currentStep={currentStep}
          totalSteps={5}
          stepNames={STEP_NAMES}
        />
        <div className="mt-8">{renderStep()}</div>
        <div className="flex justify-between mt-8 pt-6 border-t">
          <Button
            variant="outline"
            onClick={prevStep}
            disabled={currentStep === 1}
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Previous
          </Button>
          {currentStep < 5 && (
            <Button onClick={nextStep}>
              Next
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
