"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { incomeSchema, w2IncomeSchema, income1099Schema } from "@/lib/form-schemas";
import { Income, W2Income, Income1099 } from "@/lib/form-data";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2 } from "lucide-react";
import { useEffect, useRef } from "react";

interface IncomeStepProps {
  data?: Partial<Income>;
  onUpdate: (data: Partial<Income>) => void;
}

export function IncomeStep({ data, onUpdate }: IncomeStepProps) {
  const form = useForm<Income>({
    resolver: zodResolver(incomeSchema),
    defaultValues: {
      w2Income: data?.w2Income || [],
      income1099: data?.income1099 || [],
      interestIncome: data?.interestIncome || 0,
      dividendIncome: data?.dividendIncome || 0,
      otherIncome: data?.otherIncome || 0,
      totalIncome: data?.totalIncome || 0,
    },
  });

  const {
    fields: w2Fields,
    append: appendW2,
    remove: removeW2,
  } = useFieldArray({
    control: form.control,
    name: "w2Income",
  });

  const {
    fields: income1099Fields,
    append: append1099,
    remove: remove1099,
  } = useFieldArray({
    control: form.control,
    name: "income1099",
  });

  const isResettingRef = useRef(false);

  // Sync form when data prop changes (from CopilotKit updates)
  useEffect(() => {
    if (data) {
      const currentValues = form.getValues();
      const newValues = {
        w2Income: data.w2Income || [],
        income1099: data.income1099 || [],
        interestIncome: data.interestIncome || 0,
        dividendIncome: data.dividendIncome || 0,
        otherIncome: data.otherIncome || 0,
        totalIncome: data.totalIncome || 0,
      };
      
      // Only reset if values actually changed to prevent infinite loops
      if (
        JSON.stringify(currentValues.w2Income) !== JSON.stringify(newValues.w2Income) ||
        JSON.stringify(currentValues.income1099) !== JSON.stringify(newValues.income1099) ||
        currentValues.interestIncome !== newValues.interestIncome ||
        currentValues.dividendIncome !== newValues.dividendIncome ||
        currentValues.otherIncome !== newValues.otherIncome
      ) {
        isResettingRef.current = true;
        form.reset(newValues);
        setTimeout(() => {
          isResettingRef.current = false;
        }, 100);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  useEffect(() => {
    const subscription = form.watch((value) => {
      // Don't trigger update if we're currently resetting from props
      if (!isResettingRef.current) {
        const total =
          (value.w2Income || []).reduce((sum, w2) => sum + (w2.wages || 0), 0) +
          (value.income1099 || []).reduce((sum, inc) => sum + (inc.amount || 0), 0) +
          (value.interestIncome || 0) +
          (value.dividendIncome || 0) +
          (value.otherIncome || 0);
        form.setValue("totalIncome", total);
        onUpdate({ ...value, totalIncome: total } as Partial<Income>);
      }
    });
    return () => subscription.unsubscribe();
  }, [form, onUpdate]);

  const addW2 = () => {
    appendW2({
      employerName: "",
      employerEIN: "",
      wages: 0,
      federalTaxWithheld: 0,
    });
  };

  const add1099 = () => {
    append1099({
      type: "1099-MISC",
      payerName: "",
      payerTIN: "",
      amount: 0,
    });
  };

  return (
    <Form {...form}>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-semibold mb-2">Income Information</h2>
          <p className="text-muted-foreground">
            Enter all sources of income for the tax year
          </p>
        </div>

        {/* W-2 Income */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold">W-2 Wages</h3>
              <p className="text-sm text-muted-foreground">
                Income from employment (Form W-2)
              </p>
            </div>
            <Button type="button" variant="outline" onClick={addW2}>
              <Plus className="w-4 h-4 mr-2" />
              Add W-2
            </Button>
          </div>

          {w2Fields.map((field, index) => (
            <Card key={field.id} className="mb-4">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">W-2 {index + 1}</CardTitle>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeW2(index)}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name={`w2Income.${index}.employerName`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Employer Name</FormLabel>
                        <FormControl>
                          <Input placeholder="ABC Company" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`w2Income.${index}.employerEIN`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Employer EIN</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="12-3456789"
                            {...field}
                            onChange={(e) => {
                              const value = e.target.value.replace(/\D/g, "");
                              const formatted = value
                                .replace(/(\d{2})(\d{7})/, "$1-$2")
                                .slice(0, 10);
                              field.onChange(formatted);
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`w2Income.${index}.wages`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Wages, Tips, Other Compensation</FormLabel>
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
                    control={form.control}
                    name={`w2Income.${index}.federalTaxWithheld`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Federal Tax Withheld</FormLabel>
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
              </CardContent>
            </Card>
          ))}
        </div>

        {/* 1099 Income */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold">1099 Income</h3>
              <p className="text-sm text-muted-foreground">
                Income from independent contractors, interest, dividends, etc.
              </p>
            </div>
            <Button type="button" variant="outline" onClick={add1099}>
              <Plus className="w-4 h-4 mr-2" />
              Add 1099
            </Button>
          </div>

          {income1099Fields.map((field, index) => (
            <Card key={field.id} className="mb-4">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">1099 {index + 1}</CardTitle>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => remove1099(index)}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name={`income1099.${index}.type`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>1099 Type</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="1099-MISC">1099-MISC</SelectItem>
                            <SelectItem value="1099-INT">1099-INT (Interest)</SelectItem>
                            <SelectItem value="1099-DIV">1099-DIV (Dividends)</SelectItem>
                            <SelectItem value="1099-NEC">1099-NEC</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`income1099.${index}.payerName`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Payer Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Payer name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`income1099.${index}.payerTIN`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Payer TIN</FormLabel>
                        <FormControl>
                          <Input placeholder="Tax ID Number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`income1099.${index}.amount`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Amount</FormLabel>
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
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Other Income */}
        <Card>
          <CardHeader>
            <CardTitle>Other Income</CardTitle>
            <CardDescription>
              Interest, dividends, and other income not reported on W-2 or 1099
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="interestIncome"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Interest Income</FormLabel>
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
                control={form.control}
                name="dividendIncome"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Dividend Income</FormLabel>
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
                control={form.control}
                name="otherIncome"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Other Income</FormLabel>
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
          </CardContent>
        </Card>

        {/* Total Income Display */}
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <span className="text-lg font-semibold">Total Income</span>
              <span className="text-2xl font-bold text-primary">
                ${form.watch("totalIncome")?.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </Form>
  );
}
