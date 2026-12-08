import { categoryLabel, skillLabel, type ProjectSummary } from "@trato-feito/shared";
import Link from "next/link";
import { ago, budget, plural } from "@/lib/format";

/** A project in a list. */
export function ProjectCard({ project }: { project: ProjectSummary }) {
  return (
    <article className="grid gap-3 rounded-2xl border border-border bg-surface p-5 shadow-sm transition hover:border-border-strong">
      <div className="grid gap-1">
        <h2 className="text-lg font-semibold">
          <Link href={`/projetos/${project.id}`} className="hover:text-accent">
            {project.title}
          </Link>
        </h2>
        <p className="text-sm text-muted">
          {project.client.company ?? project.client.name} · {categoryLabel(project.category)}
          {project.publishedAt ? ` · publicado ${ago(project.publishedAt)}` : ""}
        </p>
      </div>
      <ul className="flex flex-wrap gap-1.5" aria-label="Habilidades">
        {project.skills.map((skill) => (
          <li
            key={skill}
            className="rounded-full bg-surface-muted px-2.5 py-0.5 text-sm text-foreground-soft"
          >
            {skillLabel(skill)}
          </li>
        ))}
      </ul>
      <p className="flex flex-wrap gap-x-4 text-sm">
        <span className="font-medium text-foreground">
          {budget(project.budgetMinCents, project.budgetMaxCents)}
        </span>
        <span className="text-muted">{plural(project.proposalCount, "proposta", "propostas")}</span>
      </p>
    </article>
  );
}
