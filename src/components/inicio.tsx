import Link from "next/link";
import type { Item } from "@/lib/types";
import { Cabecalho } from "./cabecalho";
import { IconMais, IconSeta } from "./icons";
import { LinhaItem } from "./linha-item";
import { MapaPrevia, UltimosFeitos } from "./painel-lateral";
import { ProximoCompromisso, SemProximoCompromisso, Sugestao } from "./proxima-viagem";

/** Tela Início: saudação, próximo compromisso, sugestão e "Em breve". No computador, mapa e últimos feitos ao lado. */
export function Inicio({
  itens,
  hoje,
  nome,
  data,
  sugestao,
}: {
  itens: Item[];
  hoje: string;
  nome: string;
  /** "Domingo, 15 de novembro" */
  data: string;
  sugestao?: Item;
}) {
  // Próximo compromisso marcado, de qualquer tipo (viagem em andamento também conta)
  const marcados = itens
    .filter((i) => i.status === "planejado" && i.dataInicio && (i.dataFim ?? i.dataInicio) >= hoje)
    .sort((a, b) => a.dataInicio!.localeCompare(b.dataInicio!));
  const proximo = marcados[0];
  // Em breve: o que está marcado, por data; o que está planejado sem dia vem depois
  const semDia = itens.filter((i) => i.status === "planejado" && !i.dataInicio);
  const emBreve = [...marcados, ...semDia].slice(0, 3);
  const totalPlanejados = itens.filter((i) => i.status === "planejado").length;

  return (
    <>
      <Cabecalho
        antes={data}
        titulo={
          <>
            Oi, <span className="font-hand text-nome">{nome}</span>
          </>
        }
      />

      {/* minmax(0,1fr) e min-w-0: sem isso, um texto comprido numa linha só alarga a página no celular */}
      <div className="mt-[18px] grid grid-cols-[minmax(0,1fr)] gap-9 lg:mt-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start xl:grid-cols-[minmax(0,1fr)_440px]">
        <div className="flex min-w-0 flex-col">
          {itens.length === 0 ? (
            <DiarioEmBranco />
          ) : (
            <>
              {proximo ? <ProximoCompromisso item={proximo} hoje={hoje} /> : <SemProximoCompromisso />}
              {sugestao && (
                <div className="mt-3">
                  <Sugestao item={sugestao} />
                </div>
              )}

              <section className="mt-5 flex flex-col px-5 lg:mt-6 lg:px-0" aria-labelledby="em-breve">
                <div className="mb-1 flex items-baseline justify-between gap-3">
                  <h2 id="em-breve" className="font-display text-xl">
                    Em breve
                  </h2>
                  <Link
                    href="/lista?status=planejado"
                    className="flex min-h-11 items-center gap-1 text-[13px] font-extrabold no-underline"
                  >
                    {totalPlanejados > emBreve.length ? "ver tudo na Nossa lista" : "Nossa lista"}
                    <IconSeta size={14} strokeWidth={1.8} />
                  </Link>
                </div>
                {emBreve.length === 0 ? (
                  <Link
                    href="/novo?status=planejado"
                    className="flex min-h-14 items-center justify-center gap-2 rounded-[20px] border border-dashed border-line text-sm font-bold text-ink no-underline transition-colors hover:border-link"
                  >
                    <IconMais size={16} className="text-link" />
                    Nada marcado ainda. Marcar alguma coisa
                  </Link>
                ) : (
                  <ul className="flex flex-col gap-2">
                    {emBreve.map((item) => (
                      <li key={item.id}>
                        <LinhaItem item={item} />
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </>
          )}
        </div>

        {/* No computador, o que no celular fica em outras abas aparece ao lado */}
        <aside className="hidden flex-col gap-6 lg:flex">
          <MapaPrevia itens={itens} />
          <UltimosFeitos itens={itens} />
        </aside>
      </div>
    </>
  );
}

/** Primeiro acesso: nada cadastrado ainda */
function DiarioEmBranco() {
  return (
    <div className="mx-5 flex flex-col items-start gap-2 rounded-3xl border border-line bg-surface p-6 shadow-card lg:mx-0 lg:p-8">
      <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-ink-3">Nosso diário</p>
      <p className="font-display text-[26px] leading-tight text-balance">A primeira página ainda está em branco.</p>
      <p className="text-ink-2">
        Adicione uma viagem que já fizeram, um restaurante que querem conhecer ou aquele show que está chegando.
      </p>
      <Link
        href="/novo"
        className="pressionavel mt-2 flex min-h-12 items-center gap-2 rounded-full bg-primary px-5 font-extrabold text-on-primary no-underline"
      >
        <IconMais size={18} />
        Adicionar o primeiro
      </Link>
    </div>
  );
}
