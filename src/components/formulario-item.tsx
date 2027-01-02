"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useState, useTransition, type ComponentProps } from "react";
import { buscarLugares, type EstadoFormulario, type Lugar } from "@/lib/itens-acoes";
import { corTipo } from "@/lib/tipos";
import type { Item, ItemStatus, ItemTipo } from "@/lib/types";
import { CampoData, CampoMes } from "./calendario";
import { botaoPrimario, botaoSecundario, campo, cartaoLeve, linkAcao, opcaoSegmentada, pilula, rotulo as estiloRotulo, segmentado } from "./estilos";
import { IconBusca, IconCheck, IconTipo } from "./icons";

type Quando = "data" | "mes" | "nenhum";
type Acao = (anterior: EstadoFormulario, fd: FormData) => Promise<EstadoFormulario>;

// O exemplo aparece ao passar o mouse (title); no celular, o nome e o ícone bastam
const tipos: { id: ItemTipo; nome: string; exemplo: string }[] = [
  { id: "viagem", nome: "Viagem", exemplo: "praia, cidade, país" },
  { id: "role", nome: "Rolê", exemplo: "restaurante, bar, parque" },
  { id: "evento", nome: "Evento", exemplo: "show, peça, exposição" },
  { id: "esporte", nome: "Esporte", exemplo: "corrida, tênis, natação" },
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
// Poucas e comuns; o resto entra em "Outro", que abre um campo para escrever (opcional)
const modalidades = ["Corrida", "Caminhada", "Bike", "Academia", "Natação", "Tênis", "Dança", "Yoga", "Outro"];

const rotuloValor: Record<ItemTipo, string> = {
  viagem: "Orçamento (R$)",
  role: "Quanto custa, mais ou menos (R$)",
  evento: "Ingresso (R$)",
  esporte: "Quanto custa, por mês ou por aula (R$)",
};

function Rotulo({ children, dica }: { children: React.ReactNode; dica?: string }) {
  return (
    <span className="flex items-baseline justify-between gap-3 px-1">
      <span className={estiloRotulo}>{children}</span>
      {dica && <span className="text-xs text-ink-3">{dica}</span>}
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
      <legend className={`mb-1.5 px-1 ${estiloRotulo}`}>{rotulo}</legend>
      <input type="hidden" name={nome} value={valor} />
      <div className={pequenas ? "flex flex-wrap gap-1.5" : segmentado}>
        {opcoes.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={o.id === valor}
            onClick={() => aoMudar(o.id)}
            className={pequenas ? `${pilula(o.id === valor)} h-11` : opcaoSegmentada(o.id === valor)}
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

/**
 * O Next guarda a tela ao sair dela (cacheComponents) e a devolve como estava: fechar "Esporte" e abrir "Viagem"
 * trazia o esporte de volta, com os detalhes abertos. A chave muda a cada nova abertura, então o formulário
 * começa limpo; só os botões voltar/avançar do navegador recuperam o que estava escrito.
 */
export function FormularioItem(props: ComponentProps<typeof Formulario>) {
  const { bfcacheId } = useRouter();
  return <Formulario key={bfcacheId} {...props} />;
}

function Formulario({
  item,
  acao,
  cancelar,
  rodape,
  statusInicial,
  tituloInicial,
  tipoInicial,
}: {
  /** Item existente (editar); vazio para criar */
  item?: Item;
  acao: Acao;
  cancelar: string;
  rodape?: React.ReactNode;
  /** Status já escolhido ao criar (vem dos atalhos das listas vazias) */
  statusInicial?: ItemStatus;
  /** Nome e tipo já preenchidos ao criar (vêm da busca vazia da Nossa lista) */
  tituloInicial?: string;
  tipoInicial?: ItemTipo;
}) {
  const [estado, enviar, salvando] = useActionState(acao, {});
  const [, iniciar] = useTransition();

  const [tipo, setTipo] = useState<ItemTipo | "">(item?.tipo ?? tipoInicial ?? "");
  const [titulo, setTitulo] = useState(item?.titulo ?? tituloInicial ?? "");
  const [status, setStatus] = useState<ItemStatus>(item?.status ?? statusInicial ?? "quero_ir");
  const [quando, setQuando] = useState<Quando>(quandoInicial(item));
  // Editando, os detalhes já vêm abertos; criando, só se pedir. Sempre dá para esconder de novo.
  const [detalhes, setDetalhes] = useState(Boolean(item));
  // Voltou um erro: abre os detalhes, porque o campo errado pode estar escondido
  const [estadoVisto, setEstadoVisto] = useState(estado);
  if (estado !== estadoVisto) {
    setEstadoVisto(estado);
    if (estado.erro) setDetalhes(true);
  }
  // Modalidade escrita à mão ("Boxe") volta como "Outro" + o texto
  const modalidadeEscrita = item?.tipo === "esporte" && item.categoria && !modalidades.includes(item.categoria) ? item.categoria : "";
  const categoriaInicial = modalidadeEscrita ? "Outro" : (item?.categoria ?? "");
  const [categoria, setCategoria] = useState(categoriaInicial);

  // Lugar
  const [local, setLocal] = useState(item?.local ?? "");
  const [lugar, setLugar] = useState<Pick<Lugar, "pais" | "uf" | "coordenadas"> | undefined>(
    item?.coordenadas ? { pais: item.pais, uf: item.uf, coordenadas: item.coordenadas } : undefined,
  );
  // Sem lugar escolhido na busca, o país/estado de antes só vale enquanto o texto for o mesmo (senão o mapa pintaria o estado errado)
  const regiao = lugar ?? (item && local.trim() === item.local ? item : undefined);
  const temPosicao = Boolean(lugar?.coordenadas);
  const [resultados, setResultados] = useState<Lugar[] | undefined>();
  const [erroBusca, setErroBusca] = useState<string>();
  const [buscando, iniciarBusca] = useTransition();

  function escolherTipo(novo: ItemTipo) {
    setTipo(novo);
    // A categoria é de cada tipo: sem isso, "Corrida" ia junto ao trocar de esporte para rolê
    if (novo !== tipo) setCategoria(novo === item?.tipo ? categoriaInicial : "");
  }

  function pesquisar() {
    if (!tipo) return;
    setErroBusca(undefined);
    iniciarBusca(async () => {
      const r = await buscarLugares(local.trim() || titulo, tipo);
      setResultados(r.lugares);
      setErroBusca(r.erro ?? (r.lugares?.length === 0 ? "Não achei no mapa. Pode deixar escrito assim, ou tentar outro nome." : undefined));
    });
  }

  function escolherLugar(l: Lugar) {
    setLugar({ pais: l.pais, uf: l.uf, coordenadas: l.coordenadas });
    setLocal(l.local);
    if (!titulo.trim()) setTitulo(l.titulo);
    setResultados(undefined);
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
  // Marcado ou feito: a data importa, então aparece sem precisar abrir os detalhes
  const mostrarQuando = detalhes || status === "planejado" || status === "feito";

  return (
    <form onSubmit={aoEnviar} className="flex flex-col gap-6">
      {/* 1. Tipo */}
      <fieldset className="flex flex-col">
        <legend className={`mb-2 px-1 ${estiloRotulo}`}>O que é?</legend>
        <input type="hidden" name="tipo" value={tipo} />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {tipos.map((t) => {
            const on = t.id === tipo;
            const Icone = IconTipo[t.id];
            const cor = corTipo[t.id];
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={on}
                onClick={() => escolherTipo(t.id)}
                className={`pressionavel flex min-h-[62px] items-center gap-2.5 rounded-[20px] border-[1.5px] px-3 py-2.5 text-left transition-[opacity,border-color] duration-150 dark:border ${cor.fundo} ${cor.texto} ${
                  on ? cor.borda : "border-transparent dark:border-line"
                } ${tipo && !on ? "opacity-75 hover:opacity-100" : ""}`}
              >
                <span
                  className={`flex size-[38px] flex-none items-center justify-center rounded-full dark:bg-surface-2 ${
                    on && t.id === "viagem" ? "bg-anel-viagem" : "bg-white/60"
                  }`}
                >
                  <Icone size={22} />
                </span>
                <b className="text-sm leading-tight" title={t.exemplo}>
                  {t.nome}
                </b>
                {on && <IconCheck size={18} strokeWidth={2} className="ml-auto flex-none" />}
              </button>
            );
          })}
        </div>
      </fieldset>

      {tipo && (
        <>
          {/* 2. Nome */}
          <label className="surgir flex flex-col gap-1.5">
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
            aoMudar={setStatus}
          />

          {/* 4. Quando */}
          <div hidden={!mostrarQuando} className={mostrarQuando ? "surgir flex flex-col gap-3" : undefined}>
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

          {/* Cadastro rápido: o resto fica recolhido, mas continua no formulário (nada se perde ao esconder) */}
          <div id="mais-detalhes" hidden={!detalhes} className={detalhes ? "surgir flex flex-col gap-6" : undefined}>
          {/* 5. Onde: um campo só. O texto é salvo de qualquer jeito; a lupa acha o lugar e marca no mapa */}
          <div className="flex flex-col gap-1.5">
            <Rotulo dica="opcional">Onde fica?</Rotulo>
            <input type="hidden" name="pais" value={regiao?.pais ?? "BR"} />
            <input type="hidden" name="uf" value={regiao?.uf ?? ""} />
            <input type="hidden" name="longitude" value={lugar?.coordenadas?.[0] ?? ""} />
            <input type="hidden" name="latitude" value={lugar?.coordenadas?.[1] ?? ""} />

            {temPosicao && !resultados ? (
              <div className={`flex items-center gap-3 p-3 pl-4 ${cartaoLeve}`}>
                <input type="hidden" name="local" value={local} />
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="flex-none text-link">
                  <path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
                  <circle cx="12" cy="10" r="2.5" />
                </svg>
                <span className="min-w-0 flex-1 text-sm">
                  <span className="block font-bold">No mapa</span>
                  <span className="block truncate text-ink-2">{local || "lugar escolhido"}</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setLugar(undefined);
                    setResultados(undefined);
                  }}
                  className={`px-3 ${linkAcao}`}
                >
                  Trocar
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  name="local"
                  value={local}
                  onChange={(e) => {
                    setLocal(e.target.value);
                    setErroBusca(undefined);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      pesquisar();
                    }
                  }}
                  placeholder={tipo === "viagem" ? "Ex.: Lençóis, BA" : "Nome do lugar, bairro ou cidade"}
                  maxLength={120}
                  enterKeyHint="search"
                  aria-label="Onde fica"
                  className={campo}
                />
                <button
                  type="button"
                  onClick={pesquisar}
                  disabled={buscando || !(local || titulo).trim()}
                  aria-label="Achar no mapa"
                  className={`${botaoSecundario} flex-none px-4`}
                >
                  {buscando ? "…" : <IconBusca size={18} />}
                </button>
              </div>
            )}

            {erroBusca ? (
              <p role="status" className="px-1 text-[13px] text-ink-2">
                {erroBusca}
              </p>
            ) : (
              !temPosicao && !resultados?.length && <p className="px-1 text-[13px] text-ink-2">Toque na lupa para marcar no mapa.</p>
            )}

            {resultados && resultados.length > 0 && (
              <ul className={`surgir flex flex-col overflow-hidden ${cartaoLeve}`}>
                {resultados.map((l) => (
                  <li key={l.id} className="border-b border-line-2 last:border-0">
                    <button type="button" onClick={() => escolherLugar(l)} className="flex min-h-12 w-full flex-col px-4 py-3 text-left transition-colors hover:bg-surface-2">
                      <span className="font-bold">{l.titulo}</span>
                      <span className="text-[13px] text-ink-2">{l.detalhe}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* 6. Modalidade (esporte) ou categoria (rolê) */}
          {tipo === "esporte" && (
            <div className="flex flex-col gap-2.5">
              <Opcoes
                nome="categoria"
                rotulo="Modalidade"
                pequenas
                valor={categoria}
                aoMudar={(v) => setCategoria(v === categoria ? "" : v)}
                opcoes={modalidades.map((c) => ({ id: c, nome: c }))}
              />
              {categoria === "Outro" && (
                <label className="flex flex-col gap-1.5">
                  <Rotulo dica="opcional">Qual?</Rotulo>
                  <input name="modalidade_outra" defaultValue={modalidadeEscrita} maxLength={40} placeholder="Ex.: Vôlei de praia" className={campo} />
                </label>
              )}
            </div>
          )}

          {tipo === "role" && (
            <Opcoes
              nome="categoria"
              rotulo="Categoria"
              pequenas
              valor={categoria}
              aoMudar={(v) => setCategoria(v === categoria ? "" : v)}
              opcoes={categorias.map((c) => ({ id: c, nome: c }))}
            />
          )}

          {/* 7. Valor. Gasto de verdade, link e anotações só na edição: o cadastro fica curto */}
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

          {item && status === "feito" && (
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

          {item && (
            <>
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
            </>
          )}
          </div>

          <div className="flex flex-col gap-3">
            {!detalhes && <p className="px-1 text-[13px] text-ink-2">Basta isso para guardar. O resto dá para preencher depois, no Editar.</p>}
            <button
              type="button"
              onClick={() => setDetalhes(!detalhes)}
              aria-expanded={detalhes}
              aria-controls="mais-detalhes"
              className="pressionavel flex min-h-14 items-center justify-between gap-3 rounded-[18px] border border-dashed border-line px-4 text-left transition-colors hover:border-accent"
            >
              <span className="flex-none text-sm font-extrabold">{detalhes ? "Menos detalhes" : "Mais detalhes"}</span>
              <span className="truncate text-[13px] text-ink-2">
                {detalhes ? "esconder ▴" : mostrarQuando ? "onde fica, valor ▾" : "onde fica, quando, valor ▾"}
              </span>
            </button>
          </div>
        </>
      )}

      <p role="alert" aria-live="polite" className="min-h-5 text-sm font-medium text-erro empty:hidden">
        {estado.erro}
      </p>

      {/* Botões: fixos no rodapé do celular */}
      <div className="sticky bottom-0 -mx-5 flex gap-2.5 border-t border-line bg-bg/95 px-[18px] pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-sm lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
        <Link href={cancelar} className={`${botaoSecundario} flex-1`}>
          Cancelar
        </Link>
        <button type="submit" disabled={!tipo || salvando} className={`${botaoPrimario} flex-[1.4]`}>
          {salvando ? "Salvando…" : "Salvar"}
        </button>
      </div>

      {rodape}
    </form>
  );
}
