import { HELD, type MilestoneStatus } from "@trato-feito/shared";

/**
 * Where a milestone's money is, in three states anyone can read at a glance: already with the
 * freelancer (green), held in escrow (amber), or not deposited yet (grey); "closed" is a milestone that
 * left the contract (refunded or cancelled). The state is always written out; colour only repeats it.
 */
export type MoneyState = "released" | "held" | "waiting" | "closed";

export function moneyStateOf(status: MilestoneStatus): MoneyState {
  if (status === "released") return "released";
  if (HELD.includes(status)) return "held";
  if (status === "pending_funding") return "waiting";
  return "closed";
}

export const MONEY_STATE_LABELS: Record<MoneyState, string> = {
  released: "Liberado",
  held: "Em custódia",
  waiting: "Aguardando depósito",
  closed: "Encerrada",
};

const badges: Record<MoneyState, string> = {
  released: "bg-success-soft text-success",
  held: "bg-held-soft text-held-soft-foreground",
  waiting: "bg-surface-muted text-muted",
  closed: "bg-surface-muted text-muted",
};

/** A pill with the state written out; `danger` overrides the colour for a milestone under dispute. */
export function StateBadge({
  state,
  danger = false,
  children,
}: {
  state: MoneyState;
  danger?: boolean;
  children?: string;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-sm font-medium ${
        danger ? "bg-danger-soft text-danger" : badges[state]
      }`}
    >
      {children ?? MONEY_STATE_LABELS[state]}
    </span>
  );
}

/**
 * The dot on a milestone timeline: a check once released, amber while held, an empty ring before, a
 * dashed ring once closed.
 */
export function StateMarker({ state }: { state: MoneyState }) {
  if (state === "released") {
    return (
      <span aria-hidden className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary">
        <svg viewBox="0 0 16 16" className="size-3.5 text-primary-foreground">
          <path
            d="M3.5 8.5l3 3 6-7"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    );
  }
  return (
    <span
      aria-hidden
      className={`flex size-6 shrink-0 items-center justify-center rounded-full border-2 bg-surface ${
        state === "held"
          ? "border-held"
          : state === "closed"
            ? "border-dashed border-subtle"
            : "border-border-strong"
      }`}
    >
      {state === "held" ? <span className="size-2.5 rounded-full bg-held" /> : null}
    </span>
  );
}
