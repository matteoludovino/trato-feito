import type { ReactNode } from "react";

const tones = {
  error: "border-danger-border bg-danger-soft text-danger",
  success: "border-success-border bg-success-soft text-success",
  info: "border-primary-border bg-primary-soft text-foreground",
};

/**
 * A message about the whole form or page. Errors interrupt screen readers and successes wait their turn;
 * "info" is standing text, not news, so it isn't announced.
 */
export function Notice({ tone, children }: { tone: keyof typeof tones; children: ReactNode }) {
  return (
    <div
      role={tone === "error" ? "alert" : tone === "success" ? "status" : undefined}
      className={`rounded-lg border px-4 py-3 text-sm ${tones[tone]}`}
    >
      {children}
    </div>
  );
}
