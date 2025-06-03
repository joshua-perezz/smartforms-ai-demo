"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface FormStepperProps {
  currentStep: number;
  totalSteps: number;
  stepNames: string[];
}

export function FormStepper({ currentStep, totalSteps, stepNames }: FormStepperProps) {
  return (
    <div className="w-full py-6">
      <div className="flex items-center justify-between">
        {stepNames.map((name, index) => {
          const stepNumber = index + 1;
          const isCompleted = stepNumber < currentStep;
          const isCurrent = stepNumber === currentStep;
          const isUpcoming = stepNumber > currentStep;

          return (
            <div key={stepNumber} className="flex items-center flex-1">
              <div className="flex flex-col items-center flex-1">
                <div
                  className={cn(
                    "flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all",
                    isCompleted &&
                      "bg-primary text-primary-foreground border-primary",
                    isCurrent &&
                      "bg-primary text-primary-foreground border-primary ring-4 ring-primary/20",
                    isUpcoming &&
                      "bg-background text-muted-foreground border-muted-foreground"
                  )}
                >
                  {isCompleted ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    <span className="font-semibold">{stepNumber}</span>
                  )}
                </div>
                <span
                  className={cn(
                    "mt-2 text-xs font-medium text-center max-w-[100px]",
                    isCurrent && "text-primary font-semibold",
                    isUpcoming && "text-muted-foreground"
                  )}
                >
                  {name}
                </span>
              </div>
              {stepNumber < totalSteps && (
                <div
                  className={cn(
                    "h-0.5 flex-1 mx-2 transition-colors",
                    isCompleted ? "bg-primary" : "bg-muted"
                  )}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
