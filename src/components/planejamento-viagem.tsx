"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { categoriasOrcamento, type LinhaOrcamento, type MalaItem, type RoteiroItem } from "@/lib/viagem";
import {
  malaAdicionar,
  malaBasicaAdicionar,
  malaMarcar,
  malaRemover,
  orcamentoSalvar,
  roteiroAdicionar,
  roteiroRemover,
} from "@/lib/viagem-acoes";

const campo =
  "min-h-11 w-full rounded-2xl border border-line bg-surface px-3.5 text-base text-ink placeholder:text-ink-2/60 focus:border-link focus:outline-none";

/** 1800 → "1.800"; 640.5 → "640,50" (centavos só quando existem) */
const reais = (n: number) =>
  n.toLocaleString("pt-BR", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });

function Bloco({ titulo, extra, children }: { titulo: string; extra?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2.5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-xl">{titulo}</h2>
        {extra}
      </div>
      {children}
    </section>
  );
}

function Remover({ rotulo, aoClicar }: { rotulo: string; aoClicar: () => void }) {
  return (
    <button
      type="button"
      onClick={aoClicar}
      aria-label={rotulo}
      className="flex size-10 flex-none items-center justify-center rounded-full text-ink-2 hover:bg-surface-2 hover:text-ink dark:hover:bg-line"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
        <path d="M6 6l12 12M18 6L6 18" />
      </svg>
    </button>
  );
}

/** Executa uma ação do servidor, mostra o erro se houver e atualiza a tela */
function useAcao() {
  const router = useRouter();
  const [ocupado, iniciar] = useTransition();
  const [erro, setErro] = useState<string>();

  function executar(acao: () => Promise<{ erro?: string }>, depois?: () => void) {
    setErro(undefined);
    iniciar(async () => {
      const r = await acao();
      if (r.erro) return setErro(r.erro);
      depois?.();
      router.refresh();
    });
  }
  return { executar, ocupado, erro };
}

function Erro({ texto }: { texto?: string }) {
  return texto ? (
    <p role="alert" className="text-sm font-medium text-dot-evento">
      {texto}
    </p>
  ) : null;
}

// ---------------------------------------------------------------------------
// Mala
// ---------------------------------------------------------------------------

export function Mala({ itemId, itens }: { itemId: string; itens: MalaItem[] }) {
  const { executar, ocupado, erro } = useAcao();
  const [novo, setNovo] = useState("");
  // Marcar responde na hora; o servidor confirma em seguida
  const [marcados, setMarcados] = useState<Record<string, boolean>>({});
  const pronto = (i: MalaItem) => marcados[i.id] ?? i.pronto;
  const prontos = itens.filter(pronto).length;

  return (
    <Bloco titulo="Mala" extra={itens.length > 0 && <span className="text-sm text-ink-2">{prontos} de {itens.length}</span>}>
      {itens.length > 0 && (
        <ul className="flex flex-col rounded-[20px] bg-surface px-2 py-1 shadow-soft">
          {itens.map((i) => (
            <li key={i.id} className="flex items-center gap-1 border-b border-line last:border-0">
              <label className="flex min-h-12 flex-1 cursor-pointer items-center gap-3 px-2">
                <input
                  type="checkbox"
                  checked={pronto(i)}
                  onChange={(e) => {
                    const valor = e.target.checked;
                    setMarcados((m) => ({ ...m, [i.id]: valor }));
                    executar(() => malaMarcar(i.id, valor));
                  }}
                  className="size-5 flex-none accent-(--primary)"
                />
                <span className={pronto(i) ? "text-ink-2 line-through" : ""}>{i.descricao}</span>
              </label>
              <Remover rotulo={`Tirar ${i.descricao} da mala`} aoClicar={() => executar(() => malaRemover(i.id))} />
            </li>
          ))}
        </ul>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (novo.trim()) executar(() => malaAdicionar(itemId, [novo]), () => setNovo(""));
        }}
        className="flex gap-2"
      >
        <input value={novo} onChange={(e) => setNovo(e.target.value)} placeholder="O que não pode faltar?" maxLength={80} aria-label="Novo item da mala" className={campo} />
        <button type="submit" disabled={ocupado || !novo.trim()} className="min-h-11 flex-none rounded-2xl bg-surface-2 px-4 font-bold text-ink disabled:opacity-50 dark:bg-line">
          Pôr
        </button>
      </form>

      {itens.length === 0 && (
        <button
          type="button"
          disabled={ocupado}
          onClick={() => executar(() => malaBasicaAdicionar(itemId))}
          className="min-h-10 self-start rounded-full border-[1.5px] border-line px-4 text-sm font-bold text-ink hover:bg-surface disabled:opacity-60"
        >
          Começar com a lista básica
        </button>
      )}
      <Erro texto={erro} />
    </Bloco>
  );
}

// ---------------------------------------------------------------------------
// Roteiro
// ---------------------------------------------------------------------------

const SEMANA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

/** "sáb, 16 nov" para o dia N da viagem */
function dataDoDia(inicio: string | undefined, dia: number) {
  if (!inicio) return undefined;
  const d = new Date(`${inicio}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dia - 1);
  return `${SEMANA[d.getUTCDay()]}, ${d.getUTCDate()} ${MESES[d.getUTCMonth()]}`;
}

function DiaDoRoteiro({ itemId, dia, data, itens }: { itemId: string; dia: number; data?: string; itens: RoteiroItem[] }) {
  const { executar, ocupado, erro } = useAcao();
  const [aberto, setAberto] = useState(false);
  const [texto, setTexto] = useState("");
  const [hora, setHora] = useState("");

  return (
    <li className="grid grid-cols-[18px_minmax(0,1fr)] gap-2.5">
      <div className="flex flex-col items-center">
        <span className="mt-1.5 size-2.5 rounded-full bg-dot-viagem" />
        <span className="w-[1.5px] flex-1 bg-line" />
      </div>
      <div className="flex flex-col gap-1.5 pb-4">
        <h3 className="flex items-baseline gap-2">
          <span className="text-xs font-bold uppercase tracking-[0.12em] text-ink-2">Dia {dia}</span>
          {data && <span className="text-[13px] text-ink-2">{data}</span>}
        </h3>

        {itens.length > 0 && (
          <ul className="flex flex-col">
            {itens.map((r) => (
              <li key={r.id} className="flex items-center gap-2">
                <span className="min-w-0 flex-1 leading-relaxed">
                  {r.hora && <span className="mr-2 font-display text-[15px] text-accent-text">{r.hora}</span>}
                  {r.descricao}
                </span>
                <Remover rotulo={`Tirar "${r.descricao}" do roteiro`} aoClicar={() => executar(() => roteiroRemover(r.id))} />
              </li>
            ))}
          </ul>
        )}

        {aberto ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!texto.trim()) return;
              executar(
                () => roteiroAdicionar(itemId, dia, texto, hora),
                () => {
                  setTexto("");
                  setHora("");
                },
              );
            }}
            className="flex flex-col gap-2"
          >
            <input value={texto} onChange={(e) => setTexto(e.target.value)} autoFocus maxLength={300} placeholder="Ex.: Trilha até a praia do Sono" aria-label={`O que fazer no dia ${dia}`} className={campo} />
            <div className="flex items-center gap-2">
              <input
                type="time"
                value={hora}
                onChange={(e) => setHora(e.target.value)}
                aria-label="Horário (opcional)"
                className={`${campo} w-[7.25rem] flex-none px-2.5`}
              />
              <button type="button" onClick={() => setAberto(false)} className="ml-auto min-h-11 rounded-full px-2 text-sm font-bold text-ink-2">
                Fechar
              </button>
              <button type="submit" disabled={ocupado || !texto.trim()} className="min-h-11 rounded-full bg-primary px-4 text-sm font-bold text-on-primary disabled:opacity-50">
                Adicionar
              </button>
            </div>
          </form>
        ) : (
          <button type="button" onClick={() => setAberto(true)} className="-ml-1 min-h-9 self-start px-1 text-sm font-bold text-link">
            + adicionar{itens.length === 0 ? " o que fazer" : ""}
          </button>
        )}
        <Erro texto={erro} />
      </div>
    </li>
  );
}

export function Roteiro({ itemId, itens, inicio, dias }: { itemId: string; itens: RoteiroItem[]; inicio?: string; dias?: number }) {
  // Dias da viagem pelas datas; sem datas, o que já foi preenchido (mínimo de 1) e o botão de adicionar dia
  const preenchidos = Math.max(0, ...itens.map((r) => r.dia));
  const [extras, setExtras] = useState(0);
  const total = Math.min(60, Math.max(dias ?? 1, preenchidos) + extras);

  return (
    <Bloco titulo="Roteiro">
      <ol className="flex flex-col">
        {Array.from({ length: total }, (_, i) => i + 1).map((dia) => (
          <DiaDoRoteiro key={dia} itemId={itemId} dia={dia} data={dataDoDia(inicio, dia)} itens={itens.filter((r) => r.dia === dia)} />
        ))}
      </ol>
      {!dias && total < 60 && (
        <button
          type="button"
          onClick={() => setExtras(extras + 1)}
          className="-mt-2 min-h-10 self-start rounded-full border-[1.5px] border-line px-4 text-sm font-bold text-ink hover:bg-surface"
        >
          Mais um dia
        </button>
      )}
    </Bloco>
  );
}

// ---------------------------------------------------------------------------
// Orçamento
// ---------------------------------------------------------------------------

export function Orcamento({ itemId, linhas, feito }: { itemId: string; linhas: LinhaOrcamento[]; feito: boolean }) {
  const { executar, ocupado, erro } = useAcao();
  const [editando, setEditando] = useState(false);
  const de = (id: string) => linhas.find((l) => l.categoria === id);
  const total = (campo: "previsto" | "gasto") => linhas.reduce((soma, l) => soma + (l[campo] ?? 0), 0);
  const temGasto = linhas.some((l) => l.gasto !== undefined);
  const diferenca = total("gasto") - total("previsto");

  if (!editando) {
    return (
      <Bloco
        titulo="Orçamento"
        extra={
          <button type="button" onClick={() => setEditando(true)} className="min-h-9 px-1 text-sm font-bold text-link">
            {linhas.length ? "Editar" : "Preencher"}
          </button>
        }
      >
        {linhas.length === 0 ? (
          <p className="font-hand text-xl text-ink-2">quanto vai em transporte, hospedagem, comida…</p>
        ) : (
          <div className="overflow-hidden rounded-[20px] bg-surface shadow-soft">
            <table className="w-full text-[15px]">
              <thead>
                <tr className="text-right text-[11px] font-bold uppercase tracking-[0.12em] text-ink-2">
                  <th className="px-4 pb-1 pt-3 text-left font-bold">Categoria</th>
                  <th className="px-2 pb-1 pt-3 font-bold">Previsto</th>
                  <th className="px-4 pb-1 pt-3 font-bold">Gasto</th>
                </tr>
              </thead>
              <tbody>
                {categoriasOrcamento
                  .filter((c) => de(c.id))
                  .map((c) => (
                    <tr key={c.id} className="border-t border-line text-right">
                      <th scope="row" className="px-4 py-2.5 text-left font-semibold">
                        {c.nome}
                      </th>
                      <td className="px-2 py-2.5 text-ink-2">{de(c.id)?.previsto !== undefined ? reais(de(c.id)!.previsto!) : "–"}</td>
                      <td className="px-4 py-2.5">{de(c.id)?.gasto !== undefined ? reais(de(c.id)!.gasto!) : "–"}</td>
                    </tr>
                  ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-line text-right font-display text-lg">
                  <th scope="row" className="px-4 py-3 text-left font-normal">
                    Total
                  </th>
                  <td className="px-2 py-3 text-ink-2">{reais(total("previsto"))}</td>
                  <td className="px-4 py-3">{temGasto ? reais(total("gasto")) : "–"}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
        {temGasto && total("previsto") > 0 && (
          <p className="text-sm text-ink-2">
            {diferenca > 0
              ? `Passou R$ ${reais(diferenca)} do previsto.`
              : diferenca < 0
                ? `Sobrou R$ ${reais(-diferenca)} do previsto.`
                : "Bateu certinho com o previsto."}
          </p>
        )}
      </Bloco>
    );
  }

  return (
    <Bloco titulo="Orçamento">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          executar(() => orcamentoSalvar(itemId, fd), () => setEditando(false));
        }}
        className="flex flex-col gap-3"
      >
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] items-center gap-x-2 gap-y-2">
          <span />
          <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-2">Previsto (R$)</span>
          <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-2">Gasto (R$)</span>
          {categoriasOrcamento.map((c) => (
            <div key={c.id} className="contents">
              <span className="font-semibold">{c.nome}</span>
              <input name={`previsto_${c.id}`} inputMode="decimal" defaultValue={de(c.id)?.previsto?.toLocaleString("pt-BR")} aria-label={`${c.nome}: previsto`} className={campo} />
              <input name={`gasto_${c.id}`} inputMode="decimal" defaultValue={de(c.id)?.gasto?.toLocaleString("pt-BR")} placeholder={feito ? "" : "depois"} aria-label={`${c.nome}: gasto`} className={campo} />
            </div>
          ))}
        </div>
        <p className="text-[13px] text-ink-2">Os totais viram o orçamento e o gasto da viagem que aparecem no resto do site.</p>
        <Erro texto={erro} />
        <div className="flex gap-2">
          <button type="button" onClick={() => setEditando(false)} className="min-h-11 flex-1 rounded-full border-[1.5px] border-line text-sm font-bold text-ink">
            Cancelar
          </button>
          <button type="submit" disabled={ocupado} className="min-h-11 flex-[1.6] rounded-full bg-primary text-sm font-bold text-on-primary disabled:opacity-60">
            {ocupado ? "Salvando…" : "Salvar"}
          </button>
        </div>
      </form>
    </Bloco>
  );
}
