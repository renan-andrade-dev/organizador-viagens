import Link from "next/link";
import { botaoPrimario, rotulo } from "@/components/estilos";
import { Logo } from "@/components/logo";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-start justify-center gap-2 px-6">
      <Logo tamanho={56} className="mb-3" />
      <p className={rotulo}>ops, nos perdemos</p>
      <h1 className="font-display text-[32px] leading-tight text-balance">Essa página não existe.</h1>
      <p className="text-[15px] text-ink-2">O item pode ter sido excluído, ou o endereço veio incompleto.</p>
      <Link href="/" className={`${botaoPrimario} mt-3`}>
        Voltar pro início
      </Link>
    </main>
  );
}
