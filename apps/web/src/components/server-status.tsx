"use client";

import { useEffect, useState } from "react";
import { checkServer, type ServerState } from "@/lib/health";

/** What the demo's buttons can expect: said next to them, in words, not as a server diagnosis. */
const LABELS: Record<ServerState | "checking", { text: string; dot: string }> = {
  checking: {
    text: "Preparando a demonstração (o servidor gratuito pode levar uns 40 s para acordar)…",
    dot: "bg-held animate-pulse",
  },
  online: { text: "Demonstração pronta", dot: "bg-primary-foreground" },
  offline: {
    text: "A demonstração está temporariamente indisponível. Tente de novo em instantes.",
    dot: "bg-held",
  },
  outdated: { text: "Há uma versão nova do Trato Feito: recarregue a página", dot: "bg-held" },
};

/**
 * Calls /api/health as soon as the page opens: on a free instance, that wakes the server up early.
 * Shown inside the demo band (light text on green).
 */
export function ServerStatus() {
  const [state, setState] = useState<ServerState | "checking">("checking");

  useEffect(() => {
    const controller = new AbortController();
    checkServer(fetch, controller.signal).then((result) => {
      if (!controller.signal.aborted) setState(result);
    });
    return () => controller.abort();
  }, []);

  const label = LABELS[state];
  return (
    <p className="inline-flex items-center gap-2 text-sm text-primary-foreground/85" role="status">
      <span aria-hidden className={`size-2 shrink-0 rounded-full ${label.dot}`} />
      {label.text}
    </p>
  );
}
