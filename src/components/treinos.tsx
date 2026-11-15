"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { distancia, duracao, nomeQuem, temDistancia, type QuemTreinou, type Treino } from "@/lib/treinos";
import { treinoRegistrar, treinoRemover } from "@/lib/treinos-acoes";
import type { Pessoa } from "@/lib/types";
import { CampoData } from "./calendario";

const campo =
  "min-h-12 w-full rounded-2xl border border-line bg-surface px-4 text-base text-ink placeholder:text-ink-2/60 focus:border-link focus:outline-none";

const SEMANA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

/** "sáb, 14 nov" (com o ano quando não é o ano corrente da lista) */
function dia(data: string, comAno: boolean) {
  const d = new Date(`${data}T12:00:00Z`);
  return `${SEMANA[d.getUTCDay()]}, ${d.getUTCDate()} ${MESES[d.getUTCMonth()]}${comAno ? ` ${d.getUTCFullYear()}` : ""}`;
}

const VISIVEIS = 6;

export function Treinos({
  itemId,
  treinos,
  hoje,
  eu,
  modalidade,
}: {
  itemId: string;
  treinos: Treino[];
  hoje: string;
  eu: Pessoa;
  /** Corrida, Tênis... decide se o registro pede distância */
  modalidade?: string;
}) {
  const router = useRouter();
  const janela = useRef<HTMLDialogElement>(null);
  const [ocupado, iniciar] = useTransition();
  const [erro, setErro] = useState<string>();
  const [quem, setQuem] = useState<QuemTreinou>("os_dois");
  const [todos, setTodos] = useState(false);
  // Recria o formulário a cada abertura (data de hoje, campos limpos)
  const [abertura, setAbertura] = useState(0);

  function executar(acao: () => Promise<{ erro?: string }>, depois?: () => void) {
    setErro(undefined);
    iniciar(async () => {
      const r = await acao();
      if (r.erro) return setErro(r.erro);
      depois?.();
      router.refresh();
    });
  }

  const ultimo = treinos[0];
  const anoAtual = hoje.slice(0, 4);
  const lista = todos ? treinos : treinos.slice(0, VISIVEIS);

  return (
    <section className="flex flex-col gap-2.5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-xl">Treinos</h2>
        {ultimo && (
          <span className="text-sm text-ink-2">
            {treinos.length} {treinos.length === 1 ? "treino" : "treinos"} · o último foi {dia(ultimo.data, ultimo.data.slice(0, 4) !== anoAtual)}
          </span>
        )}
      </div>

      {treinos.length === 0 ? (
        <p className="font-hand text-xl text-ink-2">quando rolar o primeiro, registrem aqui</p>
      ) : (
        <ul className="flex flex-col rounded-[20px] bg-surface px-4 py-1 shadow-soft">
          {lista.map((t) => (
            <li key={t.id} className="flex items-center gap-2 border-b border-line py-2.5 last:border-0">
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="flex flex-wrap items-baseline gap-x-2">
                  <span className="font-semibold">{dia(t.data, t.data.slice(0, 4) !== anoAtual)}</span>
                  {(t.duracaoMin || t.distanciaKm) && (
                    <span className="font-display text-[15px] text-accent-text">
                      {[t.duracaoMin && duracao(t.duracaoMin), t.distanciaKm && distancia(t.distanciaKm)].filter(Boolean).join(" · ")}
                    </span>
                  )}
                  <span className="text-[13px] text-ink-2">{nomeQuem[t.quem]}</span>
                </span>
                {t.observacao && <span className="text-sm leading-relaxed text-ink-2">{t.observacao}</span>}
              </div>
              <button
                type="button"
                disabled={ocupado}
                aria-label={`Apagar o treino de ${dia(t.data, true)}`}
                onClick={() => {
                  if (window.confirm("Apagar este treino?")) executar(() => treinoRemover(t.id));
                }}
                className="flex size-10 flex-none items-center justify-center rounded-full text-ink-2 hover:bg-surface-2 hover:text-ink dark:hover:bg-line"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      )}

      {treinos.length > VISIVEIS && (
        <button type="button" onClick={() => setTodos(!todos)} className="min-h-9 self-start px-1 text-sm font-bold text-link">
          {todos ? "Mostrar menos" : `Ver todos os ${treinos.length}`}
        </button>
      )}

      <button
        type="button"
        onClick={() => {
          setErro(undefined);
          setQuem("os_dois");
          setAbertura((n) => n + 1);
          janela.current?.showModal();
        }}
        className="min-h-12 rounded-full bg-primary font-bold text-on-primary"
      >
        Registrar treino
      </button>
      {erro && (
        <p role="alert" className="text-sm font-medium text-dot-evento">
          {erro}
        </p>
      )}

      <dialog
        ref={janela}
        aria-labelledby="titulo-treino"
        className="mx-auto mb-0 mt-auto w-full max-w-xl rounded-t-[28px] bg-bg p-0 text-ink backdrop:bg-black/45 lg:my-auto lg:rounded-[28px]"
      >
        <form
          key={abertura}
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            executar(
              () => treinoRegistrar(itemId, fd),
              () => janela.current?.close(),
            );
          }}
          className="flex flex-col gap-5 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-6"
        >
          <h2 id="titulo-treino" className="font-display text-[28px] leading-tight">
            Treino feito
          </h2>

          <CampoData nome="data" inicial={hoje} rotulo="Quando foi" max={hoje} />

          <fieldset className="flex flex-col">
            <legend className="mb-1.5 text-sm font-semibold text-ink-2">Quem foi</legend>
            <input type="hidden" name="quem" value={quem} />
            <div className="flex gap-1 rounded-full bg-surface-2 p-1">
              {/* "Os dois" primeiro; depois quem está registrando, depois o outro */}
              {(["os_dois", eu, eu === "renan" ? "ingrid" : "renan"] as QuemTreinou[]).map((q) => (
                <button
                  key={q}
                  type="button"
                  aria-pressed={q === quem}
                  onClick={() => setQuem(q)}
                  className={`min-h-10 flex-1 rounded-full text-sm transition-colors ${
                    q === quem ? "bg-surface font-bold text-ink shadow-soft dark:bg-line" : "font-semibold text-ink-2 hover:text-ink"
                  }`}
                >
                  {q === eu ? "Só eu" : nomeQuem[q]}
                </button>
              ))}
            </div>
          </fieldset>

          <div className={`grid gap-3 ${temDistancia(modalidade) ? "grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]" : ""}`}>
            <fieldset className="flex min-w-0 flex-col">
              <legend className="mb-1.5 flex w-full items-baseline justify-between">
                <span className="text-sm font-semibold text-ink-2">Tempo</span>
                <span className="text-xs text-ink-2/80">opcional</span>
              </legend>
              <div className="flex gap-2">
                <select name="horas" defaultValue="0" aria-label="Horas" className={`${campo} px-3`}>
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((h) => (
                    <option key={h} value={h}>
                      {h} h
                    </option>
                  ))}
                </select>
                <select name="minutos" defaultValue="0" aria-label="Minutos" className={`${campo} px-3`}>
                  {[0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].map((m) => (
                    <option key={m} value={m}>
                      {m} min
                    </option>
                  ))}
                </select>
              </div>
            </fieldset>

            {temDistancia(modalidade) && (
              <label className="flex min-w-0 flex-col gap-1.5">
                <span className="flex items-baseline justify-between">
                  <span className="text-sm font-semibold text-ink-2">Distância</span>
                  <span className="text-xs text-ink-2/80">km</span>
                </span>
                <input name="distancia" inputMode="decimal" placeholder="Ex.: 5" className={campo} />
              </label>
            )}
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="flex items-baseline justify-between">
              <span className="text-sm font-semibold text-ink-2">Observação</span>
              <span className="text-xs text-ink-2/80">opcional</span>
            </span>
            <input name="observacao" maxLength={300} placeholder="Como foi?" className={campo} />
          </label>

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
            <button type="submit" disabled={ocupado} className="min-h-[52px] flex-[1.6] rounded-full bg-primary font-bold text-on-primary disabled:opacity-60">
              {ocupado ? "Salvando…" : "Registrar"}
            </button>
          </div>
        </form>
      </dialog>
    </section>
  );
}
