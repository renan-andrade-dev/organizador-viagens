import type { Metadata } from "next";
import { Suspense } from "react";
import { BotaoSair } from "@/components/botao-sair";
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
    <AppShell>
      <main className="mx-auto flex max-w-xl flex-col gap-7 px-5 pb-32 pt-6 lg:pb-12 lg:pt-10">
        <header className="flex flex-col gap-1">
          <span className="font-hand text-2xl leading-none text-ink-2">a sua parte do diário</span>
          <h1 className="font-display text-[32px] leading-tight">
            <Suspense fallback="Conta">
              <Nome />
            </Suspense>
          </h1>
        </header>

        <section className="flex flex-col gap-3">
          <h2 className="font-display text-xl">Entrar com digital ou rosto</h2>
          <Passkeys />
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="font-display text-xl">Trocar senha</h2>
          <FormularioSenha />
        </section>

        <section className="flex flex-col items-start gap-2 border-t border-line pt-6">
          <h2 className="font-display text-xl">Sair</h2>
          <p className="text-sm text-ink-2">Sai da conta neste aparelho. Os dados continuam guardados.</p>
          <BotaoSair rotulo className="min-h-12 border-[1.5px] border-line px-5 font-bold text-ink" />
        </section>

        <section className="flex flex-col items-start gap-2 border-t border-line pt-6">
          <h2 className="font-display text-xl">Celular perdido ou roubado?</h2>
          <p className="text-sm text-ink-2">
            Sai da conta em todos os aparelhos de uma vez, inclusive neste. Depois, troque a senha e, se for o caso,
            remova o aparelho da lista de digital/rosto.
          </p>
          <form action={sairDeTodos}>
            <button
              type="submit"
              className="min-h-12 rounded-full border-[1.5px] border-dot-evento/60 px-5 font-bold text-dot-evento"
            >
              Sair de todos os aparelhos
            </button>
          </form>
        </section>
      </main>
    </AppShell>
  );
}
