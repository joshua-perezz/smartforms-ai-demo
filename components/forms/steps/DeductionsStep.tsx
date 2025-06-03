"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { deductionSchema, taxCreditsSchema } from "@/lib/form-schemas";
import { Deduction, TaxCredits } from "@/lib/form-data";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useEffect, useRef } from "react";
import { Label } from "@/components/ui/label";
import { z } from "zod";

type DeductionFormValues = z.infer<typeof deductionSchema>;
type CreditsFormValues = z.infer<typeof taxCreditsSchema>;

interface DeductionsStepProps {
  data?: Partial<Deduction>;
  credits?: Partial<TaxCredits>;
  onUpdateDeductions: (data: Partial<Deduction>) => void;
  onUpdateCredits: (data: Partial<TaxCredits>) => void;
}

export function DeductionsStep({
  data,
  credits,
  onUpdateDeductions,
  onUpdateCredits,
}: DeductionsStepProps) {
  const deductionForm = useForm<DeductionFormValues>({
    resolver: zodResolver(deductionSchema),
    defaultValues: {
      type: data?.type || "standard",
      amount: data?.amount || 14600,
      itemizedDetails: data?.itemizedDetails,
    },
  });

  const creditsForm = useForm<CreditsFormValues>({
    resolver: zodResolver(taxCreditsSchema),
    defaultValues: {
      earnedIncomeCredit: credits?.earnedIncomeCredit || 0,
      childTaxCredit: credits?.childTaxCredit || 0,
      educationCredits: credits?.educationCredits || 0,
      otherCredits: credits?.otherCredits || 0,
      total: credits?.total || 0,
    },
  });

  const isResettingDeductionsRef = useRef(false);
  const isResettingCreditsRef = useRef(false);

  // Sync deduction form when data prop changes (from CopilotKit updates)
  useEffect(() => {
    if (data) {
      const currentValues = deductionForm.getValues();
      const newValues = {
        type: data.type || "standard",
        amount: data.amount || 14600,
        itemizedDetails: data.itemizedDetails,
      };
      
      // Only reset if values actually changed to prevent infinite loops
      if (
        currentValues.type !== newValues.type ||
        currentValues.amount !== newValues.amount ||
        JSON.stringify(currentValues.itemizedDetails) !== JSON.stringify(newValues.itemizedDetails)
      ) {
        isResettingDeductionsRef.current = true;
        deductionForm.reset(newValues);
        setTimeout(() => {
          isResettingDeductionsRef.current = false;
        }, 100);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  // Sync credits form when credits prop changes (from CopilotKit updates)
  useEffect(() => {
    if (credits) {
      const currentValues = creditsForm.getValues();
      const newValues = {
        earnedIncomeCredit: credits.earnedIncomeCredit || 0,
        childTaxCredit: credits.childTaxCredit || 0,
        educationCredits: credits.educationCredits || 0,
        otherCredits: credits.otherCredits || 0,
        total: credits.total || 0,
      };
      
      // Only reset if values actually changed to prevent infinite loops
      if (
        currentValues.earnedIncomeCredit !== newValues.earnedIncomeCredit ||
        currentValues.childTaxCredit !== newValues.childTaxCredit ||
        currentValues.educationCredits !== newValues.educationCredits ||
        currentValues.otherCredits !== newValues.otherCredits
      ) {
        isResettingCreditsRef.current = true;
        creditsForm.reset(newValues);
        setTimeout(() => {
          isResettingCreditsRef.current = false;
        }, 100);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [credits]);

  useEffect(() => {
    const subscription = deductionForm.watch((value) => {
      // Don't trigger update if we're currently resetting from props
      if (!isResettingDeductionsRef.current) {
        onUpdateDeductions(value as Partial<Deduction>);
      }
    });
    return () => subscription.unsubscribe();
  }, [deductionForm, onUpdateDeductions]);

  useEffect(() => {
    const subscription = creditsForm.watch((value) => {
      // Don't trigger update if we're currently resetting from props
      if (!isResettingCreditsRef.current) {
        const total =
          (value.earnedIncomeCredit || 0) +
          (value.childTaxCredit || 0) +
          (value.educationCredits || 0) +
          (value.otherCredits || 0);
        creditsForm.setValue("total", total);
        onUpdateCredits({ ...(value as Partial<TaxCredits>), total });
      }
    });
    return () => subscription.unsubscribe();
  }, [creditsForm, onUpdateCredits]);

  const deductionType = deductionForm.watch("type");
  const standardDeduction = 14600; // 2024 single filer standard deduction

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold mb-2">Deductions & Credits</h2>
        <p className="text-muted-foreground">
          Choose your deduction method and enter any tax credits
        </p>
      </div>

      {/* Deductions */}
      <Card>
        <CardHeader>
          <CardTitle>Deductions</CardTitle>
          <CardDescription>
            Choose between standard deduction or itemized deductions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...deductionForm}>
            <FormField
              control={deductionForm.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <RadioGroup
                      onValueChange={(value) => {
                        field.onChange(value);
                        if (value === "standard") {
                          deductionForm.setValue("amount", standardDeduction);
                          deductionForm.setValue("itemizedDetails", undefined);
                        }
                      }}
                      value={field.value}
                      className="flex flex-col space-y-1"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="standard" id="standard" />
                        <Label htmlFor="standard" className="cursor-pointer">
                          Standard Deduction (${standardDeduction.toLocaleString()})
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="itemized" id="itemized" />
                        <Label htmlFor="itemized" className="cursor-pointer">
                          Itemized Deductions
                        </Label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {deductionType === "itemized" && (
              <div className="mt-6 space-y-4">
                <FormField
                  control={deductionForm.control}
                  name="itemizedDetails.medicalExpenses"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Medical and Dental Expenses</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          {...field}
                          onChange={(e) => {
                            const value = parseFloat(e.target.value) || 0;
                            field.onChange(value);
                            const details = deductionForm.getValues("itemizedDetails") || {
                              medicalExpenses: 0,
                              stateLocalTaxes: 0,
                              realEstateTaxes: 0,
                              mortgageInterest: 0,
                              charitableContributions: 0,
                              otherDeductions: 0,
                              total: 0,
                            };
                            details.medicalExpenses = value;
                            details.total =
                              details.medicalExpenses +
                              details.stateLocalTaxes +
                              details.realEstateTaxes +
                              details.mortgageInterest +
                              details.charitableContributions +
                              details.otherDeductions;
                            deductionForm.setValue("itemizedDetails", details);
                            deductionForm.setValue("amount", details.total);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={deductionForm.control}
                  name="itemizedDetails.stateLocalTaxes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>State and Local Taxes</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          {...field}
                          onChange={(e) => {
                            const value = parseFloat(e.target.value) || 0;
                            field.onChange(value);
                            const details = deductionForm.getValues("itemizedDetails") || {
                              medicalExpenses: 0,
                              stateLocalTaxes: 0,
                              realEstateTaxes: 0,
                              mortgageInterest: 0,
                              charitableContributions: 0,
                              otherDeductions: 0,
                              total: 0,
                            };
                            details.stateLocalTaxes = value;
                            details.total =
                              details.medicalExpenses +
                              details.stateLocalTaxes +
                              details.realEstateTaxes +
                              details.mortgageInterest +
                              details.charitableContributions +
                              details.otherDeductions;
                            deductionForm.setValue("itemizedDetails", details);
                            deductionForm.setValue("amount", details.total);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={deductionForm.control}
                  name="itemizedDetails.realEstateTaxes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Real Estate Taxes</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          {...field}
                          onChange={(e) => {
                            const value = parseFloat(e.target.value) || 0;
                            field.onChange(value);
                            const details = deductionForm.getValues("itemizedDetails") || {
                              medicalExpenses: 0,
                              stateLocalTaxes: 0,
                              realEstateTaxes: 0,
                              mortgageInterest: 0,
                              charitableContributions: 0,
                              otherDeductions: 0,
                              total: 0,
                            };
                            details.realEstateTaxes = value;
                            details.total =
                              details.medicalExpenses +
                              details.stateLocalTaxes +
                              details.realEstateTaxes +
                              details.mortgageInterest +
                              details.charitableContributions +
                              details.otherDeductions;
                            deductionForm.setValue("itemizedDetails", details);
                            deductionForm.setValue("amount", details.total);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={deductionForm.control}
                  name="itemizedDetails.mortgageInterest"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mortgage Interest</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          {...field}
                          onChange={(e) => {
                            const value = parseFloat(e.target.value) || 0;
                            field.onChange(value);
                            const details = deductionForm.getValues("itemizedDetails") || {
                              medicalExpenses: 0,
                              stateLocalTaxes: 0,
                              realEstateTaxes: 0,
                              mortgageInterest: 0,
                              charitableContributions: 0,
                              otherDeductions: 0,
                              total: 0,
                            };
                            details.mortgageInterest = value;
                            details.total =
                              details.medicalExpenses +
                              details.stateLocalTaxes +
                              details.realEstateTaxes +
                              details.mortgageInterest +
                              details.charitableContributions +
                              details.otherDeductions;
                            deductionForm.setValue("itemizedDetails", details);
                            deductionForm.setValue("amount", details.total);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={deductionForm.control}
                  name="itemizedDetails.charitableContributions"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Charitable Contributions</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          {...field}
                          onChange={(e) => {
                            const value = parseFloat(e.target.value) || 0;
                            field.onChange(value);
                            const details = deductionForm.getValues("itemizedDetails") || {
                              medicalExpenses: 0,
                              stateLocalTaxes: 0,
                              realEstateTaxes: 0,
                              mortgageInterest: 0,
                              charitableContributions: 0,
                              otherDeductions: 0,
                              total: 0,
                            };
                            details.charitableContributions = value;
                            details.total =
                              details.medicalExpenses +
                              details.stateLocalTaxes +
                              details.realEstateTaxes +
                              details.mortgageInterest +
                              details.charitableContributions +
                              details.otherDeductions;
                            deductionForm.setValue("itemizedDetails", details);
                            deductionForm.setValue("amount", details.total);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={deductionForm.control}
                  name="itemizedDetails.otherDeductions"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Other Deductions</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          {...field}
                          onChange={(e) => {
                            const value = parseFloat(e.target.value) || 0;
                            field.onChange(value);
                            const details = deductionForm.getValues("itemizedDetails") || {
                              medicalExpenses: 0,
                              stateLocalTaxes: 0,
                              realEstateTaxes: 0,
                              mortgageInterest: 0,
                              charitableContributions: 0,
                              otherDeductions: 0,
                              total: 0,
                            };
                            details.otherDeductions = value;
                            details.total =
                              details.medicalExpenses +
                              details.stateLocalTaxes +
                              details.realEstateTaxes +
                              details.mortgageInterest +
                              details.charitableContributions +
                              details.otherDeductions;
                            deductionForm.setValue("itemizedDetails", details);
                            deductionForm.setValue("amount", details.total);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {deductionForm.watch("itemizedDetails") && (
                  <div className="pt-4 border-t">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">Total Itemized Deductions</span>
                      <span className="text-lg font-bold">
                        ${deductionForm.watch("itemizedDetails")?.total?.toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {deductionType === "standard" && (
              <div className="mt-4 p-4 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground">
                  Standard deduction for 2024: <strong>${standardDeduction.toLocaleString()}</strong>
                </p>
              </div>
            )}
          </Form>
        </CardContent>
      </Card>

      {/* Tax Credits */}
      <Card>
        <CardHeader>
          <CardTitle>Tax Credits</CardTitle>
          <CardDescription>
            Enter any tax credits you qualify for
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...creditsForm}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={creditsForm.control}
                name="earnedIncomeCredit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Earned Income Credit</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={creditsForm.control}
                name="childTaxCredit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Child Tax Credit</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={creditsForm.control}
                name="educationCredits"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Education Credits</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={creditsForm.control}
                name="otherCredits"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Other Credits</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="mt-4 pt-4 border-t">
              <div className="flex items-center justify-between">
                <span className="font-semibold">Total Credits</span>
                <span className="text-lg font-bold">
                  ${creditsForm.watch("total")?.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
              </div>
            </div>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
