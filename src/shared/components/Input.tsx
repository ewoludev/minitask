import { type InputHTMLAttributes, forwardRef } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, id, className = "", ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1">
        {label && (
          <label
            htmlFor={id}
            className="text-sm font-medium text-gray-700"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={id}
          className={[
            "h-10 w-full rounded-lg border px-3 text-sm text-gray-900 placeholder:text-gray-400",
            "transition-colors duration-100 outline-none",
            "focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20",
            error
              ? "border-red-400 focus:border-red-400 focus:ring-red-400/20"
              : "border-gray-200",
            className,
          ].join(" ")}
          {...props}
        />
        {error && <p className="text-xs text-red-500">{error}</p>}
      </div>
    );
  }
);

Input.displayName = "Input";
