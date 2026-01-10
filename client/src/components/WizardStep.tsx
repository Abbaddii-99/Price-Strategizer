import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface WizardStepProps {
  isActive: boolean;
  isCompleted: boolean;
  title: string;
  stepNumber: number;
  onClick: () => void;
  language?: string;
}

export function WizardStep({ isActive, isCompleted, title, stepNumber, onClick, language = 'en' }: WizardStepProps) {
  return (
    <div 
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 cursor-pointer group select-none transition-colors",
        isActive ? "text-primary" : isCompleted ? "text-foreground/80" : "text-muted-foreground"
      )}
    >
      <motion.div
        initial={false}
        animate={{
          scale: isActive ? 1.1 : 1,
          backgroundColor: isActive ? "hsl(var(--primary))" : isCompleted ? "hsl(var(--muted))" : "transparent",
          borderColor: isActive ? "hsl(var(--primary))" : isCompleted ? "hsl(var(--muted-foreground))" : "hsl(var(--border))"
        }}
        className={cn(
          "w-8 h-8 rounded-full border-2 flex items-center justify-center font-bold text-sm transition-colors",
          isActive ? "text-primary-foreground" : isCompleted ? "text-muted-foreground" : "text-muted-foreground"
        )}
      >
        {isCompleted ? "✓" : stepNumber}
      </motion.div>
      <span className={cn(
        "font-medium hidden md:block",
        isActive ? "font-bold" : ""
      )}>
        {title}
      </span>
    </div>
  );
}
