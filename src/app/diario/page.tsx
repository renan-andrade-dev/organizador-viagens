import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CapaItem } from "@/components/capa-item";
import { AppShell } from "@/components/navegacao";
import { opinou, pessoas, podeVer } from "@/lib/casal";
import { listarItens } from "@/lib/dados";
import { mesCurto, nota, periodo } from "@/lib/datas";
import { membroAtual } from "@/lib/membro";
import { nomeTipo } from "@/lib/tipos";
import type { Item, Pessoa } from "@/lib/types";

export const metadata: Metadata = { title: "Diário · Renan & Ingrid" };


/** Itens feitos sem data vão para o fim, num grupo próprio */
const ano = (item: Item) => item.dataInicio?.slice(0, 4) ?? "Sem data";

function Entrada({ item, eu }: { item: Item; eu: Pessoa }) {
  const quando = item.dataInicio ? periodo(item.dataInicio, item.dataFim) : undefined;
  const escreveram = pessoas.filter((p) => opinou(item, p.id));

  return (
    <li>
      <Link
        href={`/item/${item.id}`}
        className="group flex flex-col gap-3 rounded-[24px] bg-surface p-4 text-ink no-underline shadow-soft transition-shadow hover:shadow-card"
      >
        <div className="flex items-center gap-3">
          <CapaItem item={item} className="size-14 flex-none rounded-[14px]" />
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-eyebrow">
              {[nomeTipo[item.tipo], quando].filter(Boolean).join(" · ")}
            </span>
            <span className="truncate font-display text-xl leading-tight group-hover:underline">{item.titulo}</span>
            {item.local && <span className="truncate text-[13px] text-ink-2">{item.local}</span>}
          </div>
        </div>

        {escreveram.length === 0 ? (
          <p className="font-hand text-xl text-ink-2">ninguém escreveu ainda</p>
        ) : (
          <ul className="flex flex-col gap-2.5 border-t border-line pt-3">
            {escreveram.map((p) => {
              const visivel = podeVer(item, p.id, eu);
              const n = visivel ? item.avaliacoes?.[p.id] : undefined;
              return (
                <li key={p.id} className="grid grid-cols-[10px_minmax(0,1fr)] gap-2.5">
                  <span className={`mt-1.5 size-2.5 rounded-full ${p.cor}`} />
                  <div className="flex flex-col gap-0.5">
                    <span className="text-xs font-bold uppercase tracking-[0.12em] text-ink-2">
                      {p.nome}
                      {n !== undefined && <span className="ml-1.5 text-accent-text">★ {nota(n)}</span>}
                    </span>
                    {!visivel ? (
                      <p className="font-hand text-lg text-ink-2">já registrou; aparece depois do seu</p>
                    ) : (
                      item.impressoes?.[p.id] && (
                        <p className="line-clamp-4 whitespace-pre-line leading-relaxed">{item.impressoes[p.id]}</p>
                      )
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Link>
    </li>
  );
}

/** Feitos em que quem está logado ainda não deixou nem texto nem nota */
function FaltaEscrever({ itens, eu }: { itens: Item[]; eu: Pessoa }) {
  const faltam = itens.filter((i) => !opinou(i, eu));
  if (faltam.length === 0) return null;

  return (
    <section className="flex flex-col gap-2.5 rounded-[24px] border-[1.5px] border-dashed border-line p-4">
      <h2 className="font-hand text-2xl leading-none text-ink-2">
        {faltam.length === 1 ? "falta o seu texto aqui" : `falta o seu texto em ${faltam.length} lugares`}
      </h2>
      <ul className="flex flex-wrap gap-2">
        {faltam.slice(0, 8).map((i) => (
          <li key={i.id}>
            <Link
              href={`/item/${i.id}`}
              className="flex min-h-10 items-center rounded-full bg-surface px-3.5 text-sm font-bold text-ink no-underline shadow-soft"
            >
              {i.titulo}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

async function Diario() {
  const [membro, itens] = await Promise.all([membroAtual(), listarItens()]);
  const feitos = itens
    .filter((i) => i.status === "feito")
    .sort((a, b) => (b.dataInicio ?? "").localeCompare(a.dataInicio ?? ""));

  if (feitos.length === 0) {
    return (
      <div className="flex flex-col items-start gap-2 rounded-[26px] bg-surface p-6 shadow-card">
        <p className="font-display text-2xl leading-tight text-balance">O diário começa quando vocês marcarem algo como feito.</p>
        <p className="text-ink-2">Aqui ficam as memórias, com o texto e a nota de cada um.</p>
        <Link href="/" className="mt-1 text-sm font-bold no-underline">
          Ver o que está planejado
        </Link>
      </div>
    );
  }

  const anos = [...new Set(feitos.map(ano))];

  return (
    <>
      <FaltaEscrever itens={feitos} eu={membro.pessoa} />
      {anos.map((a) => {
        const doAno = feitos.filter((i) => ano(i) === a);
        return (
          <section key={a} className="flex flex-col gap-3">
            <h2 className="flex items-baseline gap-2.5">
              <span className="font-display text-[28px] leading-none">{a}</span>
              <span className="text-sm text-ink-2">
                {doAno.length} {doAno.length === 1 ? "memória" : "memórias"}
                {doAno[0].dataInicio && doAno.length > 1 && ` · ${mesCurto(doAno.at(-1)!.dataInicio!)} a ${mesCurto(doAno[0].dataInicio)}`}
              </span>
            </h2>
            <ol className="flex flex-col gap-3">
              {doAno.map((item) => (
                <Entrada key={item.id} item={item} eu={membro.pessoa} />
              ))}
            </ol>
          </section>
        );
      })}
    </>
  );
}

export default function Page() {
  return (
    <AppShell ativa="diario">
      <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 pb-32 pt-6 lg:pb-12 lg:pt-10">
        <header className="flex flex-col gap-1">
          <span className="font-hand text-2xl leading-none text-ink-2">o que a gente já viveu</span>
          <h1 className="font-display text-[32px] leading-tight">Diário</h1>
        </header>
        <Suspense fallback={<div aria-hidden="true" className="h-64 animate-pulse rounded-[26px] bg-surface-2" />}>
          <Diario />
        </Suspense>
      </main>
    </AppShell>
  );
}
