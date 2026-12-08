import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps } from "react";

const styles = {
  primary:
    "bg-primary text-primary-foreground hover:bg-primary-hover focus-visible:outline-ring disabled:bg-primary/60",
  secondary:
    "border border-border-strong bg-surface text-foreground hover:bg-surface-muted focus-visible:outline-ring disabled:text-subtle",
  outline:
    "border-2 border-primary bg-transparent text-primary hover:bg-primary-soft focus-visible:outline-ring disabled:opacity-60",
  ghost: "text-foreground-soft hover:bg-surface-strong focus-visible:outline-ring",
};

const sizes = {
  md: "rounded-lg px-4 py-2 text-sm",
  lg: "rounded-xl px-6 py-3 text-base",
};

const base =
  "inline-flex items-center justify-center gap-2 font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed";

type Variant = keyof typeof styles;
type Size = keyof typeof sizes;

export function Button({
  variant = "primary",
  size = "md",
  busy = false,
  className = "",
  children,
  ...button
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size; busy?: boolean }) {
  return (
    <button
      className={`${base} ${sizes[size]} ${styles[variant]} ${className}`}
      disabled={busy || button.disabled}
      aria-busy={busy || undefined}
      {...button}
    >
      {busy ? (
        <span
          aria-hidden
          className="size-3.5 animate-spin rounded-full border-2 border-current border-r-transparent"
        />
      ) : null}
      {children}
    </button>
  );
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className = "",
  ...link
}: ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  return <Link className={`${base} ${sizes[size]} ${styles[variant]} ${className}`} {...link} />;
}
