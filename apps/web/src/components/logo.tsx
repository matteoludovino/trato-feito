/**
 * The Trato Feito symbol: two rounded pieces, the client and the freelancer, fitting together around a
 * small square, the agreement. One colour (currentColor), so it works on any background.
 */
export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden className={className}>
      <path d="M9 4h6a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2v13a2 2 0 0 1-2 2H9a5 5 0 0 1-5-5V9a5 5 0 0 1 5-5z" />
      <path d="M23 28h-6a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h2V6a2 2 0 0 1 2-2h2a5 5 0 0 1 5 5v14a5 5 0 0 1-5 5z" />
    </svg>
  );
}

/** The symbol and the name on one line, as in the header. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <LogoMark className="size-7 shrink-0 text-primary" />
      <span className="font-display text-xl font-bold tracking-tight text-foreground">Trato Feito</span>
    </span>
  );
}
