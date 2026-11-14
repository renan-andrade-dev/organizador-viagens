"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { mudarStatus } from "@/lib/itens-acoes";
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

const campo =
  "min-h-12 w-full rounded-2xl border border-line bg-surface px-4 text-base text-ink placeholder:text-ink-2/60 focus:border-link focus:outline-none";

export function AcaoStatus({
  item,
  hoje,
}: {
  item: Pick<Item, "id" | "tipo" | "status" | "dataInicio" | "dataFim" | "gastoReal" | "custoEstimado">;
  hoje: string;
}) {
  const acao = acoes[item.status];
  const janela = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [salvando, iniciar] = useTransition();
  const [erro, setErro] = useState<string>();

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

  const botao = "min-h-[52px] rounded-full bg-primary font-bold text-on-primary transition-opacity disabled:opacity-60";

  if (!acao.janela) {
    return (
      <button type="button" disabled={salvando} onClick={() => salvar(new FormData())} className={`flex-[1.4] ${botao}`}>
        {salvando ? "Salvando…" : acao.rotulo}
      </button>
    );
  }

  // "Feito": sugere a data que já estava marcada (ou hoje, para rolês e eventos)
  const feito = acao.proximo === "feito";
  const inicio = item.dataInicio ?? (feito && !viagem ? hoje : undefined);

  return (
    <>
      <button type="button" onClick={() => janela.current?.showModal()} className={`flex-[1.4] ${botao}`}>
        {acao.rotulo}
      </button>

      <dialog
        ref={janela}
        aria-labelledby="titulo-acao"
        className="mx-auto mb-0 mt-auto w-full max-w-xl rounded-t-[28px] bg-bg p-0 text-ink backdrop:bg-black/45 lg:my-auto lg:rounded-[28px]"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            salvar(new FormData(e.currentTarget));
          }}
          className="flex flex-col gap-5 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-6"
        >
          <header className="flex flex-col gap-1">
            <h2 id="titulo-acao" className="font-display text-[28px] leading-tight">
              {acao.janela.titulo}
            </h2>
            <p className="text-sm text-ink-2">{acao.janela.subtitulo}</p>
          </header>

          <div className="grid grid-cols-2 gap-2">
            <label className={`flex flex-col gap-1.5 ${viagem ? "" : "col-span-2"}`}>
              <span className="text-sm font-semibold text-ink-2">{viagem ? "Ida" : feito ? "Quando foram" : "Dia"}</span>
              <input type="date" name="data_inicio" defaultValue={inicio} max={feito ? hoje : undefined} className={campo} />
            </label>
            {viagem && (
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-semibold text-ink-2">Volta</span>
                <input type="date" name="data_fim" defaultValue={item.dataFim} className={campo} />
              </label>
            )}
          </div>

          {acao.janela.gasto && (
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-semibold text-ink-2">Quanto gastaram (R$)</span>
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
            <p role="alert" className="text-sm font-medium text-dot-evento">
              {erro}
            </p>
          )}

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => janela.current?.close()}
              className="min-h-[52px] flex-1 rounded-full border-[1.5px] border-line font-bold text-ink hover:bg-surface"
            >
              Cancelar
            </button>
            <button type="submit" disabled={salvando} className={`flex-[1.6] ${botao}`}>
              {salvando ? "Salvando…" : feito ? "Marcar como feito" : "Salvar"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
