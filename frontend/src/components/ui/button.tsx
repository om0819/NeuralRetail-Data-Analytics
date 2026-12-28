import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/utils";
import type { ComponentProps } from "react";
const variants = cva(
  "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "bg-primary text-white hover:brightness-110 px-4 h-10",
        outline: "border border-border bg-card px-3 h-10 hover:bg-muted",
        ghost: "hover:bg-muted p-2",
      },
    },
    defaultVariants: { variant: "default" },
  },
);
export function Button({
  className,
  variant,
  asChild,
  ...props
}: ComponentProps<"button"> &
  VariantProps<typeof variants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      data-slot="button"
      className={cn(variants({ variant }), className)}
      {...props}
    />
  );
}
