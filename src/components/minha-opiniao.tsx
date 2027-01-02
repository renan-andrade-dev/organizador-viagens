"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { nota as formatarNota } from "@/lib/datas";
import { salvarOpiniao } from "@/lib/itens-acoes";
import { botaoPrimario, botaoSecundario, campo } from "./estilos";
import { IconEditar } from "./icons";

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
                    <stop offset={cheio} stopColor="var(--estrela)" />
                    <stop offset={cheio} stopColor="transparent" />
                  </linearGradient>
                </defs>
                <path
                  d="M12 3.2l2.6 5.5 6 .8-4.4 4.1 1.1 5.9L12 16.6l-5.3 2.9 1.1-5.9-4.4-4.1 6-.8z"
                  fill={`url(#estrela-${n})`}
                  stroke="var(--estrela)"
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
        className="pressionavel mt-1 flex min-h-11 items-center gap-2 self-start rounded-full border border-dashed border-accent bg-surface px-4 text-sm font-extrabold text-link transition-colors hover:bg-plan"
      >
        <IconEditar size={16} />
        {pedido}
      </button>
    ) : (
      <div className="flex flex-col items-start gap-1">
        {textoAtual && <p className="whitespace-pre-line text-[15px] leading-relaxed text-ink-2">{textoAtual}</p>}
        <button type="button" onClick={() => setEditando(true)} className="-ml-1 -mb-2 min-h-11 px-1 text-[13px] font-extrabold text-link">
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
      className="surgir mt-1 flex flex-col gap-3"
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
        className={`${campo} py-3 leading-relaxed`}
      />
      {erro && (
        <p role="alert" className="text-sm font-medium text-erro">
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
          className={`${botaoSecundario} min-h-11 flex-1 text-sm`}
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={salvando}
          className={`${botaoPrimario} min-h-11 flex-[1.6] text-sm`}
        >
          {salvando ? "Salvando…" : "Salvar"}
        </button>
      </div>
    </form>
  );
}
