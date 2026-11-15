"use client";

import Link from "next/link";
import { useActionState, useState, useTransition } from "react";
import { buscarLugares, type EstadoFormulario, type Lugar } from "@/lib/itens-acoes";
import { CampoData, CampoMes } from "./calendario";
import type { Item, ItemStatus, ItemTipo } from "@/lib/types";

type Quando = "data" | "mes" | "nenhum";
type Acao = (anterior: EstadoFormulario, fd: FormData) => Promise<EstadoFormulario>;

const tipos: { id: ItemTipo; nome: string; exemplo: string; cor: string }[] = [
  { id: "viagem", nome: "Viagem", exemplo: "praia, cidade, país", cor: "bg-dot-viagem" },
  { id: "role", nome: "Rolê", exemplo: "restaurante, bar, parque", cor: "bg-dot-role" },
  { id: "evento", nome: "Evento", exemplo: "show, peça, exposição", cor: "bg-dot-evento" },
  { id: "esporte", nome: "Esporte", exemplo: "corrida, tênis, natação", cor: "bg-dot-esporte" },
];

// No esporte, "ir" não combina: os rótulos mudam, o status gravado é o mesmo
const opcoesStatusDe = (tipo: ItemTipo | ""): { id: ItemStatus; nome: string }[] =>
  tipo === "esporte"
    ? [
        { id: "quero_ir", nome: "Queremos" },
        { id: "planejado", nome: "Marcado" },
        { id: "feito", nome: "Já fizemos" },
      ]
    : [
        { id: "quero_ir", nome: "Quero ir" },
        { id: "planejado", nome: "Planejado" },
        { id: "feito", nome: "Já fomos" },
      ];

const exemplosTitulo: Record<ItemTipo, string> = {
  viagem: "Ex.: Chapada Diamantina",
  role: "Ex.: Bar do Juarez",
  evento: "Ex.: Show do Djavan",
  esporte: "Ex.: Jogar tênis",
};

const categorias = ["Restaurante", "Bar", "Café", "Parque", "Mirante", "Trilha", "Museu", "Outro"];
const modalidades = ["Corrida", "Caminhada", "Tênis", "Natação", "Academia", "Bike", "Dança", "Outro"];

const rotuloValor: Record<ItemTipo, string> = {
  viagem: "Orçamento (R$)",
  role: "Quanto custa, mais ou menos (R$)",
  evento: "Ingresso (R$)",
  esporte: "Quanto custa, por mês ou por aula (R$)",
};

const campo =
  "min-h-12 w-full rounded-2xl border border-line bg-surface px-4 text-base text-ink placeholder:text-ink-2/60 focus:border-link focus:outline-none";

function Rotulo({ children, dica }: { children: React.ReactNode; dica?: string }) {
  return (
    <span className="flex items-baseline justify-between gap-3">
      <span className="text-sm font-semibold text-ink-2">{children}</span>
      {dica && <span className="text-xs text-ink-2/80">{dica}</span>}
    </span>
  );
}

/** Botões de escolha única (como abas pequenas) */
function Opcoes<T extends string>({
  nome,
  rotulo,
  opcoes,
  valor,
  aoMudar,
  pequenas = false,
}: {
  nome: string;
  rotulo: string;
  opcoes: { id: T; nome: string }[];
  valor: T | "";
  aoMudar: (v: T) => void;
  pequenas?: boolean;
}) {
  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="mb-1.5 text-sm font-semibold text-ink-2">{rotulo}</legend>
      <input type="hidden" name={nome} value={valor} />
      <div className={pequenas ? "flex flex-wrap gap-2" : "flex gap-1 rounded-full bg-surface-2 p-1"}>
        {opcoes.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={o.id === valor}
            onClick={() => aoMudar(o.id)}
            className={
              pequenas
                ? `min-h-10 rounded-full border px-3.5 text-sm font-semibold transition-colors ${
                    o.id === valor ? "border-primary bg-primary text-on-primary" : "border-line text-ink-2 hover:text-ink"
                  }`
                : `min-h-10 flex-1 rounded-full text-sm transition-colors ${
                    o.id === valor ? "bg-surface font-bold text-ink shadow-soft dark:bg-line" : "font-semibold text-ink-2 hover:text-ink"
                  }`
            }
          >
            {o.nome}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function quandoInicial(item?: Item): Quando {
  if (item?.dataInicio) return "data";
  if (item?.mesEstimado) return "mes";
  if (item) return "nenhum";
  return "nenhum";
}

export function FormularioItem({
  item,
  acao,
  cancelar,
  rodape,
  statusInicial,
}: {
  /** Item existente (editar); vazio para criar */
  item?: Item;
  acao: Acao;
  cancelar: string;
  rodape?: React.ReactNode;
  /** Status já escolhido ao criar (vem dos atalhos das listas vazias) */
  statusInicial?: ItemStatus;
}) {
  const [estado, enviar, salvando] = useActionState(acao, {});
  const [, iniciar] = useTransition();

  const [tipo, setTipo] = useState<ItemTipo | "">(item?.tipo ?? "");
  const [titulo, setTitulo] = useState(item?.titulo ?? "");
  const [status, setStatus] = useState<ItemStatus>(item?.status ?? statusInicial ?? "quero_ir");
  const [quando, setQuando] = useState<Quando>(quandoInicial(item));
  // Editando, os detalhes já vêm abertos; criando, só se pedir (ou se voltar erro)
  const [detalhes, setDetalhes] = useState(Boolean(item) || statusInicial === "planejado" || statusInicial === "feito");
  const [categoria, setCategoria] = useState(item?.categoria ?? "");
  const [faixa, setFaixa] = useState(item?.faixaPreco ? String(item.faixaPreco) : "");

  // Lugar
  const [local, setLocal] = useState(item?.local ?? "");
  const [lugar, setLugar] = useState<Pick<Lugar, "pais" | "uf" | "coordenadas"> | undefined>(
    item?.coordenadas ? { pais: item.pais, uf: item.uf, coordenadas: item.coordenadas } : undefined,
  );
  const temPosicao = Boolean(lugar?.coordenadas);
  const [busca, setBusca] = useState("");
  const [resultados, setResultados] = useState<Lugar[] | undefined>();
  const [erroBusca, setErroBusca] = useState<string>();
  const [buscando, iniciarBusca] = useTransition();

  function escolherTipo(novo: ItemTipo) {
    setTipo(novo);
  }

  function pesquisar() {
    if (!tipo) return;
    setErroBusca(undefined);
    iniciarBusca(async () => {
      const r = await buscarLugares(busca || titulo, tipo);
      setResultados(r.lugares);
      setErroBusca(r.erro ?? (r.lugares?.length === 0 ? "Não achei esse lugar. Tente outro nome, ou escreva à mão abaixo." : undefined));
    });
  }

  function escolherLugar(l: Lugar) {
    setLugar({ pais: l.pais, uf: l.uf, coordenadas: l.coordenadas });
    setLocal(l.local);
    if (!titulo.trim()) setTitulo(l.titulo);
    setResultados(undefined);
    setBusca("");
  }

  function aoEnviar(e: React.FormEvent<HTMLFormElement>) {
    // Envio manual (sem action={...}) para o formulário não ser limpo quando volta um erro
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    iniciar(() => enviar(fd));
  }

  const opcoesStatus = opcoesStatusDe(tipo).concat(
    // "Deixar pra lá" só faz sentido para o que já existe
    item ? [{ id: "descartado", nome: "Deixar pra lá" }] : [],
  );
  const aberto = detalhes || Boolean(estado.erro);

  return (
    <form onSubmit={aoEnviar} className="flex flex-col gap-6">
      {/* 1. Tipo */}
      <fieldset className="flex flex-col">
        <legend className="mb-2.5 text-sm font-semibold text-ink-2">O que é?</legend>
        <input type="hidden" name="tipo" value={tipo} />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {tipos.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={t.id === tipo}
              onClick={() => escolherTipo(t.id)}
              className={`flex min-h-[88px] flex-col items-start justify-between gap-2 rounded-[20px] border-[1.5px] p-3 text-left transition-colors ${
                t.id === tipo ? "border-link bg-surface shadow-card" : "border-line hover:bg-surface"
              }`}
            >
              <span className={`size-3 rounded-full ${t.cor}`} />
              <span className="flex flex-col">
                <span className="font-display text-lg leading-tight">{t.nome}</span>
                <span className="text-[11px] leading-snug text-ink-2">{t.exemplo}</span>
              </span>
            </button>
          ))}
        </div>
      </fieldset>

      {tipo && (
        <>
          {/* 2. Nome */}
          <label className="flex flex-col gap-1.5">
            <Rotulo>Nome</Rotulo>
            <input
              name="titulo"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder={exemplosTitulo[tipo]}
              maxLength={120}
              required
              className={campo}
            />
          </label>

          {/* 3. Status */}
          <Opcoes
            nome="status"
            rotulo="Status"
            opcoes={opcoesStatus}
            valor={status}
            aoMudar={(v) => {
              setStatus(v);
              // Marcado ou feito pedem data: abre os detalhes
              if (v === "planejado" || v === "feito") setDetalhes(true);
            }}
          />

          {/* Cadastro rápido: tipo e nome bastam. O resto fica recolhido (mas continua no formulário). */}
          {!aberto && (
            <button
              type="button"
              onClick={() => setDetalhes(true)}
              className="flex min-h-12 items-center justify-between rounded-2xl border-[1.5px] border-dashed border-line px-4 text-left hover:border-link"
            >
              <span className="flex flex-col">
                <span className="font-bold">Mais detalhes</span>
                <span className="text-[13px] text-ink-2">onde fica, quando, valor, link, anotações</span>
              </span>
              <span aria-hidden="true" className="text-xl text-ink-2">+</span>
            </button>
          )}

          <div hidden={!aberto} className={aberto ? "flex flex-col gap-6" : undefined}>
          {/* 3. Onde */}
          <div className="flex flex-col gap-1.5">
            <Rotulo dica="para aparecer no mapa">Onde fica?</Rotulo>
            {/* Sem lugar escolhido na busca, mantém o país/estado que o item já tinha */}
            <input type="hidden" name="pais" value={lugar?.pais ?? item?.pais ?? "BR"} />
            <input type="hidden" name="uf" value={lugar ? (lugar.uf ?? "") : (item?.uf ?? "")} />
            <input type="hidden" name="longitude" value={lugar?.coordenadas?.[0] ?? ""} />
            <input type="hidden" name="latitude" value={lugar?.coordenadas?.[1] ?? ""} />

            {temPosicao && !resultados ? (
              <div className="flex items-center gap-3 rounded-2xl bg-surface p-3 pl-4 shadow-soft">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="flex-none text-link">
                  <path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
                  <circle cx="12" cy="10" r="2.5" />
                </svg>
                <span className="min-w-0 flex-1 text-sm">
                  <span className="block font-semibold">No mapa</span>
                  <span className="block truncate text-ink-2">{local || "lugar escolhido"}</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setLugar(undefined);
                    setResultados(undefined);
                  }}
                  className="min-h-10 rounded-full px-3 text-sm font-bold text-link"
                >
                  Trocar
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="search"
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      pesquisar();
                    }
                  }}
                  placeholder={titulo ? `Buscar "${titulo}"` : "Nome do lugar ou endereço"}
                  enterKeyHint="search"
                  aria-label="Buscar o lugar"
                  className={campo}
                />
                <button
                  type="button"
                  onClick={pesquisar}
                  disabled={buscando || !(busca || titulo).trim()}
                  className="min-h-12 flex-none rounded-2xl bg-surface-2 px-4 font-bold text-ink transition-opacity disabled:opacity-50 dark:bg-line"
                >
                  {buscando ? "…" : "Buscar"}
                </button>
              </div>
            )}

            {erroBusca && <p className="text-sm text-ink-2">{erroBusca}</p>}

            {resultados && resultados.length > 0 && (
              <ul className="flex flex-col overflow-hidden rounded-2xl bg-surface shadow-soft">
                {resultados.map((l) => (
                  <li key={l.id} className="border-b border-line last:border-0">
                    <button type="button" onClick={() => escolherLugar(l)} className="flex w-full flex-col px-4 py-3 text-left hover:bg-surface-2">
                      <span className="font-semibold">{l.titulo}</span>
                      <span className="text-[13px] text-ink-2">{l.detalhe}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <label className="mt-1.5 flex flex-col gap-1.5">
              <Rotulo dica="como aparece no site">Bairro ou cidade</Rotulo>
              <input
                name="local"
                value={local}
                onChange={(e) => setLocal(e.target.value)}
                placeholder={tipo === "viagem" ? "Ex.: Lençóis, BA" : tipo === "esporte" ? "Ex.: Parque Villa-Lobos" : "Ex.: Pinheiros"}
                maxLength={120}
                className={campo}
              />
            </label>
          </div>

          {/* 5. Quando */}
          <div className="flex flex-col gap-3">
            <Opcoes
              nome="quando"
              rotulo="Quando?"
              valor={quando}
              aoMudar={setQuando}
              opcoes={[
                { id: "data", nome: "Data certa" },
                { id: "mes", nome: "Só o mês" },
                { id: "nenhum", nome: "Não sei" },
              ]}
            />
            {quando === "data" && (
              <CampoData
                // Trocar de tipo recria o campo (viagem tem ida e volta; o resto, um dia só)
                key={tipo === "viagem" ? "periodo" : "dia"}
                nome="data_inicio"
                nomeFim={tipo === "viagem" ? "data_fim" : undefined}
                inicial={item?.dataInicio}
                inicialFim={item?.dataFim}
              />
            )}
            {quando === "mes" && <CampoMes nome="mes_estimado" inicial={item?.mesEstimado} />}
          </div>

          {/* 6. Rolê: categoria e preço */}
          {tipo === "esporte" && (
            <Opcoes
              nome="categoria"
              rotulo="Modalidade"
              pequenas
              valor={categoria}
              aoMudar={(v) => setCategoria(v === categoria ? "" : v)}
              opcoes={modalidades.map((c) => ({ id: c, nome: c }))}
            />
          )}

          {tipo === "role" && (
            <>
              <Opcoes
                nome="categoria"
                rotulo="Categoria"
                pequenas
                valor={categoria}
                aoMudar={(v) => setCategoria(v === categoria ? "" : v)}
                opcoes={categorias.map((c) => ({ id: c, nome: c }))}
              />
              <Opcoes
                nome="faixa_preco"
                rotulo="Faixa de preço"
                pequenas
                valor={faixa}
                aoMudar={(v) => setFaixa(v === faixa ? "" : v)}
                opcoes={["1", "2", "3", "4"].map((n) => ({ id: n, nome: "$".repeat(Number(n)) }))}
              />
            </>
          )}

          {/* 7. Valor, link e anotações */}
          <label className="flex flex-col gap-1.5">
            <Rotulo dica="opcional">{rotuloValor[tipo]}</Rotulo>
            <input
              name="custo_estimado"
              inputMode="decimal"
              defaultValue={item?.custoEstimado !== undefined ? item.custoEstimado.toLocaleString("pt-BR") : ""}
              placeholder={tipo === "evento" ? "0 se for grátis" : tipo === "viagem" ? "Ex.: 2.400" : "Ex.: 150"}
              className={campo}
            />
          </label>

          {status === "feito" && (
            <label className="flex flex-col gap-1.5">
              <Rotulo dica="opcional">Quanto gastaram de fato (R$)</Rotulo>
              <input
                name="gasto_real"
                inputMode="decimal"
                defaultValue={item?.gastoReal !== undefined ? item.gastoReal.toLocaleString("pt-BR") : ""}
                placeholder="Ex.: 380"
                className={campo}
              />
            </label>
          )}

          <label className="flex flex-col gap-1.5">
            <Rotulo dica="opcional">Link</Rotulo>
            <input
              name="link"
              type="text"
              inputMode="url"
              autoCapitalize="none"
              autoCorrect="off"
              defaultValue={item?.links[0]}
              placeholder={tipo === "evento" ? "Onde comprar o ingresso" : tipo === "esporte" ? "Site da escola, academia ou quadra" : "Instagram, site, Google Maps"}
              className={campo}
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <Rotulo dica="opcional">Anotações</Rotulo>
            <textarea
              name="notas"
              rows={3}
              defaultValue={item?.notas}
              placeholder="Dicas, quem indicou, o que pedir…"
              className={`${campo} py-3 leading-relaxed`}
            />
          </label>
          </div>
        </>
      )}

      <p role="alert" aria-live="polite" className="min-h-5 text-sm font-medium text-dot-evento empty:hidden">
        {estado.erro}
      </p>

      {/* Botões: fixos no rodapé do celular */}
      <div className="sticky bottom-0 -mx-5 flex gap-2.5 border-t border-line bg-bg/95 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:p-0">
        <Link
          href={cancelar}
          className="flex min-h-[52px] flex-1 items-center justify-center rounded-full border-[1.5px] border-line font-bold text-ink no-underline hover:bg-surface"
        >
          Cancelar
        </Link>
        <button
          type="submit"
          disabled={!tipo || salvando}
          className="min-h-[52px] flex-[1.6] rounded-full bg-primary font-bold text-on-primary transition-opacity disabled:opacity-50"
        >
          {salvando ? "Salvando…" : "Salvar"}
        </button>
      </div>

      {rodape}
    </form>
  );
}
