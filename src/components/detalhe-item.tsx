import Link from "next/link";
import { ideiaDe, opinou, pessoas, podeVer } from "@/lib/casal";
import { contagemRegressiva, diasEntre, mesCurto, nota, periodo, preco, valorCurto } from "@/lib/datas";
import { corTipo, nomeStatus } from "@/lib/tipos";
import type { Item, ItemStatus, ItemTipo, Pessoa } from "@/lib/types";
import { AcaoStatus } from "./acao-status";
import { BotaoExcluir } from "./botao-excluir";
import { CapaItem } from "./capa-item";
import { botaoPrimario, botaoSecundario, cartaoLeve } from "./estilos";
import { GaleriaFotos } from "./galeria-fotos";
import { IconCheck, IconEditar, IconLink, IconMapaFino, IconVoltar } from "./icons";
import { EtiquetaTipo } from "./linha-item";
import { MinhaOpiniao } from "./minha-opiniao";
import { Mala, Orcamento, Roteiro } from "./planejamento-viagem";
import { Treinos } from "./treinos";

function quando(item: Item): string | undefined {
  if (item.dataInicio) return periodo(item.dataInicio, item.dataFim);
  if (item.mesEstimado) return `${mesCurto(item.mesEstimado)} ${item.mesEstimado.slice(0, 4)}`;
}

/** Cor pastel de cada cartão de número: a da pessoa nas notas, senão uma das cores dos tipos, em sequência */
type Numero = { valor: string; rotulo: string; cor: ItemTipo };
const corDaPessoa: Record<Pessoa, ItemTipo> = { renan: "viagem", ingrid: "evento" };

/** Os 2 ou 3 números de destaque mudam conforme o tipo e o status */
function numeros(item: Item, hoje: string, eu: Pessoa): Numero[] {
  const lista: Omit<Numero, "cor">[] = [];
  const cores: ItemTipo[] = [];
  const gasto = item.gastoReal ?? item.custoEstimado;

  if (item.status === "feito") {
    for (const p of pessoas) {
      const n = item.avaliacoes?.[p.id];
      // A nota do outro só aparece depois que eu der a minha
      if (n !== undefined && podeVer(item, p.id, eu)) {
        lista.push({ valor: nota(n), rotulo: p.nome });
        cores.push(corDaPessoa[p.id]);
      }
    }
    if (item.tipo === "viagem" && item.dataInicio && item.dataFim) {
      const dias = diasEntre(item.dataInicio, item.dataFim) + 1;
      lista.push({ valor: String(dias), rotulo: dias === 1 ? "dia" : "dias" });
    }
    if (item.totalFotos && lista.length < 2) lista.push({ valor: String(item.totalFotos), rotulo: item.totalFotos === 1 ? "foto" : "fotos" });
    if (gasto !== undefined) lista.push({ valor: gasto === 0 ? "grátis" : `R$ ${valorCurto(gasto)}`, rotulo: item.gastoReal !== undefined ? "gasto real" : "estimado" });
  } else {
    if (item.dataInicio && item.dataInicio >= hoje) lista.push(contagemRegressiva(hoje, item.dataInicio));
    else {
      const q = quando(item);
      if (q) lista.push({ valor: q, rotulo: "quando" });
    }
    if (item.mala) lista.push({ valor: `${item.mala.prontos}/${item.mala.total}`, rotulo: "itens na mala" });
    if (item.custoEstimado !== undefined) {
      lista.push({
        valor: item.custoEstimado === 0 ? "grátis" : `R$ ${valorCurto(item.custoEstimado)}`,
        rotulo: item.tipo === "evento" ? "ingresso" : "orçamento",
      });
    }
  }

  // Os que não são de uma pessoa seguem rosa → lavanda → sálvia, sem repetir a cor das notas
  const livres = (["viagem", "evento", "role", "esporte"] as ItemTipo[]).filter((c) => !cores.includes(c));
  return lista.slice(0, 3).map((n, i) => ({ ...n, cor: cores[i] ?? livres[i - cores.length] }));
}

function CartaoNumero({ valor, rotulo, cor }: Numero) {
  return (
    <div className={`flex min-w-0 flex-col items-center justify-center rounded-[20px] px-2 py-3 text-center dark:border dark:border-line ${corTipo[cor].fundo} ${corTipo[cor].texto}`}>
      <span className="truncate font-display text-[22px] leading-tight">{valor}</span>
      <span className="text-xs font-bold">{rotulo}</span>
    </div>
  );
}

function Secao({ titulo, extra, children }: { titulo: string; extra?: React.ReactNode; children: React.ReactNode }) {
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

// Cor do nome de cada um nos textos (rosa e lavanda no claro, tons apagados no escuro)
const corNome: Record<Pessoa, string> = { renan: "text-on-tipo-viagem", ingrid: "text-on-tipo-evento" };

function Impressoes({ item, eu }: { item: Item; eu: Pessoa }) {
  const comNota = item.tipo === "role";
  // Quem está vendo vem primeiro: é a linha que dá para escrever
  const ordem = [...pessoas].sort((a, b) => Number(b.id === eu) - Number(a.id === eu));
  return (
    <Secao titulo={item.tipo === "viagem" ? "O que achamos" : item.tipo === "esporte" ? "Como foi" : "Diário"}>
      <ul className="flex flex-col gap-2">
        {ordem.map((p) => {
          const visivel = podeVer(item, p.id, eu);
          const texto = visivel ? item.impressoes?.[p.id] : undefined;
          const n = visivel ? item.avaliacoes?.[p.id] : undefined;
          return (
            <li key={p.id} className={`flex flex-col gap-1 px-3.5 py-3 ${cartaoLeve}`}>
              <span className={`text-xs font-extrabold ${corNome[p.id]}`}>
                {p.nome}
                {comNota && n !== undefined && <span className="ml-1.5">★ {nota(n)}</span>}
              </span>
              {p.id === eu ? (
                // Cada um escreve só o seu (o banco também garante isso)
                <MinhaOpiniao
                  itemId={item.id}
                  nome={p.nome}
                  comNota={comNota}
                  notaAtual={n}
                  textoAtual={texto}
                  pedido={comNota ? "Dar a minha nota e escrever" : "Escrever o meu"}
                />
              ) : texto ? (
                <p className="whitespace-pre-line text-[15px] leading-relaxed text-ink-2">{texto}</p>
              ) : !visivel && opinou(item, p.id) ? (
                <p className="text-sm text-ink-2">{p.nome} já escreveu. Escreva o seu para ler o {p.artigo === "a" ? "dela" : "dele"}.</p>
              ) : n !== undefined ? null : (
                <p className="text-sm text-ink-3">{p.nome} ainda não escreveu.</p>
              )}
            </li>
          );
        })}
      </ul>
    </Secao>
  );
}

/** "instagram.com/bardojuarez" a partir do link completo */
function linkCurto(url: string) {
  try {
    const u = new URL(url);
    return (u.hostname.replace(/^www\./, "") + u.pathname).replace(/\/$/, "");
  } catch {
    return url;
  }
}

const estiloSelo: Record<ItemStatus, string> = {
  feito: "bg-surface text-ink",
  planejado: "bg-plan text-on-plan",
  quero_ir: "bg-surface text-ink-2",
  descartado: "bg-surface text-ink-2",
};

export function DetalheItem({ item, hoje, eu }: { item: Item; hoje: string; eu: Pessoa }) {
  const q = quando(item);
  const subtitulo = [item.local, item.tipo === "role" && item.faixaPreco && "$".repeat(item.faixaPreco), q, ideiaDe(item.sugeridoPor)]
    .filter(Boolean)
    .join(" · ");
  const lista = numeros(item, hoje, eu);
  const mostrarImpressoes = item.status === "feito" || item.impressoes;
  const diasDaViagem = item.dataInicio && item.dataFim ? diasEntre(item.dataInicio, item.dataFim) + 1 : undefined;
  // Item feito não tem ação de status: aí "Ver no mapa" vira o botão principal
  const temAcao = item.status !== "feito";

  return (
    <main className="mx-auto max-w-xl pb-32 lg:grid lg:max-w-6xl lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-10 lg:px-10 lg:py-10">
      {/* Foto de capa: topo da tela no celular, coluna fixa no computador */}
      <div className="relative lg:sticky lg:top-10 lg:self-start">
        <CapaItem
          item={{ ...item, capaUrl: item.capaGrandeUrl }}
          className="block h-[290px] w-full rounded-b-[28px] md:h-[340px] lg:aspect-[4/3] lg:h-auto lg:rounded-[28px]"
        />
        <div className="absolute inset-x-[18px] top-[max(1.25rem,env(safe-area-inset-top))] flex items-center justify-between">
          <Link
            href="/"
            aria-label="Voltar"
            className="pressionavel flex size-11 items-center justify-center rounded-full border border-line bg-surface text-ink-2 transition-colors hover:text-ink"
          >
            <IconVoltar size={20} />
          </Link>
          <span className={`flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-extrabold shadow-soft ${estiloSelo[item.status]}`}>
            {item.status === "feito" && <IconCheck size={14} strokeWidth={2} />}
            {nomeStatus[item.status]}
            {item.status === "feito" && item.dataInicio && ` · ${Number(item.dataInicio.slice(8))} ${mesCurto(item.dataInicio)}`}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-6 px-[18px] pt-[18px] lg:px-0 lg:pt-2">
        <header className="flex flex-col gap-1.5 px-1 lg:px-0">
          <p className="flex items-center gap-2">
            <EtiquetaTipo tipo={item.tipo} />
            {item.categoria && (
              <span className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-ink-3">{item.categoria}</span>
            )}
          </p>
          <h1 className="font-display text-[30px] leading-[1.1] text-balance lg:text-5xl">{item.titulo}</h1>
          {subtitulo && <p className="text-sm text-ink-2">{subtitulo}</p>}
        </header>

        {/* Ações: barra fixa embaixo no celular; no computador, logo abaixo do título */}
        <div className="fixed inset-x-0 bottom-0 z-10 flex gap-2 border-t border-line bg-bg/95 px-[18px] pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-sm lg:static lg:order-none lg:flex-wrap lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
          {/* Com várias ações, Editar e Mapa viram botões redondos só com ícone no celular */}
          <Link
            href={`/item/${item.id}/editar`}
            aria-label={temAcao ? "Editar" : undefined}
            className={`${botaoSecundario} ${temAcao ? "w-12 flex-none px-0! sm:w-auto sm:px-5!" : "flex-1 px-3!"}`}
          >
            <IconEditar size={20} className="flex-none" />
            <span className={temAcao ? "sr-only sm:not-sr-only" : ""}>Editar</span>
          </Link>
          <BotaoExcluir id={item.id} titulo={item.titulo} soIcone />
          {item.coordenadas && (
            <Link
              href={`/mapa?item=${item.id}`}
              aria-label={temAcao ? "Ver no mapa" : undefined}
              className={temAcao ? `${botaoSecundario} w-12 flex-none px-0! sm:w-auto sm:px-5!` : `${botaoPrimario} flex-[1.4] whitespace-nowrap px-3!`}
            >
              <IconMapaFino size={20} className="flex-none" />
              <span className={temAcao ? "sr-only sm:not-sr-only" : ""}>Ver no mapa</span>
            </Link>
          )}
          <AcaoStatus item={item} hoje={hoje} className="min-w-0 flex-1 whitespace-nowrap px-2! lg:min-w-44" />
        </div>

        {lista.length > 0 && (
          <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${lista.length}, minmax(0, 1fr))` }}>
            {lista.map((n) => (
              <CartaoNumero key={n.rotulo} {...n} />
            ))}
          </div>
        )}

        {item.tipo === "esporte" && <Treinos itemId={item.id} treinos={item.treinos ?? []} hoje={hoje} eu={eu} modalidade={item.categoria} />}

        {/* Viagem ainda por fazer: o planejamento vem primeiro */}
        {item.tipo === "viagem" && item.status !== "feito" && (
          <>
            <Mala itemId={item.id} itens={item.malaItens ?? []} />
            <Roteiro itemId={item.id} itens={item.roteiro ?? []} inicio={item.dataInicio} dias={diasDaViagem} />
            <Orcamento itemId={item.id} linhas={item.orcamento ?? []} feito={false} />
          </>
        )}

        {mostrarImpressoes && <Impressoes item={item} eu={eu} />}

        {item.notas && (
          <Secao titulo="Anotações">
            <p className={`whitespace-pre-line p-4 text-[15px] leading-relaxed text-ink-2 ${cartaoLeve}`}>{item.notas}</p>
          </Secao>
        )}

        <GaleriaFotos
          itemId={item.id}
          fotos={item.fotos ?? []}
          capaFotoId={item.capaFotoId}
          fotoDoLugar={item.capaExterna}
          tipo={item.tipo}
        />

        {/* Viagem feita: o roteiro fica como registro (se foi usado); o orçamento fecha a conta */}
        {item.tipo === "viagem" && item.status === "feito" && (
          <>
            {(item.roteiro?.length ?? 0) > 0 && (
              <Roteiro itemId={item.id} itens={item.roteiro!} inicio={item.dataInicio} dias={diasDaViagem} />
            )}
            <Orcamento itemId={item.id} linhas={item.orcamento ?? []} feito />
          </>
        )}

        {item.links.length > 0 && (
          <Secao titulo="Links">
            <ul className="flex flex-col gap-2">
              {item.links.map((url) => (
                <li key={url}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-14 items-center gap-3 rounded-[20px] border border-line-2 bg-surface px-3 py-2.5 text-ink no-underline transition-colors hover:border-line"
                  >
                    <span className="flex size-9 flex-none items-center justify-center rounded-xl bg-plan text-on-plan">
                      <IconLink size={18} />
                    </span>
                    <span className="truncate text-[15px] font-bold">{linkCurto(url)}</span>
                  </a>
                </li>
              ))}
            </ul>
          </Secao>
        )}

        {item.tipo === "evento" && item.custoEstimado !== undefined && (
          <p className="text-center text-sm text-ink-2">Ingresso: {preco(item.custoEstimado)}</p>
        )}
      </div>
    </main>
  );
}
