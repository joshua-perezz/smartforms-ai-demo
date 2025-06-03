"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { personalInfoSchema } from "@/lib/form-schemas";
import { PersonalInfo } from "@/lib/form-data";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2 } from "lucide-react";
import { useEffect, useRef } from "react";

interface PersonalInfoStepProps {
  data?: Partial<PersonalInfo>;
  onUpdate: (data: Partial<PersonalInfo>) => void;
}

export function PersonalInfoStep({ data, onUpdate }: PersonalInfoStepProps) {
  const form = useForm<PersonalInfo>({
    resolver: zodResolver(personalInfoSchema),
    defaultValues: {
      firstName: data?.firstName || "",
      lastName: data?.lastName || "",
      ssn: data?.ssn || "",
      dateOfBirth: data?.dateOfBirth || "",
      filingStatus: data?.filingStatus || "single",
      dependents: data?.dependents || [],
    },
  });

  const isResettingRef = useRef(false);

  // Sync form when data prop changes (from CopilotKit updates)
  useEffect(() => {
    if (data) {
      const currentValues = form.getValues();
      const newValues = {
        firstName: data.firstName || "",
        lastName: data.lastName || "",
        ssn: data.ssn || "",
        dateOfBirth: data.dateOfBirth || "",
        filingStatus: data.filingStatus || "single",
        dependents: data.dependents || [],
      };
      
      // Only reset if values actually changed to prevent infinite loops
      if (
        currentValues.firstName !== newValues.firstName ||
        currentValues.lastName !== newValues.lastName ||
        currentValues.ssn !== newValues.ssn ||
        currentValues.dateOfBirth !== newValues.dateOfBirth ||
        currentValues.filingStatus !== newValues.filingStatus ||
        JSON.stringify(currentValues.dependents) !== JSON.stringify(newValues.dependents)
      ) {
        isResettingRef.current = true;
        form.reset(newValues);
        // Reset flag after a short delay to allow form to update
        setTimeout(() => {
          isResettingRef.current = false;
        }, 100);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const updateTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastUpdateRef = useRef<string>("");

  useEffect(() => {
    const subscription = form.watch((value) => {
      // Don't trigger update if we're currently resetting from props
      if (!isResettingRef.current) {
        const valueString = JSON.stringify(value);
        // Skip if value hasn't changed
        if (valueString === lastUpdateRef.current) {
          return;
        }
        
        // Debounce the update
        if (updateTimeoutRef.current) {
          clearTimeout(updateTimeoutRef.current);
        }
        
        updateTimeoutRef.current = setTimeout(() => {
          const currentString = JSON.stringify(form.getValues());
          if (currentString !== lastUpdateRef.current) {
            onUpdate(value as Partial<PersonalInfo>);
            lastUpdateRef.current = currentString;
          }
        }, 300); // 300ms debounce for form updates
      }
    });
    return () => {
      subscription.unsubscribe();
      if (updateTimeoutRef.current) {
        clearTimeout(updateTimeoutRef.current);
      }
    };
  }, [form, onUpdate]);

  const addDependent = () => {
    const currentDependents = form.getValues("dependents") || [];
    form.setValue("dependents", [
      ...currentDependents,
      { name: "", ssn: "", relationship: "", dateOfBirth: "" },
    ]);
  };

  const removeDependent = (index: number) => {
    const currentDependents = form.getValues("dependents") || [];
    form.setValue("dependents", currentDependents.filter((_, i) => i !== index));
  };

  return (
    <Form {...form}>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-semibold mb-2">Personal Information</h2>
          <p className="text-muted-foreground">
            Enter your personal details and filing status
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="firstName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>First Name</FormLabel>
                <FormControl>
                  <Input placeholder="John" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="lastName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Last Name</FormLabel>
                <FormControl>
                  <Input placeholder="Doe" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="ssn"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Social Security Number (SSN)</FormLabel>
                <FormControl>
                  <Input
                    placeholder="123-45-6789"
                    {...field}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, "");
                      const formatted = value
                        .replace(/(\d{3})(\d{2})(\d{4})/, "$1-$2-$3")
                        .slice(0, 11);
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
            name="dateOfBirth"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Date of Birth</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="filingStatus"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Filing Status</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select filing status" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="single">Single</SelectItem>
                  <SelectItem value="married_jointly">Married Filing Jointly</SelectItem>
                  <SelectItem value="married_separately">Married Filing Separately</SelectItem>
                  <SelectItem value="head_of_household">Head of Household</SelectItem>
                  <SelectItem value="qualifying_widow">Qualifying Widow(er)</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold">Dependents</h3>
              <p className="text-sm text-muted-foreground">
                Add any dependents you claim on your tax return
              </p>
            </div>
            <Button type="button" variant="outline" onClick={addDependent}>
              <Plus className="w-4 h-4 mr-2" />
              Add Dependent
            </Button>
          </div>

          {form.watch("dependents")?.map((dependent, index) => (
            <Card key={index} className="mb-4">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">Dependent {index + 1}</CardTitle>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeDependent(index)}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name={`dependents.${index}.name`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Dependent name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`dependents.${index}.ssn`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>SSN</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="123-45-6789"
                            {...field}
                            onChange={(e) => {
                              const value = e.target.value.replace(/\D/g, "");
                              const formatted = value
                                .replace(/(\d{3})(\d{2})(\d{4})/, "$1-$2-$3")
                                .slice(0, 11);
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
                    name={`dependents.${index}.relationship`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Relationship</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Son, Daughter" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`dependents.${index}.dateOfBirth`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Date of Birth</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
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
      </div>
    </Form>
  );
}
