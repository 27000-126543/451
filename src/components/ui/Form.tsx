import { cn } from "./Card";
import type { SelectHTMLAttributes, InputHTMLAttributes, TextareaHTMLAttributes, ReactNode } from "react";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: { value: string; label: string }[];
}

export function Select({ label, options, className, ...rest }: SelectProps) {
  return (
    <label className="block">
      {label && (
        <span className="block text-xs text-slate-400 mb-1.5 uppercase tracking-wider">
          {label}
        </span>
      )}
      <select className={cn("input-base appearance-none pr-8 bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%2394a3b8%22 stroke-width=%222%22><polyline points=%226 9 12 15 18 9%22/></svg>')] bg-no-repeat bg-[right_0.75rem_center]", className)} {...rest}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  prefix?: ReactNode;
}

export function Input({ label, prefix, className, ...rest }: InputProps) {
  return (
    <label className="block">
      {label && (
        <span className="block text-xs text-slate-400 mb-1.5 uppercase tracking-wider">
          {label}
        </span>
      )}
      <div className="relative">
        {prefix && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            {prefix}
          </span>
        )}
        <input className={cn("input-base", prefix && "pl-9", className)} {...rest} />
      </div>
    </label>
  );
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
}

export function Textarea({ label, className, ...rest }: TextareaProps) {
  return (
    <label className="block">
      {label && (
        <span className="block text-xs text-slate-400 mb-1.5 uppercase tracking-wider">
          {label}
        </span>
      )}
      <textarea className={cn("input-base resize-y min-h-[90px]", className)} {...rest} />
    </label>
  );
}
