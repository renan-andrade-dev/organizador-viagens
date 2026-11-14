"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { nota as formatarNota } from "@/lib/datas";
import { salvarOpiniao } from "@/lib/itens-acoes";

/** 5 estrelas que aceitam meio ponto: cada estrela tem uma metade esquerda (x,5) e uma direita (x) */
function Estrelas({ valor, aoMudar }: { valor: number | null; aoMudar: (v: number | null) => void }) {
  return (
    <div className="flex items-center gap-3">
      <div role="radiogroup" aria-label="Nota de 0 a 5" className="flex">
        {[1, 2, 3, 4, 5].map((n) => {
          const cheio = valor === null ? 0 : Math.min(Math.max(valor - (n - 1), 0), 1);
          return (
            <span key={n} className="relative size-10">
              <svg viewBox="0 0 24 24" className="size-10" aria-hidden="true">
                <defs>
                  <linearGradient id={`estrela-${n}`}>
                    <stop offset={cheio} stopColor="var(--accent)" />
                    <stop offset={cheio} stopColor="transparent" />
                  </linearGradient>
                </defs>
                <path
                  d="M12 3.2l2.6 5.5 6 .8-4.4 4.1 1.1 5.9L12 16.6l-5.3 2.9 1.1-5.9-4.4-4.1 6-.8z"
                  fill={`url(#estrela-${n})`}
                  stroke="var(--accent)"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
              </svg>
              {[n - 0.5, n].map((v, i) => (
                <button
                  key={v}
                  type="button"
                  role="radio"
                  aria-checked={valor === v}
                  aria-label={`${formatarNota(v)} de 5`}
                  // Tocar na nota que já está marcada apaga a nota
                  onClick={() => aoMudar(valor === v ? null : v)}
                  className={`absolute inset-y-0 w-1/2 ${i === 0 ? "left-0" : "right-0"}`}
                />
              ))}
            </span>
          );
        })}
      </div>
      <span className="font-display text-2xl">{valor === null ? "–" : formatarNota(valor)}</span>
    </div>
  );
}

export function MinhaOpiniao({
  itemId,
  nome,
  comNota,
  notaAtual,
  textoAtual,
  pedido,
}: {
  itemId: string;
  nome: string;
  /** Só rolês têm nota */
  comNota: boolean;
  notaAtual?: number;
  textoAtual?: string;
  /** Texto do botão quando ainda não escreveu ("Escrever o meu") */
  pedido: string;
}) {
  const [editando, setEditando] = useState(false);
  const [nota, setNota] = useState<number | null>(notaAtual ?? null);
  const [erro, setErro] = useState<string>();
  const [salvando, iniciar] = useTransition();
  const router = useRouter();

  if (!editando) {
    const vazio = !textoAtual && notaAtual === undefined;
    return vazio ? (
      <button
        type="button"
        onClick={() => setEditando(true)}
        className="flex min-h-11 items-center gap-2 self-start rounded-full border-[1.5px] border-dashed border-line px-4 font-hand text-xl text-ink-2 hover:border-link hover:text-ink"
      >
        {pedido}
      </button>
    ) : (
      <div className="flex flex-col items-start gap-1">
        {textoAtual && <p className="whitespace-pre-line text-base leading-relaxed">{textoAtual}</p>}
        <button type="button" onClick={() => setEditando(true)} className="-ml-1 min-h-9 px-1 text-sm font-bold text-link">
          Editar o meu
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        setErro(undefined);
        iniciar(async () => {
          const r = await salvarOpiniao(itemId, {}, fd);
          if (r.erro) return setErro(r.erro);
          setEditando(false);
          router.refresh();
        });
      }}
      className="flex flex-col gap-3"
    >
      {comNota && (
        <>
          <input type="hidden" name="nota" value={nota ?? ""} />
          <Estrelas valor={nota} aoMudar={setNota} />
        </>
      )}
      <textarea
        name="texto"
        rows={5}
        autoFocus
        defaultValue={textoAtual}
        maxLength={5000}
        aria-label={`Texto de ${nome}`}
        placeholder="Como foi? O que mais gostou, o que não volta a pedir, um detalhe pra lembrar…"
        className="w-full rounded-2xl border border-line bg-surface px-4 py-3 text-base leading-relaxed text-ink placeholder:text-ink-2/60 focus:border-link focus:outline-none"
      />
      {erro && (
        <p role="alert" className="text-sm font-medium text-dot-evento">
          {erro}
        </p>
      )}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => {
            setNota(notaAtual ?? null);
            setEditando(false);
          }}
          className="min-h-11 flex-1 rounded-full border-[1.5px] border-line text-sm font-bold text-ink"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={salvando}
          className="min-h-11 flex-[1.6] rounded-full bg-primary text-sm font-bold text-on-primary disabled:opacity-60"
        >
          {salvando ? "Salvando…" : "Salvar"}
        </button>
      </div>
    </form>
  );
}
