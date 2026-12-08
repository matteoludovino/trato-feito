import { DemoStart } from "@/components/demo-start";
import { ExampleContract } from "@/components/example-contract";
import { ButtonLink } from "@/components/ui/button";

const STEPS = [
  {
    title: "Combine o escopo",
    text: "O cliente publica o projeto e a faixa de orçamento; o freelancer propõe o preço dividido em etapas.",
  },
  {
    title: "Deposite cada etapa",
    text: "O valor fica em custódia antes de a etapa começar: quem trabalha sabe que o dinheiro existe.",
  },
  {
    title: "Libere o que foi aprovado",
    text: "Revise a entrega e libere o pagamento. Sem resposta em 7 dias, ele é liberado sozinho.",
  },
];

export default function Home() {
  return (
    <main className="mx-auto grid max-w-5xl gap-12 px-4 py-10 sm:py-14">
      <section className="grid items-center gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10">
        <div className="grid content-start gap-5">
          <h1 className="text-5xl leading-[1.04] font-extrabold sm:text-6xl lg:text-[3.4rem]">
            Freelas digitais, com pagamento <span className="text-primary">por etapa.</span>
          </h1>
          <p className="max-w-md text-xl text-foreground-soft">
            Combine o escopo e o valor de cada etapa antes de começar.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <ButtonLink href="/projetos" size="lg">
              Ver projetos
            </ButtonLink>
            <ButtonLink href="/freelancers" variant="outline" size="lg">
              Encontrar freelancers
            </ButtonLink>
          </div>
        </div>
        <ExampleContract />
      </section>
      <DemoStart />
      <section aria-labelledby="how-title" className="grid gap-5">
        <h2 id="how-title" className="text-2xl font-bold">
          Como funciona
        </h2>
        <ol className="grid gap-4 sm:grid-cols-3">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className="grid content-start gap-1.5 rounded-2xl border border-border bg-surface p-5 shadow-sm"
            >
              <span className="font-display text-sm font-bold text-accent">{index + 1}</span>
              <h3 className="font-semibold text-foreground">{step.title}</h3>
              <p className="text-sm text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
