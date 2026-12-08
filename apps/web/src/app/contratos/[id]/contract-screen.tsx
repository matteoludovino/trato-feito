"use client";

import {
  CONTRACT_STATUS_LABELS,
  MILESTONE_STATUS_LABELS,
  type ContractView,
  type MilestoneActionResult,
  type MilestoneView,
} from "@trato-feito/shared";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { MONEY_STATE_LABELS, moneyStateOf, StateBadge, StateMarker } from "@/components/money-state";
import { RequireSession } from "@/components/require-session";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { TextArea } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { api, ApiFailure } from "@/lib/api";
import { dateTime, inTime, money, plural } from "@/lib/format";
import { ReviewSection } from "./review-section";

export function ContractScreen({ id }: { id: string }) {
  return <RequireSession>{() => <Contract id={id} />}</RequireSession>;
}

function Contract({ id }: { id: string }) {
  const {
    data: contract,
    error,
    isPending,
  } = useQuery({
    queryKey: ["contract", id],
    queryFn: () => api<ContractView>(`/contracts/${id}`),
    retry: (count, failure) => !(failure instanceof ApiFailure && failure.status < 500) && count < 3,
  });

  if (isPending) return <div aria-busy className="h-64 animate-pulse rounded-2xl bg-surface-strong" />;
  if (error || !contract) {
    return (
      <Notice tone="error">
        {error instanceof ApiFailure && error.status === 404
          ? "Contrato não encontrado."
          : "Não foi possível carregar o contrato. Recarregue a página."}
      </Notice>
    );
  }

  const other = contract.role === "client" ? contract.freelancer : contract.client;
  return (
    <div className="grid gap-8">
      <header className="grid gap-2">
        <p className="text-sm font-medium text-accent">
          Contrato · {CONTRACT_STATUS_LABELS[contract.status]}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          <Link href={`/projetos/${contract.project.id}`} className="hover:text-accent">
            {contract.project.title}
          </Link>
        </h1>
        <p className="text-sm text-muted">
          {contract.role === "admin" ? (
            <>
              {contract.client.name} (cliente) e {contract.freelancer.name} (freelancer)
            </>
          ) : (
            <>
              Com{" "}
              <Link
                href={contract.role === "client" ? `/freelancers/${other.id}` : `/clientes/${other.id}`}
                className="font-medium text-foreground hover:underline"
              >
                {other.name}
              </Link>
            </>
          )}
        </p>
      </header>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Total label="Valor do contrato" value={money(contract.priceCents)} />
        <Total label="Em custódia" value={money(contract.totals.heldCents)} dot="bg-held" />
        <Total label="Liberado" value={money(contract.totals.releasedCents)} dot="bg-primary" />
        <Total label="Reembolsado" value={money(contract.totals.refundedCents)} />
      </dl>

      <Notice tone="info">
        Pagamento simulado: nenhum cartão é cobrado. O depósito de cada etapa fica em custódia e só vai para o
        freelancer quando o cliente aprova a entrega, ou sozinho{" "}
        {plural(Math.round(contract.autoReleaseHours / 24), "dia", "dias")} depois dela. O Trato Feito retém{" "}
        {contract.feeBps / 100}% de cada etapa liberada.
      </Notice>

      {contract.status === "completed" ? <ReviewSection contract={contract} /> : null}

      <section aria-labelledby="milestones-heading" className="grid gap-4">
        <h2 id="milestones-heading" className="text-sm font-semibold tracking-wide text-muted uppercase">
          Etapas
        </h2>
        {/* A timeline: each milestone's marker says where its money is, the line joins them in order. */}
        <ol className="grid">
          {contract.milestones.map((milestone, index) => {
            const last = index === contract.milestones.length - 1;
            return (
              <li key={milestone.id} className="grid grid-cols-[1.5rem_1fr] gap-x-3 sm:gap-x-4">
                <div className="flex flex-col items-center">
                  <span className={`h-5 w-0.5 ${index === 0 ? "" : "bg-border"}`} />
                  <StateMarker state={moneyStateOf(milestone.status)} />
                  <span className={`w-0.5 flex-1 ${last ? "" : "bg-border"}`} />
                </div>
                <div className={last ? "" : "pb-4"}>
                  <Milestone contract={contract} milestone={milestone} />
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}

function Total({ label, value, dot }: { label: string; value: string; dot?: string }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
      <dt className="flex items-center gap-1.5 text-sm text-muted">
        {dot ? <span aria-hidden className={`size-2 rounded-full ${dot}`} /> : null}
        {label}
      </dt>
      <dd className="text-lg font-semibold tabular-nums">{value}</dd>
    </div>
  );
}

type Prompt = "submit" | "revision" | "dispute";
type Confirm = "fund" | "approve" | "cancel" | "release" | "refund";

/** One milestone: what happened, and what the viewer can do now. */
function Milestone({ contract, milestone }: { contract: ContractView; milestone: MilestoneView }) {
  const client = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<Prompt | null>(null);
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const [text, setText] = useState("");
  const [textError, setTextError] = useState<string | null>(null);
  // A retry key per decision: a repeated click or a retry after a network error moves the money once.
  const [retryKey, setRetryKey] = useState("");

  const { role, status } = { role: contract.role, status: milestone.status };
  const state = moneyStateOf(status);
  const active = contract.status === "active";
  const neverDelivered = milestone.submittedAt === null;
  const base = `/milestones/${milestone.id}`;

  async function run(path: string, body?: unknown, key?: string) {
    setBusy(true);
    setFailure(null);
    try {
      await api<MilestoneActionResult>(path, {
        method: "POST",
        body: body ?? {},
        headers: key ? { "idempotency-key": key } : undefined,
      });
      setPrompt(null);
      setConfirm(null);
      setText("");
    } catch (error) {
      setFailure(error instanceof ApiFailure ? error.message : "Não foi possível concluir.");
      setPrompt(null);
      setConfirm(null);
    } finally {
      setBusy(false);
      await client.invalidateQueries({ queryKey: ["contract", contract.id] });
      await client.invalidateQueries({ queryKey: ["me"] });
    }
  }

  function ask(next: Confirm) {
    setRetryKey(crypto.randomUUID());
    setConfirm(next);
  }

  function open(next: Prompt) {
    setText("");
    setTextError(null);
    setPrompt(next);
  }

  function sendText() {
    const min = prompt === "dispute" ? 20 : 10;
    if (text.trim().length < min) {
      setTextError(`Escreva pelo menos ${min} caracteres.`);
      return;
    }
    if (prompt === "submit") void run(`${base}/submit`, { note: text });
    if (prompt === "revision") void run(`${base}/request-revision`, { note: text });
    if (prompt === "dispute") void run(`${base}/dispute`, { reason: text });
  }

  const actions: ReactNode[] = [];
  if (active && role === "client") {
    if (status === "pending_funding")
      actions.push(
        <Button key="fund" onClick={() => ask("fund")}>
          Depositar {money(milestone.amountCents)}
        </Button>,
      );
    if (status === "submitted") {
      actions.push(
        <Button key="approve" onClick={() => ask("approve")}>
          Aprovar e liberar
        </Button>,
      );
      if (milestone.revisionsLeft > 0) {
        actions.push(
          <Button key="revision" variant="secondary" onClick={() => open("revision")}>
            Pedir revisão ({milestone.revisionsLeft}{" "}
            {milestone.revisionsLeft === 1 ? "restante" : "restantes"})
          </Button>,
        );
      }
    }
  }
  if (active && role === "freelancer" && (status === "funded" || status === "revision_requested")) {
    actions.push(
      <Button key="submit" onClick={() => open("submit")}>
        {status === "funded" ? "Entregar etapa" : "Entregar de novo"}
      </Button>,
    );
  }
  if (active && role !== "admin") {
    if (status === "pending_funding" || (status === "funded" && neverDelivered)) {
      actions.push(
        <Button key="cancel" variant="ghost" onClick={() => ask("cancel")}>
          {status === "funded" ? "Cancelar e reembolsar" : "Cancelar etapa"}
        </Button>,
      );
    }
    if (status === "funded" || status === "submitted" || status === "revision_requested") {
      actions.push(
        <Button key="dispute" variant="ghost" onClick={() => open("dispute")}>
          Abrir disputa
        </Button>,
      );
    }
  }
  if (role === "admin" && status === "disputed") {
    actions.push(
      <Button key="release" onClick={() => ask("release")}>
        Liberar ao freelancer
      </Button>,
      <Button key="refund" variant="secondary" onClick={() => ask("refund")}>
        Reembolsar o cliente
      </Button>,
    );
  }

  const confirmCopy: Record<Confirm, { title: string; body: ReactNode; action: string; go: () => void }> = {
    fund: {
      title: `Depositar ${money(milestone.amountCents)}?`,
      body: "O valor fica em custódia no Trato Feito: o freelancer começa a etapa sabendo que o dinheiro existe, e só recebe quando você aprovar a entrega. (Simulado: nenhum cartão é cobrado.)",
      action: "Depositar",
      go: () => run(`${base}/fund`, undefined, retryKey),
    },
    approve: {
      title: "Aprovar a entrega e liberar o pagamento?",
      body: `${contract.freelancer.name} recebe ${money(milestone.payoutCents)} (o valor da etapa menos a taxa de ${money(milestone.feeCents)}). Não dá para desfazer.`,
      action: "Aprovar e liberar",
      go: () => run(`${base}/approve`, undefined, retryKey),
    },
    cancel: {
      title: "Cancelar esta etapa?",
      body:
        status === "funded"
          ? `Nada foi entregue ainda: ${money(milestone.amountCents)} voltam para o cliente.`
          : "A etapa ainda não foi depositada; ela sai do contrato.",
      action: "Cancelar etapa",
      go: () => run(`${base}/cancel`),
    },
    release: {
      title: "Liberar o pagamento ao freelancer?",
      body: `${money(milestone.payoutCents)} vão para ${contract.freelancer.name}; a decisão é final.`,
      action: "Liberar",
      go: () => run(`/admin/milestones/${milestone.id}/resolve`, { outcome: "release" }),
    },
    refund: {
      title: "Reembolsar o cliente?",
      body: `${money(milestone.amountCents)} voltam para ${contract.client.name}; a decisão é final.`,
      action: "Reembolsar",
      go: () => run(`/admin/milestones/${milestone.id}/resolve`, { outcome: "refund" }),
    },
  };

  const promptCopy: Record<Prompt, { title: string; label: string; hint: string; action: string }> = {
    submit: {
      title: "Entregar a etapa",
      label: "O que você entregou",
      hint: "Descreva a entrega e onde encontrá-la (link, arquivo, acesso).",
      action: "Enviar entrega",
    },
    revision: {
      title: "Pedir uma revisão",
      label: "O que precisa mudar",
      hint: "Seja específico: o freelancer entrega de novo a partir deste pedido.",
      action: "Pedir revisão",
    },
    dispute: {
      title: "Abrir uma disputa",
      label: "O que aconteceu",
      hint: "A equipe do Trato Feito analisa e decide: pagar o freelancer ou reembolsar o cliente. O prazo automático para.",
      action: "Abrir disputa",
    },
  };

  return (
    <article className="grid gap-4 rounded-2xl border border-border bg-surface p-5 shadow-sm">
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div className="grid gap-0.5">
          <h3 className="font-semibold">
            <span className="text-muted">{milestone.position}.</span> {milestone.title}
          </h3>
          <p className="text-sm text-muted tabular-nums">
            {money(milestone.amountCents)}
            {state === "closed" ? "" : ` · ${MONEY_STATE_LABELS[state].toLowerCase()}`}
            {role !== "client" ? ` · você recebe ${money(milestone.payoutCents)}` : ""}
          </p>
        </div>
        <StateBadge state={state} danger={status === "disputed"}>
          {MILESTONE_STATUS_LABELS[status]}
        </StateBadge>
      </header>

      <Timeline milestone={milestone} />
      {active && role === "client" && status === "submitted" ? (
        <p className="text-sm font-medium text-foreground">
          Revise a entrega: aprove para liberar o pagamento ou peça uma revisão.
        </p>
      ) : null}
      {failure ? <Notice tone="error">{failure}</Notice> : null}
      {actions.length > 0 ? <div className="flex flex-wrap gap-2">{actions}</div> : null}

      <Dialog
        open={confirm !== null}
        onClose={() => setConfirm(null)}
        title={confirm ? confirmCopy[confirm].title : ""}
      >
        {confirm ? (
          <>
            <p className="text-foreground-soft">{confirmCopy[confirm].body}</p>
            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="ghost" onClick={() => setConfirm(null)}>
                Voltar
              </Button>
              <Button busy={busy} onClick={confirmCopy[confirm].go}>
                {confirmCopy[confirm].action}
              </Button>
            </div>
          </>
        ) : null}
      </Dialog>

      <Dialog
        open={prompt !== null}
        onClose={() => setPrompt(null)}
        title={prompt ? promptCopy[prompt].title : ""}
      >
        {prompt ? (
          <>
            {prompt === "submit" && milestone.revisionNote && status === "revision_requested" ? (
              <Notice tone="info">Pedido de revisão: {milestone.revisionNote}</Notice>
            ) : null}
            <TextArea
              label={promptCopy[prompt].label}
              hint={promptCopy[prompt].hint}
              rows={5}
              value={text}
              onChange={(event) => {
                setText(event.target.value);
                setTextError(null);
              }}
              error={textError ?? undefined}
            />
            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="ghost" onClick={() => setPrompt(null)}>
                Voltar
              </Button>
              <Button busy={busy} onClick={sendText}>
                {promptCopy[prompt].action}
              </Button>
            </div>
          </>
        ) : null}
      </Dialog>
    </article>
  );
}

/** What happened to the milestone so far, in order. */
function Timeline({ milestone }: { milestone: MilestoneView }) {
  const items: { when: string; text: ReactNode }[] = [];
  if (milestone.fundedAt) items.push({ when: milestone.fundedAt, text: "Depositada pelo cliente" });
  if (milestone.submittedAt && milestone.deliveryNote) {
    items.push({ when: milestone.submittedAt, text: <>Entrega: {milestone.deliveryNote}</> });
  }
  if (milestone.revisionNote && milestone.status === "revision_requested") {
    items.push({ when: milestone.submittedAt ?? "", text: <>Revisão pedida: {milestone.revisionNote}</> });
  }
  if (milestone.dispute) {
    items.push({
      when: milestone.dispute.at,
      text: (
        <>
          Disputa aberta pelo {milestone.dispute.by === "client" ? "cliente" : "freelancer"}:{" "}
          {milestone.dispute.reason}
        </>
      ),
    });
  }
  if (milestone.status === "submitted" && milestone.releaseDueAt) {
    items.push({
      when: "",
      text: (
        <span className="text-info">
          Sem resposta, o pagamento é liberado sozinho {inTime(milestone.releaseDueAt)} (
          {dateTime(milestone.releaseDueAt)}).
        </span>
      ),
    });
  }
  if (items.length === 0) return null;
  return (
    <ul className="grid gap-1.5 border-l-2 border-border pl-4 text-sm text-foreground-soft">
      {items.map((item, index) => (
        <li key={index} className="whitespace-pre-line">
          {item.when ? <span className="text-muted">{dateTime(item.when)} · </span> : null}
          {item.text}
        </li>
      ))}
    </ul>
  );
}
