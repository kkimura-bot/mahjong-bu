import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-11 w-full rounded-[8px] px-4 py-2.5 text-base text-white",
          "bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.12)]",
          "placeholder:text-white/35",
          "transition-colors duration-150",
          "focus:outline-none focus:border-[#E8A15A] focus:ring-2 focus:ring-[rgba(232,161,90,0.25)]",
          "disabled:cursor-not-allowed disabled:opacity-40",
          "file:border-0 file:bg-transparent file:text-sm file:font-medium",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
