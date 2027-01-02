"use client";

import { useId, useRef, useState, useTransition } from "react";
import { excluirItem } from "@/lib/itens-acoes";
import { botaoSecundario } from "./estilos";
import { IconLixeira } from "./icons";

/** Excluir com confirmação: o item some junto com as opiniões, fotos e mala */
export function BotaoExcluir({ id, titulo, soIcone = false }: { id: string; titulo: string; /** Lixeira redonda, na barra de ações do detalhe */ soIcone?: boolean }) {
  const janela = useRef<HTMLDialogElement>(null);
  const idTitulo = useId();
  const [excluindo, iniciar] = useTransition();
  const [erro, setErro] = useState<string>();

  const abrir = () => {
    setErro(undefined);
    janela.current?.showModal();
  };

  return (
    <>
      {soIcone ? (
        <button type="button" onClick={abrir} aria-label="Excluir" title="Excluir" className={`${botaoSecundario} w-12 flex-none px-0! text-erro!`}>
          <IconLixeira size={20} className="flex-none" />
        </button>
      ) : (
        <div className="flex flex-col items-center border-t border-line pt-6">
          <button type="button" onClick={abrir} className="pressionavel min-h-12 rounded-full px-5 text-sm font-extrabold text-erro">
            Excluir item
          </button>
        </div>
      )}

      {/* Enquanto apaga, a janela não fecha (nem com Esc): o resultado aparece nela */}
      <dialog ref={janela} aria-labelledby={idTitulo} className="folha" onCancel={(e) => excluindo && e.preventDefault()}>
        <div className="flex flex-col gap-5 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 lg:pt-6">
          <span aria-hidden="true" className="mx-auto h-1 w-10 rounded-full bg-line lg:hidden" />
          <header className="flex flex-col gap-1.5">
            <h2 id={idTitulo} className="font-display text-[28px] leading-tight text-balance">
              Tem certeza que deseja excluir?
            </h2>
            <p className="text-sm text-ink-2">
              “{titulo}” some com tudo o que tem dentro: textos, fotos e planejamento. Não tem como desfazer.
            </p>
          </header>

          {erro && (
            <p role="alert" className="text-sm font-medium text-erro">
              {erro}
            </p>
          )}

          <div className="flex gap-2.5">
            <button type="button" autoFocus disabled={excluindo} onClick={() => janela.current?.close()} className={`${botaoSecundario} flex-1`}>
              Não
            </button>
            <button
              type="button"
              disabled={excluindo}
              onClick={() => iniciar(async () => setErro((await excluirItem(id))?.erro))}
              className="pressionavel flex min-h-12 flex-1 items-center justify-center rounded-full bg-erro px-5 text-[15px] font-extrabold text-bg transition-opacity disabled:opacity-60"
            >
              {excluindo ? "Excluindo…" : "Sim, excluir"}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
