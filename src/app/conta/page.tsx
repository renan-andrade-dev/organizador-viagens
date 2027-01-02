import type { Metadata } from "next";
import { Suspense } from "react";
import { BotaoSair } from "@/components/botao-sair";
import { botaoSecundario, cartaoLeve, rotulo } from "@/components/estilos";
import { ThemeToggle } from "@/components/theme-toggle";
import { AppShell } from "@/components/navegacao";
import { membroAtual } from "@/lib/membro";
import { FormularioSenha } from "./formulario-senha";
import { Passkeys } from "./passkeys";
import { sairDeTodos } from "@/lib/acesso";

export const metadata: Metadata = { title: "Conta · Renan & Ingrid" };

async function Nome() {
  const membro = await membroAtual();
  return <>{membro.nome}</>;
}

export default function Page() {
  return (
    <AppShell ativa="conta">
      <main className="mx-auto flex max-w-xl flex-col gap-6 px-[18px] pb-32 pt-6 lg:pb-12 lg:pt-12">
        <header className="flex items-end justify-between gap-3 px-0.5">
          <div className="flex min-w-0 flex-col">
            <p className="text-xs font-extrabold uppercase tracking-[0.08em] text-ink-3">Conta</p>
            <h1 className="mt-0.5 font-display text-[32px] leading-[1.15] lg:text-[40px]">
              <span className="italic text-nome">
                <Suspense fallback="Você">
                  <Nome />
                </Suspense>
              </span>
            </h1>
          </div>
          <ThemeToggle redondo />
        </header>

        <section className={`flex flex-col gap-3 p-5 ${cartaoLeve}`}>
          <h2 className="font-display text-xl">Entrar com digital ou rosto</h2>
          <Passkeys />
        </section>

        <section className={`flex flex-col gap-3 p-5 ${cartaoLeve}`}>
          <h2 className="font-display text-xl">Trocar senha</h2>
          <FormularioSenha />
        </section>

        <section className="flex flex-col items-start gap-2 px-1 pt-2">
          <h2 className={rotulo}>Sair</h2>
          <p className="text-sm text-ink-2">Sai da conta neste aparelho. Os dados continuam guardados.</p>
          <BotaoSair rotulo className={`${botaoSecundario} mt-1`} />
        </section>

        <section className="flex flex-col items-start gap-2 border-t border-line px-1 pt-6">
          <h2 className={rotulo}>Celular perdido ou roubado?</h2>
          <p className="text-sm text-ink-2">
            Sai da conta em todos os aparelhos de uma vez, inclusive neste. Depois, troque a senha e, se for o caso,
            remova o aparelho da lista de digital/rosto.
          </p>
          <form action={sairDeTodos}>
            <button
              type="submit"
              className="pressionavel mt-1 min-h-12 rounded-full border border-erro/50 bg-surface px-5 text-[15px] font-extrabold text-erro transition-colors hover:border-erro"
            >
              Sair de todos os aparelhos
            </button>
          </form>
        </section>
      </main>
    </AppShell>
  );
}
