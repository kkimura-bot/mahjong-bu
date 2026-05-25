import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[8px] text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A15A]/40 disabled:pointer-events-none disabled:opacity-40",
  {
    variants: {
      variant: {
        default:
          "bg-[#E8A15A] text-[#0D1529] font-bold hover:bg-[#D4904A] min-h-[44px]",
        secondary:
          "bg-white/08 border border-white/16 text-white font-medium hover:bg-white/13 min-h-[44px]",
        destructive:
          "bg-[rgba(239,68,68,0.12)] border border-[rgba(239,68,68,0.30)] text-[#EF4444] font-medium hover:bg-[rgba(239,68,68,0.20)] min-h-[44px]",
        ghost:
          "text-white/60 hover:text-white hover:bg-white/08 min-h-[44px]",
        link:
          "text-[#E8A15A] underline-offset-4 hover:underline",
      },
      size: {
        default: "px-5 py-3 text-base",
        sm: "px-4 py-2.5 text-sm",
        lg: "w-full py-4 text-lg font-bold rounded-[12px] shadow-[0_4px_16px_rgba(232,161,90,0.30)] hover:shadow-[0_6px_24px_rgba(232,161,90,0.40)] hover:-translate-y-0.5",
        icon: "h-11 w-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
