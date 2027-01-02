import Link from "next/link";
import { opinou, pessoas, podeVer } from "@/lib/casal";
import type { GrupoDeFotos } from "@/lib/dados";
import { mesCurto, nota } from "@/lib/datas";
import type { Item, Pessoa } from "@/lib/types";
import { IconSeta } from "./icons";
import { EtiquetaTipo, Miniatura, quandoCurto } from "./linha-item";

export type AbaMemorias = "diario" | "fotos";

/** Sub-abas Diário | Fotos (cada uma com endereço próprio: /memorias?aba=...) */
export function AbasMemorias({ aba }: { aba: AbaMemorias }) {
  const abas: { id: AbaMemorias; nome: string }[] = [
    { id: "diario", nome: "Diário" },
    { id: "fotos", nome: "Fotos" },
  ];
  return (
    <nav aria-label="Memórias" className="flex rounded-full border border-line bg-surface p-1">
      {abas.map((a) => (
        <Link
          key={a.id}
          href={`/memorias?aba=${a.id}`}
          aria-current={a.id === aba ? "page" : undefined}
          className={`pressionavel flex h-10 flex-1 items-center justify-center rounded-full text-sm font-extrabold no-underline transition-colors ${
            a.id === aba ? "bg-primary text-on-primary" : "text-ink-2 hover:text-ink"
          }`}
        >
          {a.nome}
        </Link>
      ))}
    </nav>
  );
}

// ---------- Diário ----------

/** Itens feitos sem data vão para o fim, num grupo próprio */
const ano = (item: Item) => item.dataInicio?.slice(0, 4) ?? "Sem data";

const corPessoa: Record<Pessoa, string> = { renan: "text-on-tipo-viagem", ingrid: "text-on-tipo-evento" };

function Entrada({ item, eu }: { item: Item; eu: Pessoa }) {
  const escreveram = pessoas.filter((p) => opinou(item, p.id));
  const quando = quandoCurto(item);

  return (
    <li>
      <Link
        href={`/item/${item.id}`}
        className="group block rounded-3xl border border-line bg-surface p-3 text-ink no-underline transition-[border-color] duration-150 hover:border-accent"
      >
        <div className="flex items-center gap-3">
          <Miniatura item={item} anel={false} className="size-12 rounded-[13px]" tamanhoIcone={20} />
          <div className="min-w-0">
            <p className="truncate text-[15px] font-bold leading-tight group-hover:underline">{item.titulo}</p>
            <p className="mt-[3px] flex items-center gap-1.5">
              <EtiquetaTipo tipo={item.tipo} />
              {quando && <span className="truncate text-[13px] text-ink-2">{quando}</span>}
            </p>
          </div>
        </div>

        {escreveram.length === 0 ? (
          <p className="mt-2.5 text-[13px] text-ink-2">Ninguém escreveu ainda.</p>
        ) : (
          <div className="mt-2.5 flex flex-col gap-1">
            {escreveram.map((p) => {
              const visivel = podeVer(item, p.id, eu);
              const n = visivel ? item.avaliacoes?.[p.id] : undefined;
              const texto = item.impressoes?.[p.id];
              return (
                <p key={p.id} className="line-clamp-4 whitespace-pre-line text-[13px] leading-[1.45] text-ink-2">
                  <b className={corPessoa[p.id]}>{p.nome}</b>
                  {n !== undefined && <span className="ml-1 font-bold text-accent-text">★ {nota(n)}</span>}{" "}
                  {!visivel
                    ? `já escreveu. Escreva o seu para ler o d${p.artigo === "a" ? "ela" : "ele"}.`
                    : texto}
                </p>
              );
            })}
          </div>
        )}
      </Link>
    </li>
  );
}

export function Diario({ itens, eu }: { itens: Item[]; eu: Pessoa }) {
  const feitos = itens
    .filter((i) => i.status === "feito")
    .sort((a, b) => (b.dataInicio ?? "").localeCompare(a.dataInicio ?? ""));

  if (feitos.length === 0) {
    return (
      <div className="mx-[18px] mt-4 flex flex-col items-start gap-1.5 rounded-3xl border border-line bg-surface p-5 lg:mx-0">
        <p className="font-display text-[22px] leading-tight text-balance">O diário começa quando vocês marcarem algo como feito.</p>
        <p className="text-sm text-ink-2">Aqui ficam as memórias, com o texto e a nota de cada um.</p>
        <Link href="/lista?status=planejado" className="mt-1 flex min-h-11 items-center gap-1 text-[13px] font-extrabold no-underline">
          Ver o que está planejado
          <IconSeta size={14} strokeWidth={1.8} />
        </Link>
      </div>
    );
  }

  const faltam = feitos.filter((i) => !opinou(i, eu));
  const anos = [...new Set(feitos.map(ano))];

  return (
    <>
      {faltam.length > 0 && (
        <Link
          href={`/item/${faltam[0].id}`}
          className="mx-[18px] mt-3 flex min-h-12 items-center justify-between gap-3 rounded-[18px] bg-plan px-3.5 py-3 text-[13px] font-bold text-on-plan no-underline lg:mx-0"
        >
          <span>{faltam.length === 1 ? "Falta o seu texto em 1 lugar" : `Falta o seu texto em ${faltam.length} lugares`}</span>
          <span className="flex flex-none items-center gap-1">
            Escrever
            <IconSeta size={14} strokeWidth={1.8} />
          </span>
        </Link>
      )}
      {anos.map((a) => {
        const doAno = feitos.filter((i) => ano(i) === a);
        return (
          <section key={a} className="px-[18px] lg:px-0">
            <h2 className="mb-2 mt-4 flex items-baseline gap-2.5 px-0.5">
              <span className="font-display text-[22px] leading-none">{a}</span>
              <span className="text-[13px] text-ink-2">
                {doAno.length} {doAno.length === 1 ? "memória" : "memórias"}
              </span>
            </h2>
            <ol className="flex flex-col gap-2.5">
              {doAno.map((item) => (
                <Entrada key={item.id} item={item} eu={eu} />
              ))}
            </ol>
          </section>
        );
      })}
    </>
  );
}

// ---------- Fotos ----------

/** Até 3 fotos por item no celular e 6 no computador; a última mostra quantas faltam e abre o item */
export function Fotos({ grupos }: { grupos: GrupoDeFotos[] }) {
  if (grupos.length === 0) {
    return (
      <div className="mx-[18px] mt-4 flex flex-col items-start gap-1.5 rounded-3xl border border-line bg-surface p-5 lg:mx-0">
        <p className="font-display text-[22px] leading-tight text-balance">Nenhuma foto por aqui ainda.</p>
        <p className="text-sm text-ink-2">Abra um item e toque em “Adicionar fotos”. Elas ficam guardadas só para vocês dois.</p>
      </div>
    );
  }

  return (
    <div className="px-[18px] lg:px-0">
      {grupos.map((g) => {
        const total = g.fotos.length;
        return (
          <section key={g.itemId}>
            <Link
              href={`/item/${g.itemId}`}
              className="group mx-0.5 mb-2 mt-[18px] flex items-baseline justify-between gap-3 text-ink no-underline"
            >
              <h2 className="truncate text-[15px] font-bold group-hover:underline">{g.titulo}</h2>
              <span className="flex-none text-[13px] text-ink-2">
                {total} {total === 1 ? "foto" : "fotos"}
                {g.data ? ` · ${mesCurto(g.data)} ${g.data.slice(0, 4)}` : ""}
              </span>
            </Link>
            <ul className="grid grid-cols-3 gap-1.5 lg:grid-cols-6 lg:gap-2">
              {g.fotos.slice(0, 6).map((f, i) => (
                <li key={f.id} className={i >= 3 ? "hidden lg:block" : undefined}>
                  <Link href={`/item/${g.itemId}`} aria-label={`Foto de ${g.titulo}`} className="relative block">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={f.miniatura} alt="" loading="lazy" className="aspect-square w-full rounded-[14px] bg-surface-2 object-cover" />
                    {i === 2 && total > 3 && (
                      <b className="absolute inset-0 flex items-center justify-center rounded-[14px] bg-[rgba(22,20,26,0.55)] text-[15px] text-white lg:hidden">
                        +{total - 3}
                      </b>
                    )}
                    {i === 5 && total > 6 && (
                      <b className="absolute inset-0 hidden items-center justify-center rounded-[14px] bg-[rgba(22,20,26,0.55)] text-[15px] text-white lg:flex">
                        +{total - 6}
                      </b>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
