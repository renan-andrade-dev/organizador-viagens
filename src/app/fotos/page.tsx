import { redirect } from "next/navigation";

// As Fotos agora moram em Memórias
export default function Page() {
  redirect("/memorias?aba=fotos");
}
