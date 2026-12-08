import { categoryLabel, formatBRL, skillLabel, type FreelancerCard as Card } from "@trato-feito/shared";
import Link from "next/link";
import { initials, place } from "./profile-page";
import { ReputationLine } from "./stars";

/** A freelancer in search results. */
export function FreelancerCard({ freelancer }: { freelancer: Card }) {
  const where = place(freelancer.city, freelancer.state);
  return (
    <article className="grid gap-3 rounded-2xl border border-border bg-surface p-5 shadow-sm transition hover:border-border-strong">
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className="grid size-11 shrink-0 place-items-center rounded-full bg-primary-soft text-sm font-semibold text-accent"
        >
          {initials(freelancer.name)}
        </span>
        <div className="grid min-w-0 gap-0.5">
          <h2 className="text-lg font-semibold">
            <Link href={`/freelancers/${freelancer.id}`} className="hover:text-accent">
              {freelancer.name}
            </Link>
          </h2>
          <p className="text-foreground-soft">{freelancer.headline}</p>
          <p className="text-sm text-muted">
            {categoryLabel(freelancer.category)}
            {where ? ` · ${where}` : ""}
          </p>
        </div>
      </div>
      <p className="text-sm">
        <ReputationLine reputation={freelancer.reputation} />
      </p>
      <ul className="flex flex-wrap gap-1.5" aria-label="Habilidades">
        {freelancer.skills.map((skill) => (
          <li
            key={skill}
            className="rounded-full bg-surface-muted px-2.5 py-0.5 text-sm text-foreground-soft"
          >
            {skillLabel(skill)}
          </li>
        ))}
      </ul>
      <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        <span className="font-medium text-foreground">
          A partir de {formatBRL(freelancer.minBudgetCents)}
        </span>
        <span className={freelancer.available ? "text-success" : "text-muted"}>
          {freelancer.available ? "Disponível" : "Agenda cheia"}
        </span>
      </p>
    </article>
  );
}
