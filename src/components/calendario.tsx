"use client";

import { useState } from "react";
import { hojeSP } from "@/lib/datas";

// Calendário próprio (o seletor nativo do navegador é feio e muda de um navegador para outro).
// Abre logo abaixo do campo, sem janela flutuante: funciona igual no celular, no computador e dentro de <dialog>.
// Datas sempre como texto AAAA-MM-DD (e AAAA-MM no mês), iguais às do banco.
// "Hoje" só é lido quando o painel abre (clique), nunca durante a renderização: o Next pré-renderiza
// as páginas e não aceita ler o relógio nessa hora.

const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const SEMANA = ["D", "S", "T", "Q", "Q", "S", "S"];

const dois = (n: number) => String(n).padStart(2, "0");
const texto = (ano: number, mes: number, dia: number) => `${ano}-${dois(mes + 1)}-${dois(dia)}`;

/** "16 nov 2026" */
function curta(data: string) {
  const [a, m, d] = data.split("-").map(Number);
  return `${d} ${MESES[m - 1].slice(0, 3)} ${a}`;
}

function Seta({ direcao, rotulo, aoClicar }: { direcao: "anterior" | "proximo"; rotulo: string; aoClicar: () => void }) {
  return (
    <button
      type="button"
      onClick={aoClicar}
      aria-label={rotulo}
      className="pressionavel flex size-11 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={direcao === "anterior" ? "M15 18l-6-6 6-6" : "M9 6l6 6-6 6"} />
      </svg>
    </button>
  );
}

function Painel({ children, rodape }: { children: React.ReactNode; rodape: React.ReactNode }) {
  return (
    <div className="surgir mt-2 flex flex-col gap-2 rounded-3xl border border-line bg-surface p-3 shadow-card">
      {children}
      <div className="flex justify-between border-t border-line pt-2">{rodape}</div>
    </div>
  );
}

const botaoRodape = "pressionavel min-h-11 rounded-full px-3 text-sm font-extrabold text-link transition-colors hover:bg-surface-2";

/** Botão que mostra o valor e abre/fecha o painel */
function Gatilho({
  aberto,
  aoClicar,
  partes,
}: {
  aberto: boolean;
  aoClicar: () => void;
  partes: { rotulo: string; valor?: string; vazio: string }[];
}) {
  return (
    <button
      type="button"
      onClick={aoClicar}
      aria-expanded={aberto}
      className={`flex min-h-12 w-full items-stretch rounded-[18px] border bg-surface text-left transition-colors ${
        aberto ? "border-accent" : "border-line hover:border-accent"
      }`}
    >
      {partes.map((p, i) => (
        <span key={p.rotulo} className={`flex flex-1 flex-col justify-center px-4 py-1.5 ${i > 0 ? "border-l border-line" : ""}`}>
          <span className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-ink-3">{p.rotulo}</span>
          <span className={p.valor ? "font-bold text-ink" : "text-ink-3"}>{p.valor ?? p.vazio}</span>
        </span>
      ))}
      <span className="flex items-center pr-4 text-ink-3" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="5" width="18" height="16" rx="3" />
          <path d="M3 10h18M8 3v4M16 3v4" />
        </svg>
      </span>
    </button>
  );
}

/**
 * Campo de data. Com `nomeFim`, vira escolha de período (ida e volta): primeiro toque marca a ida,
 * o segundo a volta.
 */
export function CampoData({
  nome,
  nomeFim,
  inicial,
  inicialFim,
  rotulo = "Dia",
  max,
}: {
  nome: string;
  nomeFim?: string;
  inicial?: string;
  inicialFim?: string;
  rotulo?: string;
  /** Última data permitida (AAAA-MM-DD), ex.: hoje, para "quando foram" */
  max?: string;
}) {
  const periodo = Boolean(nomeFim);
  const [inicio, setInicio] = useState(inicial ?? "");
  const [fim, setFim] = useState(periodo ? (inicialFim ?? "") : "");
  const [hoje, setHoje] = useState<string>();
  const aberto = hoje !== undefined;
  const [mesVisto, setMesVisto] = useState({ ano: 0, mes: 0 });

  function alternar() {
    if (aberto) return setHoje(undefined);
    const h = hojeSP();
    const base = inicio || h;
    setMesVisto({ ano: Number(base.slice(0, 4)), mes: Number(base.slice(5, 7)) - 1 });
    setHoje(h);
  }
  const fechar = () => setHoje(undefined);

  const { ano, mes } = mesVisto;
  const primeiroDia = new Date(Date.UTC(ano, mes, 1)).getUTCDay();
  const diasNoMes = new Date(Date.UTC(ano, mes + 1, 0)).getUTCDate();

  function mudarMes(delta: number) {
    const d = new Date(Date.UTC(ano, mes + delta, 1));
    setMesVisto({ ano: d.getUTCFullYear(), mes: d.getUTCMonth() });
  }

  function escolher(dia: string) {
    if (!periodo) {
      setInicio(dia);
      fechar();
      return;
    }
    // Período: sem ida (ou já com ida e volta, ou tocou antes da ida) → recomeça pela ida
    if (!inicio || fim || dia < inicio) {
      setInicio(dia);
      setFim("");
    } else {
      setFim(dia);
      fechar();
    }
  }

  const escolhendoVolta = periodo && Boolean(inicio) && !fim;

  return (
    <div>
      <input type="hidden" name={nome} value={inicio} />
      {nomeFim && <input type="hidden" name={nomeFim} value={fim} />}

      <Gatilho
        aberto={aberto}
        aoClicar={alternar}
        partes={
          periodo
            ? [
                { rotulo: "Ida", valor: inicio ? curta(inicio) : undefined, vazio: "escolher" },
                { rotulo: "Volta", valor: fim ? curta(fim) : undefined, vazio: inicio ? "escolher" : "–" },
              ]
            : [{ rotulo, valor: inicio ? curta(inicio) : undefined, vazio: "escolher" }]
        }
      />

      {aberto && (
        <Painel
          rodape={
            <>
              <button
                type="button"
                className={botaoRodape}
                onClick={() => {
                  setInicio("");
                  setFim("");
                }}
              >
                Limpar
              </button>
              {escolhendoVolta ? (
                <span className="flex items-center px-3 text-sm text-ink-2">agora toque na volta</span>
              ) : (
                <button
                  type="button"
                  className={botaoRodape}
                  onClick={() => setMesVisto({ ano: Number(hoje!.slice(0, 4)), mes: Number(hoje!.slice(5, 7)) - 1 })}
                >
                  Ir para hoje
                </button>
              )}
            </>
          }
        >
          <div className="flex items-center justify-between">
            <Seta direcao="anterior" rotulo="Mês anterior" aoClicar={() => mudarMes(-1)} />
            <span className="font-display text-lg capitalize">
              {MESES[mes]} {ano}
            </span>
            <Seta direcao="proximo" rotulo="Próximo mês" aoClicar={() => mudarMes(1)} />
          </div>

          <div className="grid grid-cols-7 text-center text-[11px] font-extrabold text-ink-3" aria-hidden="true">
            {SEMANA.map((d, i) => (
              <span key={i} className="py-1">
                {d}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-y-1">
            {Array.from({ length: primeiroDia }, (_, i) => (
              <span key={`v${i}`} />
            ))}
            {Array.from({ length: diasNoMes }, (_, i) => {
              const dia = texto(ano, mes, i + 1);
              const ponta = dia === inicio || dia === fim;
              const noMeio = periodo && inicio && fim && dia > inicio && dia < fim;
              const bloqueado = Boolean(max && dia > max);
              // Faixa do período: liga a ida à volta por trás dos números
              const faixa = periodo && inicio && fim && inicio !== fim && (noMeio || ponta);
              return (
                <span
                  key={dia}
                  className={`relative flex justify-center ${
                    faixa
                      ? `bg-selo ${dia === inicio ? "rounded-l-[12px]" : ""} ${dia === fim ? "rounded-r-[12px]" : ""}`
                      : ""
                  }`}
                >
                  <button
                    type="button"
                    disabled={bloqueado}
                    aria-pressed={ponta}
                    aria-label={`${i + 1} de ${MESES[mes]} de ${ano}`}
                    onClick={() => escolher(dia)}
                    className={`flex size-10 items-center justify-center rounded-[12px] text-[15px] font-semibold transition-colors disabled:opacity-25 ${
                      ponta
                        ? "bg-primary font-extrabold text-on-primary"
                        : noMeio
                          ? "text-on-selo"
                          : dia === hoje
                            ? "font-extrabold text-link ring-1 ring-accent ring-inset"
                            : "text-ink hover:bg-surface-2"
                    }`}
                  >
                    {i + 1}
                  </button>
                </span>
              );
            })}
          </div>
        </Painel>
      )}
    </div>
  );
}

/** Campo de mês (AAAA-MM): grade com os 12 meses e setas para o ano */
export function CampoMes({ nome, inicial }: { nome: string; inicial?: string }) {
  const [valor, setValor] = useState(inicial ?? "");
  const [mesAtual, setMesAtual] = useState<string>();
  const aberto = mesAtual !== undefined;
  const [ano, setAno] = useState(0);

  function alternar() {
    if (aberto) return setMesAtual(undefined);
    const atual = hojeSP().slice(0, 7);
    setAno(Number((valor || atual).slice(0, 4)));
    setMesAtual(atual);
  }

  return (
    <div>
      <input type="hidden" name={nome} value={valor} />
      <Gatilho
        aberto={aberto}
        aoClicar={alternar}
        partes={[
          {
            rotulo: "Mês",
            valor: valor ? `${MESES[Number(valor.slice(5, 7)) - 1]} de ${valor.slice(0, 4)}` : undefined,
            vazio: "escolher",
          },
        ]}
      />

      {aberto && (
        <Painel
          rodape={
            <>
              <button type="button" className={botaoRodape} onClick={() => setValor("")}>
                Limpar
              </button>
              <button
                type="button"
                className={botaoRodape}
                onClick={() => {
                  setValor(mesAtual!);
                  setMesAtual(undefined);
                }}
              >
                Este mês
              </button>
            </>
          }
        >
          <div className="flex items-center justify-between">
            <Seta direcao="anterior" rotulo="Ano anterior" aoClicar={() => setAno(ano - 1)} />
            <span className="font-display text-lg">{ano}</span>
            <Seta direcao="proximo" rotulo="Próximo ano" aoClicar={() => setAno(ano + 1)} />
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {MESES.map((m, i) => {
              const v = `${ano}-${dois(i + 1)}`;
              const escolhido = v === valor;
              return (
                <button
                  key={m}
                  type="button"
                  aria-pressed={escolhido}
                  aria-label={`${m} de ${ano}`}
                  onClick={() => {
                    setValor(v);
                    setMesAtual(undefined);
                  }}
                  className={`pressionavel min-h-11 rounded-full text-[15px] font-semibold capitalize transition-colors ${
                    escolhido
                      ? "bg-primary font-extrabold text-on-primary"
                      : v === mesAtual
                        ? "font-extrabold text-link ring-1 ring-accent ring-inset"
                        : "text-ink hover:bg-surface-2"
                  }`}
                >
                  {m.slice(0, 3)}
                </button>
              );
            })}
          </div>
        </Painel>
      )}
    </div>
  );
}
