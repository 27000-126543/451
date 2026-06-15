import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "./Card";

type Variant = "primary" | "ghost" | "danger" | "warning" | "outline";
type Size = "sm" | "md" | "lg";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const variants: Record<Variant, string> = {
  primary: "btn-primary",
  ghost: "btn-ghost",
  danger: "btn-danger",
  warning: "btn-warning",
  outline:
    "btn border border-accent-success/30 text-accent-success bg-accent-success/5 hover:bg-accent-success/15 hover:shadow-glow",
};

const sizes: Record<Size, string> = {
  sm: "px-2.5 py-1 text-xs",
  md: "",
  lg: "px-6 py-2.5 text-base",
};

export function Button({
  variant = "ghost",
  size = "md",
  leftIcon,
  rightIcon,
  className,
  children,
  ...rest
}: Props) {
  return (
    <button className={cn(variants[variant], sizes[size], className)} {...rest}>
      {leftIcon}
      {children}
      {rightIcon}
    </button>
  );
}
