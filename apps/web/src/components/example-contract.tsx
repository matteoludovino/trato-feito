import { money } from "@/lib/format";
import { StateBadge, StateMarker, type MoneyState } from "./money-state";

const MILESTONES: { title: string; cents: number; state: MoneyState }[] = [
  { title: "Briefing", cents: 25_000, state: "released" },
  { title: "Design", cents: 75_000, state: "held" },
  { title: "Entrega final", cents: 50_000, state: "waiting" },
];

/** The landing page's example: a contract in three milestones, each with its money's state. */
export function ExampleContract() {
  return (
    <figure className="rounded-[1.75rem] bg-primary-soft p-3 sm:p-5">
      <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6">
        <figcaption className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-border pb-4">
          <span className="font-display text-xl font-bold tracking-tight text-foreground">
            Redesign de landing page
          </span>
          <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-sm font-medium text-primary-soft-foreground">
            Contrato de exemplo
          </span>
        </figcaption>
        <ol className="grid">
          {MILESTONES.map((milestone, index) => (
            <li key={milestone.title} className="grid grid-cols-[1.5rem_1fr] gap-x-4">
              <div className="flex flex-col items-center">
                <span className={`w-0.5 flex-1 ${index === 0 ? "" : "bg-border"}`} />
                <StateMarker state={milestone.state} />
                <span className={`w-0.5 flex-1 ${index === MILESTONES.length - 1 ? "" : "bg-border"}`} />
              </div>
              <div
                className={`grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 py-4 sm:grid-cols-[1fr_4.5rem_10.5rem] ${
                  index === MILESTONES.length - 1 ? "" : "border-b border-border"
                }`}
              >
                <span className="font-semibold text-foreground">{milestone.title}</span>
                <span className="font-medium text-foreground tabular-nums sm:text-left">
                  {money(milestone.cents)}
                </span>
                <span className="col-span-2 whitespace-nowrap sm:col-span-1">
                  <StateBadge state={milestone.state} />
                </span>
              </div>
            </li>
          ))}
        </ol>
        <p className="border-t border-border pt-3 text-right text-sm text-muted">Valores simulados</p>
      </div>
    </figure>
  );
}
