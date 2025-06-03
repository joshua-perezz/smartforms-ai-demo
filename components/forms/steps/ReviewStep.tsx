"use client";

import { TaxFormData } from "@/lib/form-data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Edit3 } from "lucide-react";

interface ReviewStepProps {
  formData: TaxFormData;
  onEditStep: (step: number) => void;
}

export function ReviewStep({ formData, onEditStep }: ReviewStepProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold mb-2">Review</h2>
        <p className="text-muted-foreground">
          Verify everything looks correct before exporting. This is a demo preview only.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>Basic taxpayer details</CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={() => onEditStep(1)}>
              <Edit3 className="h-4 w-4 mr-2" />
              Edit
            </Button>
          </CardHeader>
          <CardContent className="text-sm grid grid-cols-1 md:grid-cols-2 gap-2">
            <div>
              <span className="text-muted-foreground">Name:</span>{" "}
              <span className="font-medium">
                {formData.personalInfo.firstName} {formData.personalInfo.lastName}
              </span>
            </div>
            <div>
              <span className="text-muted-foreground">Filing status:</span>{" "}
              <span className="font-medium">
                {formData.personalInfo.filingStatus.replace(/_/g, " ")}
              </span>
            </div>
            <div>
              <span className="text-muted-foreground">SSN:</span>{" "}
              <span className="font-medium">{formData.personalInfo.ssn}</span>
            </div>
            <div>
              <span className="text-muted-foreground">DOB:</span>{" "}
              <span className="font-medium">{formData.personalInfo.dateOfBirth}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Dependents:</span>{" "}
              <span className="font-medium">{formData.personalInfo.dependents.length}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div>
              <CardTitle>Income</CardTitle>
              <CardDescription>W-2, 1099, and other income sources</CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={() => onEditStep(2)}>
              <Edit3 className="h-4 w-4 mr-2" />
              Edit
            </Button>
          </CardHeader>
          <CardContent className="text-sm space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">W-2 entries</span>
              <span className="font-medium">{formData.income.w2Income.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">1099 entries</span>
              <span className="font-medium">{formData.income.income1099.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total income</span>
              <span className="font-semibold">
                ${formData.income.totalIncome.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div>
              <CardTitle>Deductions & Credits</CardTitle>
              <CardDescription>Standard/itemized deductions and credits</CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={() => onEditStep(3)}>
              <Edit3 className="h-4 w-4 mr-2" />
              Edit
            </Button>
          </CardHeader>
          <CardContent className="text-sm space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Deduction type</span>
              <span className="font-medium">{formData.deductions.type}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Deduction amount</span>
              <span className="font-medium">
                ${formData.deductions.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total credits</span>
              <span className="font-medium">
                ${formData.credits.total.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle>Estimated Summary (Demo)</CardTitle>
            <CardDescription>
              This estimate is simplified and not suitable for tax filing.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Estimated tax</span>
              <span className="font-semibold">
                ${formData.estimatedTax.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Estimated refund</span>
              <span className="font-semibold">
                ${formData.estimatedRefund.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

