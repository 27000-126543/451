import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface CardProps {
  children: ReactNode;
  className?: string;
  title?: ReactNode;
  subtitle?: string;
  action?: ReactNode;
  glow?: boolean;
  padding?: string;
}

export function Card({
  children,
  className,
  title,
  subtitle,
  action,
  glow = false,
  padding = "p-5",
}: CardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={cn(
        "glass-card relative overflow-hidden",
        glow && "hover:shadow-glow hover:border-accent-success/20 transition-all",
        padding,
        className
      )}
    >
      {(title || action) && (
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            {title && (
              <div className="section-title !mb-0">
                <span className="section-title-dot" />
                <span>{title}</span>
              </div>
            )}
            {subtitle && (
              <p className="text-xs text-slate-400 mt-1">{subtitle}</p>
            )}
          </div>
          {action}
        </div>
      )}
      {children}
    </motion.div>
  );
}
