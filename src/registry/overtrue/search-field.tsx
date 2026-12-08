"use client";
import { useId, useImperativeHandle, useRef, type ComponentProps } from "react";
import { IconSearch, IconX } from "@tabler/icons-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface SearchFieldProps extends Omit<
  ComponentProps<typeof Input>,
  "type" | "value" | "defaultValue" | "onChange"
> {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  containerClassName?: string;
}
/** Controlled search input. Filtering and debouncing belong to the caller. */
export function SearchField({
  label,
  value,
  onValueChange,
  id,
  ref,
  containerClassName,
  className,
  placeholder = "Search…",
  ...props
}: SearchFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const inputRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inputRef.current!, []);
  return (
    <div
      data-slot="search-field"
      className={cn("relative min-w-0", containerClassName)}
    >
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>
      <IconSearch
        aria-hidden="true"
        className="pointer-events-none absolute start-3 top-1/2 size-[15px] -translate-y-1/2 text-muted-foreground"
        stroke={1.75}
      />
      <Input
        {...props}
        ref={inputRef}
        id={inputId}
        type="search"
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        placeholder={placeholder}
        className={cn(
          "h-[34px] w-full rounded-lg border-border hover:border-input bg-card dark:bg-white/[0.03] ps-8.5 pe-9 text-base text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.05)] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.03)] placeholder:text-muted-foreground focus-visible:border-ring/70 focus-visible:ring-[3px] focus-visible:ring-ring/20 sm:text-[13px] [&::-webkit-search-cancel-button]:appearance-none",
          className,
        )}
      />
      {value && !props.readOnly && (
        <button
          type="button"
          aria-label={`Clear ${label.toLowerCase()}`}
          disabled={props.disabled}
          className="absolute end-1 top-1/2 flex size-6.5 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
          onClick={() => {
            onValueChange("");
            inputRef.current?.focus();
          }}
        >
          <IconX aria-hidden="true" className="size-3.5" />
        </button>
      )}
    </div>
  );
}
