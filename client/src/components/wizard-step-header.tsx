import { Check, Circle } from "lucide-react";
import { cn } from "@/lib/utils";

interface WizardStepHeaderProps {
  steps: { id: string; label: string }[];
  currentStep: string;
  onStepClick: (stepId: string) => void;
  completedSteps: string[];
}

export function WizardStepHeader({ steps, currentStep, onStepClick, completedSteps }: WizardStepHeaderProps) {
  return (
    <div className="w-full overflow-x-auto pb-4 mb-6">
      <div className="flex items-center min-w-max px-2">
        {steps.map((step, index) => {
          const isActive = step.id === currentStep;
          const isCompleted = completedSteps.includes(step.id);
          const isClickable = isCompleted || isActive || (index > 0 && completedSteps.includes(steps[index-1].id));

          return (
            <div key={step.id} className="flex items-center">
              <button
                disabled={!isClickable}
                onClick={() => isClickable && onStepClick(step.id)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all",
                  isActive 
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/20 ring-2 ring-primary ring-offset-2 ring-offset-background"
                    : isCompleted
                      ? "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                      : "bg-transparent text-muted-foreground opacity-50 cursor-not-allowed"
                )}
              >
                {isCompleted && !isActive ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <span className="w-4 h-4 flex items-center justify-center rounded-full border border-current text-[10px]">
                    {index + 1}
                  </span>
                )}
                {step.label}
              </button>
              
              {index < steps.length - 1 && (
                <div className={cn(
                  "w-8 h-0.5 mx-2 rounded-full",
                  isCompleted ? "bg-primary/30" : "bg-slate-200"
                )} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
