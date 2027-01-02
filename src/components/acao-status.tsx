"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { mudarStatus } from "@/lib/itens-acoes";
import { CampoData } from "./calendario";
import { botaoPrimario, botaoSecundario, campo } from "./estilos";
import type { Item, ItemStatus } from "@/lib/types";

type Config = { rotulo: string; proximo: ItemStatus; janela?: { titulo: string; subtitulo: string; gasto: boolean } };

// O que o botão principal do detalhe faz em cada status. Item feito não tem botão: o que sobra
// (data, gasto, voltar o status) fica no "Editar".
const acoes: Partial<Record<ItemStatus, Config>> = {
  quero_ir: {
    rotulo: "Planejar",
    proximo: "planejado",
    janela: { titulo: "Planejar", subtitulo: "Já sabem quando? Dá para deixar em branco e decidir depois.", gasto: false },
  },
  planejado: {
    rotulo: "Marcar como feito",
    proximo: "feito",
    janela: { titulo: "Feito!", subtitulo: "Quando foram e quanto gastaram (os dois são opcionais).", gasto: true },
  },
  descartado: { rotulo: "Voltar pra lista", proximo: "quero_ir" },
};

export function AcaoStatus({
  item,
  hoje,
  className = "",
}: {
  item: Pick<Item, "id" | "tipo" | "status" | "dataInicio" | "dataFim" | "gastoReal" | "custoEstimado">;
  hoje: string;
  /** Classes extras do botão (largura na barra de ações) */
  className?: string;
}) {
  const acao = acoes[item.status];
  const janela = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [salvando, iniciar] = useTransition();
  const [erro, setErro] = useState<string>();
  // Recria o formulário a cada abertura: o Next guarda a tela, e a janela ficava com a data de antes de um "Editar"
  const [abertura, setAbertura] = useState(0);

  if (!acao) return null;
  const viagem = item.tipo === "viagem";

  function salvar(fd: FormData) {
    setErro(undefined);
    iniciar(async () => {
      const r = await mudarStatus(item.id, acao!.proximo, {}, fd);
      if (r.erro) return setErro(r.erro);
      janela.current?.close();
      router.refresh();
    });
  }

  if (!acao.janela) {
    return (
      <button type="button" disabled={salvando} onClick={() => salvar(new FormData())} className={`${botaoPrimario} ${className}`}>
        {salvando ? "Salvando…" : acao.rotulo}
      </button>
    );
  }

  // "Feito": sugere a data que já estava marcada, se não for no futuro (ou hoje, para rolês e eventos)
  const feito = acao.proximo === "feito";
  const marcada = feito && item.dataInicio && item.dataInicio > hoje ? undefined : item.dataInicio;
  const inicio = marcada ?? (feito && !viagem ? hoje : undefined);
  const fim = marcada && item.dataFim ? (feito && item.dataFim > hoje ? hoje : item.dataFim) : undefined;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setErro(undefined);
          setAbertura((n) => n + 1);
          janela.current?.showModal();
        }}
        className={`${botaoPrimario} ${className}`}
      >
        {acao.rotulo}
      </button>

      <dialog ref={janela} aria-labelledby="titulo-acao" className="folha">
        <form
          key={abertura}
          onSubmit={(e) => {
            e.preventDefault();
            salvar(new FormData(e.currentTarget));
          }}
          className="flex flex-col gap-5 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 lg:pt-6"
        >
          {/* Alça da folha (só no celular) */}
          <span aria-hidden="true" className="mx-auto h-1 w-10 rounded-full bg-line lg:hidden" />
          <header className="flex flex-col gap-1">
            <h2 id="titulo-acao" className="font-display text-[28px] leading-tight">
              {acao.janela.titulo}
            </h2>
            <p className="text-sm text-ink-2">{acao.janela.subtitulo}</p>
          </header>

          <CampoData
            nome="data_inicio"
            nomeFim={viagem ? "data_fim" : undefined}
            inicial={inicio}
            inicialFim={fim}
            rotulo={feito ? "Quando foram" : "Dia"}
            // Quem marca como feito não foi no futuro (a volta da viagem pode ser hoje, no máximo)
            max={feito ? hoje : undefined}
          />

          {acao.janela.gasto && (
            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-ink-3">Quanto gastaram (R$)</span>
              <input
                name="gasto_real"
                inputMode="decimal"
                defaultValue={item.gastoReal?.toLocaleString("pt-BR")}
                placeholder={item.custoEstimado ? `previsto: ${item.custoEstimado.toLocaleString("pt-BR")}` : "Ex.: 380"}
                className={campo}
              />
            </label>
          )}

          {erro && (
            <p role="alert" className="text-sm font-medium text-erro">
              {erro}
            </p>
          )}

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => janela.current?.close()}
              className={`${botaoSecundario} flex-1`}
            >
              Cancelar
            </button>
            <button type="submit" disabled={salvando} className={`${botaoPrimario} flex-[1.6]`}>
              {salvando ? "Salvando…" : feito ? "Marcar como feito" : "Salvar"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
