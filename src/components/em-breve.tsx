import { BottomNav } from "./bottom-nav";

type Aba = Parameters<typeof BottomNav>[0]["ativa"];

export function EmBreve({ titulo, aba }: { titulo: string; aba?: Aba }) {
  return (
    <>
      <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-2 px-5 pb-32">
        <h1 className="font-display text-3xl">{titulo}</h1>
        <p className="font-hand text-2xl text-ink-2">em construção, já já fica pronto</p>
      </main>
      <BottomNav ativa={aba} />
    </>
  );
}
