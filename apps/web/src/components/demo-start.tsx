"use client";

import type { DemoPersona } from "@trato-feito/shared";
import { useEnterDemo } from "@/lib/demo";
import { ServerStatus } from "./server-status";
import { Notice } from "./ui/notice";

const Spinner = () => (
  <span
    aria-hidden
    className="size-3.5 animate-spin rounded-full border-2 border-current border-r-transparent"
  />
);

const onGreen =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground disabled:opacity-70";

/**
 * The landing page's one-click demo, as a green band: the client and the freelancer get the buttons;
 * the admin, there for a portfolio visitor's tour, a quieter link.
 */
export function DemoStart() {
  const { enter, busy, failure } = useEnterDemo();
  const button = (persona: DemoPersona, label: string) => (
    <button
      type="button"
      onClick={() => enter(persona)}
      disabled={busy !== null}
      aria-busy={busy === persona || undefined}
      className={`inline-flex items-center justify-center gap-2 rounded-xl border-2 border-primary-foreground px-5 py-3 font-semibold text-primary-foreground transition hover:bg-primary-foreground hover:text-primary ${onGreen}`}
    >
      {busy === persona ? <Spinner /> : null}
      {label}
    </button>
  );
  return (
    <section
      aria-labelledby="demo-title"
      className="grid gap-6 rounded-3xl bg-primary px-6 py-8 text-primary-foreground sm:px-10 lg:grid-cols-[1fr_auto] lg:items-center"
    >
      <div className="grid gap-2">
        <h2 id="demo-title" className="text-3xl font-bold sm:text-4xl">
          Experimente sem cadastro
        </h2>
        <p className="text-lg text-primary-foreground/85">Explore um contrato com valores simulados.</p>
        <p className="text-sm text-primary-foreground/85">
          A demonstração é só sua: freelancers da vitrine respondem em segundos, nenhum e-mail sai de verdade
          e tudo some em 24 horas.
        </p>
      </div>
      <div className="grid gap-3">
        <div className="grid gap-3 sm:grid-cols-2">
          {button("client", "Entrar como cliente")}
          {button("freelancer", "Entrar como freelancer")}
        </div>
        <ServerStatus />
        {failure ? <Notice tone="error">{failure}</Notice> : null}
        <p className="text-sm text-primary-foreground/85">
          Quer ver a moderação?{" "}
          <button
            type="button"
            onClick={() => enter("admin")}
            disabled={busy !== null}
            aria-busy={busy === "admin" || undefined}
            className={`inline-flex items-center gap-1.5 rounded font-semibold text-primary-foreground underline underline-offset-4 hover:no-underline ${onGreen}`}
          >
            {busy === "admin" ? <Spinner /> : null}
            Entrar como admin
          </button>
        </p>
      </div>
    </section>
  );
}
