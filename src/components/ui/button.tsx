import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "@radix-ui/react-slot";
import * as React from "react";
import { cn } from "@/lib/utils";

/** Quiet surfaces and a single ink action, driven by the active theme. */
const buttonVariants = cva(
  "relative inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg text-[13px] font-medium tracking-[-0.005em] transition-[color,background-color,border-color,box-shadow,opacity] duration-150 ease-out outline-none select-none focus-visible:ring-[3px] focus-visible:ring-ring/20 focus-visible:border-ring/60 active:translate-y-px motion-reduce:transition-none motion-reduce:active:translate-y-0 disabled:pointer-events-none disabled:opacity-50 aria-invalid:ring-[3px] aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        workspace: "",
        default:
          "border border-foreground bg-foreground text-background shadow-[inset_0_1px_0_rgb(255_255_255/0.14),0_1px_2px_rgb(0_0_0/0.12)] hover:bg-foreground/85 dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.6),0_1px_2px_rgb(0_0_0/0.4)]",
        destructive:
          "border border-destructive bg-destructive text-destructive-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.16),0_1px_2px_rgb(0_0_0/0.1)] hover:bg-destructive/90 focus-visible:ring-destructive/25",
        outline:
          "border border-border bg-card text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.05)] hover:bg-muted/70 hover:border-input/80 dark:bg-white/[0.03] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.04)] dark:hover:bg-white/[0.07]",
        secondary:
          "border border-transparent bg-muted text-foreground hover:bg-muted/70 dark:bg-white/[0.07] dark:hover:bg-white/10",
        ghost:
          "border border-transparent bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground dark:hover:bg-white/[0.07]",
        link: "h-auto border-transparent px-0 text-primary underline-offset-4 hover:underline active:translate-y-0",
        success:
          "border border-transparent bg-success text-success-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.16),0_1px_2px_rgb(0_0_0/0.1)] hover:bg-success/90",
        warning:
          "border border-transparent bg-warning text-warning-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.16),0_1px_2px_rgb(0_0_0/0.1)] hover:bg-warning/90",
        info: "border border-transparent bg-info text-info-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.16),0_1px_2px_rgb(0_0_0/0.1)] hover:bg-info/90",
        dark: "border border-transparent bg-[#171717] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.12),0_1px_2px_rgb(0_0_0/0.12)] hover:bg-[#262626] dark:border-white/10",
        light:
          "border border-border bg-card text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.05)] hover:bg-muted/70 dark:bg-white/[0.03] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.04)] dark:hover:bg-white/[0.07]",
      },
      size: {
        /* 34px default control, 10px radius via --radius */
        default: "h-[34px] px-3.5",
        sm: "h-7 gap-1 rounded-[calc(var(--radius)*0.8)] px-2.5 text-xs [&_svg]:size-3.5",
        lg: "h-10 px-4 text-sm",
        xl: "h-11 rounded-xl px-5 text-[15px]",
        icon: "size-[34px] p-0",
        "icon-sm": "size-7 rounded-[calc(var(--radius)*0.8)] p-0 [&_svg]:size-3.5",
      },
      shape: {
        default: "",
        pill: "rounded-full",
        square: "",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      shape: "default",
    },
  },
);

export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, shape, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        data-slot="button"
        data-variant={variant ?? "default"}
        className={
          variant === "workspace"
            ? className
            : cn(buttonVariants({ variant, size, shape, className }))
        }
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
