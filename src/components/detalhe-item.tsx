import Link from "next/link";
import { ideiaDe, opinou, pessoas, podeVer } from "@/lib/casal";
import { contagemRegressiva, diasEntre, mesCurto, nota, periodo, preco, valorCurto } from "@/lib/datas";
import { nomeTipo } from "@/lib/tipos";
import type { Item, ItemStatus, Pessoa } from "@/lib/types";
import { AcaoStatus } from "./acao-status";
import { CapaItem } from "./capa-item";
import { GaleriaFotos } from "./galeria-fotos";
import { MinhaOpiniao } from "./minha-opiniao";
import { Numero } from "./numero";
import { Mala, Orcamento, Roteiro } from "./planejamento-viagem";
import { Treinos } from "./treinos";


const nomeStatus: Record<ItemStatus, string> = {
  quero_ir: "Quero ir",
  planejado: "Planejado",
  feito: "Feito",
  descartado: "Deixamos pra lá",
};

function quando(item: Item): string | undefined {
  if (item.dataInicio) return periodo(item.dataInicio, item.dataFim);
  if (item.mesEstimado) return `${mesCurto(item.mesEstimado)} ${item.mesEstimado.slice(0, 4)}`;
}

/** Os 2 ou 3 números de destaque mudam conforme o tipo e o status */
function numeros(item: Item, hoje: string, eu: Pessoa) {
  const lista: { valor: string; rotulo: string; destaque?: boolean }[] = [];
  const gasto = item.gastoReal ?? item.custoEstimado;

  if (item.status === "feito") {
    for (const p of pessoas) {
      const n = item.avaliacoes?.[p.id];
      // A nota do outro só aparece depois que eu der a minha
      if (n !== undefined && podeVer(item, p.id, eu)) lista.push({ valor: nota(n), rotulo: p.nome, destaque: true });
    }
    if (item.tipo === "viagem" && item.dataInicio && item.dataFim) {
      lista.push({ valor: String(diasEntre(item.dataInicio, item.dataFim) + 1), rotulo: "dias" });
    }
    if (item.totalFotos && lista.length < 2) lista.push({ valor: String(item.totalFotos), rotulo: "fotos" });
    if (gasto !== undefined) lista.push({ valor: `R$ ${valorCurto(gasto)}`, rotulo: item.gastoReal ? "gasto real" : "estimado" });
    return lista.slice(0, 3);
  }

  if (item.dataInicio && item.dataInicio >= hoje) lista.push({ ...contagemRegressiva(hoje, item.dataInicio), destaque: true });
  else {
    const q = quando(item);
    if (q) lista.push({ valor: q, rotulo: "quando", destaque: true });
  }
  if (item.mala) lista.push({ valor: `${item.mala.prontos}/${item.mala.total}`, rotulo: "itens na mala" });
  if (item.custoEstimado !== undefined) {
    lista.push({
      valor: item.custoEstimado === 0 ? "grátis" : `R$ ${valorCurto(item.custoEstimado)}`,
      rotulo: item.tipo === "evento" ? "ingresso" : "orçamento",
    });
  }
  return lista.slice(0, 3);
}

function Secao({ titulo, extra, children }: { titulo: string; extra?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2.5">
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-xl">{titulo}</h2>
        {extra}
      </div>
      {children}
    </section>
  );
}

function Impressoes({ item, eu }: { item: Item; eu: Pessoa }) {
  const comNota = item.tipo === "role";
  return (
    <Secao titulo={item.tipo === "viagem" ? "O que achamos" : item.tipo === "esporte" ? "Como foi" : "Diário"}>
      <ol className="flex flex-col">
        {pessoas.map((p, i) => {
          const visivel = podeVer(item, p.id, eu);
          const texto = visivel ? item.impressoes?.[p.id] : undefined;
          const n = visivel ? item.avaliacoes?.[p.id] : undefined;
          return (
            <li key={p.id} className="grid grid-cols-[18px_minmax(0,1fr)] gap-2.5">
              <div className="flex flex-col items-center">
                <span className={`mt-1.5 size-2.5 rounded-full ${p.cor}`} />
                {i < pessoas.length - 1 && <span className="w-[1.5px] flex-1 bg-line" />}
              </div>
              <div className="flex flex-col gap-1 pb-4">
                <span className="text-xs font-bold uppercase tracking-[0.12em] text-ink-2">
                  {p.nome}
                  {comNota && n !== undefined && <span className="ml-1.5 text-accent-text">★ {nota(n)}</span>}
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
                  <p className="whitespace-pre-line text-base leading-relaxed">{texto}</p>
                ) : !visivel && opinou(item, p.id) ? (
                  <p className="font-hand text-xl text-ink-2">{p.nome} já registrou. Aparece depois que você deixar o seu.</p>
                ) : n !== undefined ? null : (
                  <p className="font-hand text-xl text-ink-2">{p.nome} ainda não escreveu</p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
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

export function DetalheItem({ item, hoje, eu }: { item: Item; hoje: string; eu: Pessoa }) {
  const q = quando(item);
  const subtitulo = [item.local, item.faixaPreco && "$".repeat(item.faixaPreco), item.tipo !== "viagem" && q, ideiaDe(item.sugeridoPor)]
    .filter(Boolean)
    .join(" · ");
  const lista = numeros(item, hoje, eu);
  const mostrarImpressoes = item.status === "feito" || item.impressoes;
  const diasDaViagem = item.dataInicio && item.dataFim ? diasEntre(item.dataInicio, item.dataFim) + 1 : undefined;

  return (
    <main className="mx-auto max-w-xl pb-10 lg:grid lg:max-w-6xl lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-10 lg:px-10 lg:py-10">
      {/* Foto de capa: topo da tela no celular, coluna fixa no computador */}
      <div className="relative lg:sticky lg:top-10 lg:self-start">
        <CapaItem
          item={{ ...item, capaUrl: item.capaGrandeUrl }}
          className="block h-[330px] w-full md:rounded-b-[28px] lg:aspect-[4/3] lg:h-auto lg:rounded-[28px]"
        />
        <div className="absolute inset-x-[18px] top-[22px] flex items-center justify-between">
          <Link
            href="/"
            aria-label="Voltar"
            className="flex size-11 items-center justify-center rounded-full bg-bg/90 text-ink backdrop-blur"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </Link>
          <span className="flex h-9 items-center gap-1.5 rounded-full bg-primary px-3.5 text-[13px] font-bold text-on-primary">
            {item.status === "feito" && (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12l5 5 9-10" />
              </svg>
            )}
            {nomeStatus[item.status]}
            {item.status === "feito" && item.dataInicio && ` · ${Number(item.dataInicio.slice(8))} ${mesCurto(item.dataInicio)}`}
          </span>
        </div>
      </div>

      <div className="relative -mt-7 flex flex-col gap-6 rounded-t-[28px] bg-bg px-5 pt-6 lg:mt-0 lg:rounded-none lg:px-0 lg:pt-2">
        <header className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-eyebrow">
              {[nomeTipo[item.tipo], item.categoria].filter(Boolean).join(" · ")}
            </span>
            <Link href={`/item/${item.id}/editar`} className="-my-2 flex min-h-10 items-center px-1 text-sm font-bold no-underline">
              Editar
            </Link>
          </div>
          <h1 className="font-display text-[32px] leading-[1.05] text-balance lg:text-5xl">{item.titulo}</h1>
          {subtitulo && <span className="text-sm text-ink-2">{subtitulo}</span>}
          {item.tipo === "viagem" && q && <span className="text-sm text-ink-2">{q}</span>}
        </header>

        {lista.length > 0 && (
          <div
            className="grid rounded-[20px] bg-surface px-1 py-3.5 shadow-soft"
            style={{ gridTemplateColumns: `repeat(${lista.length}, minmax(0, 1fr))` }}
          >
            {lista.map((n) => (
              <Numero key={n.rotulo} {...n} />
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
            <p className="rounded-[20px] bg-surface p-4 leading-relaxed shadow-soft">{item.notas}</p>
          </Secao>
        )}

        <GaleriaFotos
          itemId={item.id}
          fotos={item.fotos ?? []}
          capaFotoId={item.capaFotoId}
          fotoDoLugar={item.capaExterna}
          esporte={item.tipo === "esporte"}
        />

        {/* Viagem feita: o roteiro e a mala ficam como registro (se foram usados); o orçamento fecha a conta */}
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
                    className="flex min-h-12 items-center rounded-2xl bg-surface px-4 font-semibold no-underline shadow-soft"
                  >
                    <span className="truncate">{linkCurto(url)}</span>
                  </a>
                </li>
              ))}
            </ul>
          </Secao>
        )}

        <div className="flex gap-2.5">
          {item.coordenadas && (
          <Link
            href={`/mapa?item=${item.id}`}
            className="flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-full border-[1.5px] border-line font-bold text-ink no-underline hover:bg-surface"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
              <circle cx="12" cy="10" r="2.5" />
            </svg>
            Mapa
          </Link>
          )}
          <AcaoStatus item={item} hoje={hoje} />
        </div>

        {item.tipo === "evento" && item.custoEstimado !== undefined && (
          <p className="-mt-2 text-center text-sm text-ink-2">Ingresso: {preco(item.custoEstimado)}</p>
        )}
      </div>
    </main>
  );
}
