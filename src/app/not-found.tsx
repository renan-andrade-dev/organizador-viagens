import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-start justify-center gap-3 px-6">
      <span className="font-hand text-2xl leading-none text-ink-2">ops, nos perdemos</span>
      <h1 className="font-display text-[32px] leading-tight">Essa página não existe.</h1>
      <p className="text-ink-2">O item pode ter sido excluído, ou o endereço veio incompleto.</p>
      <Link href="/" className="mt-2 flex min-h-12 items-center rounded-full bg-primary px-5 font-bold text-on-primary no-underline">
        Voltar pro início
      </Link>
    </main>
  );
}
