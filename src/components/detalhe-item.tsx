import Link from "next/link";
import { pessoas } from "@/lib/casal";
import { contagemRegressiva, diasEntre, mesCurto, nota, periodo, preco, valorCurto } from "@/lib/datas";
import type { Item, ItemStatus, ItemTipo } from "@/lib/types";
import { Capa } from "./capa";
import { Numero } from "./numero";

const nomeTipo: Record<ItemTipo, string> = { viagem: "Viagem", role: "Rolê", evento: "Evento" };

const nomeStatus: Record<ItemStatus, string> = {
  quero_ir: "Quero ir",
  planejado: "Planejado",
  feito: "Feito",
  descartado: "Descartado",
};

// Ação principal de cada status (ainda sem efeito: entra com o Supabase)
const acaoPrincipal: Record<ItemStatus, string> = {
  quero_ir: "Planejar",
  planejado: "Marcar como feito",
  feito: "Quero voltar",
  descartado: "Voltar pra lista",
};

function quando(item: Item): string | undefined {
  if (item.dataInicio) return periodo(item.dataInicio, item.dataFim);
  if (item.mesEstimado) return `${mesCurto(item.mesEstimado)} ${item.mesEstimado.slice(0, 4)}`;
}

/** Os 2 ou 3 números de destaque mudam conforme o tipo e o status */
function numeros(item: Item, hoje: string) {
  const lista: { valor: string; rotulo: string; destaque?: boolean }[] = [];
  const gasto = item.gastoReal ?? item.custoEstimado;

  if (item.status === "feito") {
    for (const p of pessoas) {
      const n = item.avaliacoes?.[p.id];
      if (n !== undefined) lista.push({ valor: nota(n), rotulo: p.nome, destaque: true });
    }
    if (item.tipo === "viagem" && item.dataInicio && item.dataFim) {
      lista.push({ valor: String(diasEntre(item.dataInicio, item.dataFim) + 1), rotulo: "dias" });
    }
    if (item.fotos?.length && lista.length < 2) lista.push({ valor: String(item.fotos.length), rotulo: "fotos" });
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

function Impressoes({ item }: { item: Item }) {
  return (
    <Secao titulo={item.tipo === "viagem" ? "O que achamos" : "Diário"}>
      <ol className="flex flex-col">
        {pessoas.map((p, i) => {
          const texto = item.impressoes?.[p.id];
          return (
            <li key={p.id} className="grid grid-cols-[18px_minmax(0,1fr)] gap-2.5">
              <div className="flex flex-col items-center">
                <span className={`mt-1.5 size-2.5 rounded-full ${p.cor}`} />
                {i < pessoas.length - 1 && <span className="w-[1.5px] flex-1 bg-line" />}
              </div>
              <div className="flex flex-col gap-1 pb-4">
                <span className="text-xs font-bold uppercase tracking-[0.12em] text-ink-2">{p.nome}</span>
                {texto ? (
                  <p className="text-base leading-relaxed">{texto}</p>
                ) : (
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

function Fotos({ fotos }: { fotos: Item["fotos"] & {} }) {
  const [principal, ...resto] = fotos;
  return (
    <Secao
      titulo="Fotos"
      extra={
        <Link href="/fotos" className="text-sm font-bold no-underline">
          Ver todas
        </Link>
      }
    >
      <div className="grid grid-cols-[2fr_1fr] grid-rows-[76px_76px] gap-2 lg:grid-rows-[110px_110px]">
        <Capa nome={principal} className="row-span-2 size-full rounded-2xl" />
        {resto.slice(0, 2).map((f, i) => (
          <Capa key={i} nome={f} className="size-full rounded-2xl" />
        ))}
      </div>
    </Secao>
  );
}

export function DetalheItem({ item, hoje }: { item: Item; hoje: string }) {
  const q = quando(item);
  const subtitulo = [item.local, item.faixaPreco && "$".repeat(item.faixaPreco), item.tipo !== "viagem" && q]
    .filter(Boolean)
    .join(" · ");
  const lista = numeros(item, hoje);
  const mostrarImpressoes = item.status === "feito" || item.impressoes;

  return (
    <main className="mx-auto max-w-xl pb-10 lg:grid lg:max-w-6xl lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-10 lg:px-10 lg:py-10">
      {/* Foto de capa: topo da tela no celular, coluna fixa no computador */}
      <div className="relative lg:sticky lg:top-10 lg:self-start">
        <Capa nome={item.capa} className="block h-[330px] w-full md:rounded-b-[28px] lg:aspect-[4/3] lg:h-auto lg:rounded-[28px]" />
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
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-eyebrow">
            {[nomeTipo[item.tipo], item.categoria].filter(Boolean).join(" · ")}
          </span>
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

        {mostrarImpressoes && <Impressoes item={item} />}

        {item.notas && (
          <Secao titulo="Anotações">
            <p className="rounded-[20px] bg-surface p-4 leading-relaxed shadow-soft">{item.notas}</p>
          </Secao>
        )}

        {item.fotos && item.fotos.length > 0 && <Fotos fotos={item.fotos} />}

        <div className="flex gap-2.5">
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
          <button type="button" className="min-h-[52px] flex-[1.4] rounded-full bg-primary font-bold text-on-primary">
            {acaoPrincipal[item.status]}
          </button>
        </div>

        {item.tipo === "evento" && item.custoEstimado !== undefined && (
          <p className="-mt-2 text-center text-sm text-ink-2">Ingresso: {preco(item.custoEstimado)}</p>
        )}
      </div>
    </main>
  );
}
